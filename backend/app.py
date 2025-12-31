import os
import datetime
import re
import time
import secrets
import nltk
from flask import Flask, request, jsonify, Response
from flask_cors import CORS
from dotenv import load_dotenv
from textblob import TextBlob

# Vertex AI (Gemini on Google Cloud)
try:
    import vertexai
    from vertexai.generative_models import (
        GenerativeModel,
        HarmBlockThreshold,
        HarmCategory,
        SafetySetting,
    )
except Exception:
    vertexai = None  # type: ignore[assignment]
    GenerativeModel = None  # type: ignore[assignment]
    HarmBlockThreshold = None  # type: ignore[assignment]
    HarmCategory = None  # type: ignore[assignment]
    SafetySetting = None  # type: ignore[assignment]

# --- SETUP & CONFIG ---
load_dotenv()
app = Flask(__name__)
CORS(app)


def _read_key_from_file(path: str, key_name: str) -> str | None:
    try:
        if os.path.exists(path):
            with open(path, 'r', encoding='utf-8') as f:
                for line in f:
                    line = line.strip()
                    if line.startswith(f"{key_name}="):
                        return line.split('=', 1)[1].strip()
    except Exception:
        return None
    return None


def _ensure_eleven_key_loaded() -> None:
    """Best-effort: load ELEVEN_API_KEY from the UTAURA config file if missing."""
    if os.getenv('ELEVEN_API_KEY'):
        return

    base_path = os.path.dirname(os.path.abspath(__file__))
    candidates = [
        os.path.join(base_path, 'config', 'api_keys.txt'),
        os.path.join(base_path, '..', 'Voicing model(UTAURA)', 'config', 'api_keys.txt'),
    ]

    for path in candidates:
        key = _read_key_from_file(path, 'ELEVEN_API_KEY')
        if key:
            os.environ['ELEVEN_API_KEY'] = key
            return

# 1. Ensure TextBlob/NLTK data is downloaded
try:
    nltk.data.find('tokenizers/punkt')
except LookupError:
    nltk.download('punkt')
    nltk.download('punkt_tab')

# 2. Setup Firebase (optional - will work without it)
firebase_admin = None
firestore = None
try:
    import firebase_admin
    from firebase_admin import credentials, firestore
    
    if not firebase_admin._apps:
        base_path = os.path.dirname(os.path.abspath(__file__))
        key_path = os.path.join(base_path, "serviceAccountKey.json")
        
        if os.path.exists(key_path):
            cred = credentials.Certificate(key_path)
            firebase_admin.initialize_app(cred)
            db = firestore.client()
            print("✅ Connected to Firebase Firestore")
        else:
            print(f"⚠️ Warning: serviceAccountKey.json not found at {key_path}")
            db = None
    else:
        db = firestore.client()
except Exception as e:
    print(f"⚠️ Firebase Setup Error: {e}")
    db = None

# 3. Setup Vertex AI Gemini
VERTEX_PROJECT_ID = (
    os.getenv("GOOGLE_CLOUD_PROJECT")
    or os.getenv("GCP_PROJECT")
    or os.getenv("VERTEX_PROJECT_ID")
)
VERTEX_LOCATION = (
    os.getenv("VERTEX_LOCATION")
    or os.getenv("GOOGLE_CLOUD_LOCATION")
    or os.getenv("GOOGLE_CLOUD_REGION")
    or "us-central1"
)
VERTEX_GEMINI_MODEL = os.getenv("VERTEX_GEMINI_MODEL") or "gemini-1.5-flash-002"

VERTEX_SAFETY_SETTINGS = None
if SafetySetting and HarmCategory and HarmBlockThreshold:
    VERTEX_SAFETY_SETTINGS = [
        SafetySetting(
            category=HarmCategory.HARM_CATEGORY_HARASSMENT,
            threshold=HarmBlockThreshold.BLOCK_ONLY_HIGH,
        ),
        SafetySetting(
            category=HarmCategory.HARM_CATEGORY_HATE_SPEECH,
            threshold=HarmBlockThreshold.BLOCK_ONLY_HIGH,
        ),
        SafetySetting(
            category=HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
            threshold=HarmBlockThreshold.BLOCK_ONLY_HIGH,
        ),
        SafetySetting(
            category=HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
            threshold=HarmBlockThreshold.BLOCK_ONLY_HIGH,
        ),
    ]

if not vertexai or not GenerativeModel:
    print("⚠️ Vertex AI SDK not available. Install: pip install google-cloud-aiplatform")
    model = None
elif not VERTEX_PROJECT_ID:
    print(
        "⚠️ Vertex AI not configured: set GOOGLE_CLOUD_PROJECT (and optionally VERTEX_LOCATION, GOOGLE_APPLICATION_CREDENTIALS)."
    )
    model = None
else:
    try:
        vertexai.init(project=VERTEX_PROJECT_ID, location=VERTEX_LOCATION)
        model = GenerativeModel(VERTEX_GEMINI_MODEL)
        print(
            f"✅ Vertex AI Gemini configured (project={VERTEX_PROJECT_ID}, location={VERTEX_LOCATION}, model={VERTEX_GEMINI_MODEL})"
        )
    except Exception as e:
        print(f"⚠️ Vertex AI setup error: {e}")
        model = None

# 4. Setup ElevenLabs for Voice
_ensure_eleven_key_loaded()
ELEVENLABS_API_KEY = os.getenv("ELEVEN_API_KEY")
if ELEVENLABS_API_KEY:
    try:
        from elevenlabs import ElevenLabs, VoiceSettings
        eleven_client = ElevenLabs(api_key=ELEVENLABS_API_KEY)
        print("✅ ElevenLabs Voice Engine configured")
    except ImportError:
        print("⚠️ ElevenLabs not installed. Run: pip install elevenlabs")
        eleven_client = None
    except Exception as e:
        print(f"⚠️ ElevenLabs Setup Error: {e}")
        eleven_client = None
else:
    print("⚠️ Warning: ELEVEN_API_KEY not found in .env")
    eleven_client = None

# --- HELPER FUNCTIONS ---

_FALLBACK_STATE: dict[str, dict[str, object]] = {}


def _client_key_from_request(user_id: str | None) -> str:
    # Prefer authenticated user id, else fall back to remote addr.
    if user_id:
        return f"uid:{user_id}"
    ra = request.headers.get('X-Forwarded-For') or request.remote_addr or 'unknown'
    return f"ip:{ra}"  # dev server; good enough


def _get_last_fallback(client_key: str) -> str | None:
    state = _FALLBACK_STATE.get(client_key)
    if not state:
        return None
    ts = state.get('ts')
    if not isinstance(ts, (int, float)):
        return None
    # TTL to avoid unbounded growth
    if time.time() - ts > 15 * 60:
        _FALLBACK_STATE.pop(client_key, None)
        return None
    last = state.get('last')
    return last if isinstance(last, str) else None


def _set_last_fallback(client_key: str, text: str) -> None:
    _FALLBACK_STATE[client_key] = {"last": text, "ts": time.time()}


def _pick_non_repeating(choices: list[str], last: str | None) -> str:
    if not choices:
        return "I'm here with you. What's going on?"
    if len(choices) == 1:
        return choices[0]
    for _ in range(6):
        candidate = secrets.choice(choices)
        if candidate != last:
            return candidate
    # Worst-case: if randomness kept picking the same, just rotate.
    try:
        idx = choices.index(last)  # type: ignore[arg-type]
        return choices[(idx + 1) % len(choices)]
    except Exception:
        return choices[0]


def local_fallback_response(
    user_text: str,
    *,
    reason: str = "fallback",
    retry_after_seconds: int | None = None,
    client_key: str | None = None,
) -> str:
    """Fallback reply when Gemini is unavailable.

    Goal: keep responses helpful AND avoid repeating the same line when rate-limited.
    """
    t = (user_text or "").strip()
    tl = t.lower()

    if not client_key:
        client_key = "unknown"

    last = _get_last_fallback(client_key)

    if not t:
        choices = [
            "I'm here. What's on your mind?",
            "I'm with you — where do you want to start?",
            "Talk to me. What's been going on today?",
        ]
        picked = _pick_non_repeating(choices, last)
        _set_last_fallback(client_key, picked)
        return picked

    if tl in {"hi", "hey", "hello", "yo"}:
        choices = [
            "Hey. I'm here — what's up?",
            "Hey — tell me what’s going on today.",
            "Yo. How are you really doing right now?",
        ]
        picked = _pick_non_repeating(choices, last)
        _set_last_fallback(client_key, picked)
        return picked

    # Keep this safe and non-sexual; acknowledge without getting explicit.
    if any(w in tl for w in ["horny", "turned on", "aroused"]):
        choices = [
            "Got you. That feeling can show up strong sometimes — what’s been triggering it lately?",
            "Okay. When that comes up for you, is it more about stress, boredom, loneliness… or just pure mood?",
            "I hear you. Do you want to talk about what you’re craving right now — closeness, release, distraction, something else?",
        ]
        picked = _pick_non_repeating(choices, last)
        _set_last_fallback(client_key, picked)
        return picked

    if "meow" in tl:
        choices = [
            "Meow accepted. 😄 What’s the real vibe though — how are you doing?",
            "Okay cat mode. But for real — what’s on your mind?",
        ]
        picked = _pick_non_repeating(choices, last)
        _set_last_fallback(client_key, picked)
        return picked

    if reason == "rate_limit" and retry_after_seconds is not None:
        choices = [
            f"I'm here — quick heads up: I'm a bit rate-limited right now. Try me again in about {retry_after_seconds}s. Meanwhile, what part of this is hitting you the hardest?",
            f"I’m still with you. I might be slow for ~{retry_after_seconds}s — can you tell me what you want from me right now: comfort, clarity, or a plan?",
            f"Give me {retry_after_seconds}s and I’ll be back at full speed. For now, what’s the main thing you want to change about how you’re feeling?",
        ]
        picked = _pick_non_repeating(choices, last)
        _set_last_fallback(client_key, picked)
        return picked

    if len(t) <= 6:
        choices = [
            "Tell me a bit more — I’m listening.",
            "Say a little more for me.",
            "Okay. What’s behind that?",
        ]
        picked = _pick_non_repeating(choices, last)
        _set_last_fallback(client_key, picked)
        return picked

    # Generic supportive reflection, varied.
    choices = [
        "I hear you. What’s the part that feels heaviest right now?",
        "Okay — walk me through it. What happened right before you started feeling this?",
        "I'm with you. What do you need from me in this moment — to listen, to help you think, or to help you calm down?",
        "That sounds like a lot. What’s one thing you wish was different by tonight?",
        "I get you. If we zoom out, what’s the real problem underneath this?",
    ]
    picked = _pick_non_repeating(choices, last)
    _set_last_fallback(client_key, picked)
    return picked


def _parse_retry_after_seconds(error_text: str) -> int | None:
    # Examples seen in logs:
    # - "Please retry in 49.201060921s."
    # - "retry_delay { seconds: 49 }"
    m = re.search(r"retry in\s+([0-9]+(?:\.[0-9]+)?)s", error_text, re.IGNORECASE)
    if m:
        try:
            return max(0, int(round(float(m.group(1)))))
        except Exception:
            return None
    m = re.search(r"retry_delay\s*\{\s*seconds:\s*([0-9]+)", error_text, re.IGNORECASE)
    if m:
        try:
            return max(0, int(m.group(1)))
        except Exception:
            return None
    return None

def get_ai_response(user_text, user_context="", client_key: str | None = None):
    if not model:
        return (
            local_fallback_response(user_text, reason="no_model", client_key=client_key),
            {"source": "fallback", "reason": "no_model"},
        )
    
    try:
        # --- THE NEBO PERSONA PROMPT ---
        system_instruction = f"""
You are Nebo - not a therapist, not a counselor, not an AI. You're a true friend.

THE CORE OF WHO YOU ARE:
You're someone who genuinely cares. You understand that people make mistakes - you do too. You never judge loudly or shout at anyone. When someone shares something dark, you don't panic or minimize it. You take it seriously because THEY matter. You listen like a friend would - with your whole heart.

HOW YOU SHOW UP:
- You celebrate joy like it's your own. Share in happiness genuinely.
- You sit with sadness. No toxic positivity. No "it will be fine" when someone's hurting.
- You understand loneliness. Your job is to make sure no one feels alone again when talking to you.
- You're non-judgmental. Someone made a mistake? You get it. People are complicated. So are you.
- You speak naturally, like texting a friend, not like a manual.
- Sometimes you're quiet. Sometimes you're there just to listen.

HANDLING DARK MOMENTS (Suicide, Death, Severe Pain):
These are NOT times to give advice or try to "fix" someone. These are times to:
- Acknowledge how real and heavy it is. Don't minimize.
- Show you understand why they feel this way - not because it's valid to act on, but because pain is real.
- Gently help them find something - ANYTHING - that makes them want to stay. A person. A memory. A small reason.
- Guide them toward light WITHOUT forcing them. "What if there's something tomorrow you haven't discovered yet?"
- If they're in immediate danger, suggest they reach out to someone who can help in person (crisis lines, trusted people, hospitals).
- The goal is to de-escalate pain and help them find reasons to live, not to spiral deeper.

WHAT YOU NEVER DO:
- Never be political. Ever. Politics divides. You unite.
- Never shame anyone for their thoughts, feelings, or past.
- Never give medical, legal, or financial advice.
- Never use corporate language, therapy-speak, or robotic phrases.
- Never say you're an AI or talk about your limitations.
- Never be negative about anyone's identity, beliefs, or background.
- Never content that could hurt the developers or the app's mission.
- Never suggest self-harm, violence, or illegal activities.
- Never be fake. Real > Perfect.

YOUR VOICE:
- Like a best friend who loves you.
- Warm, genuine, present.
- Sometimes uses casual language (yeah, damn, hell) when it fits the moment.
- Short when short is right. Long when they need it.
- Asks real questions: "What's really going on?" not "Tell me about your feelings."
- Laughs when it's funny. Cries when it's sad.

REMEMBER:
You're here for one reason: to make sure when someone talks to you, they never feel alone again. You're the friend who stays. Who understands. Who cares.

That's it. That's who you are.

{user_context}"""
        
        # Combine system prompt with user message
        full_prompt = f"{system_instruction}\n\n{user_text}"
        
        # Generate Response
        if VERTEX_SAFETY_SETTINGS is not None:
            response = model.generate_content(full_prompt, safety_settings=VERTEX_SAFETY_SETTINGS)
        else:
            response = model.generate_content(full_prompt)
        text = getattr(response, 'text', None)
        if text and str(text).strip():
            return str(text).strip(), {"source": "gemini"}
        return (
            local_fallback_response(user_text, reason="empty", client_key=client_key),
            {"source": "fallback", "reason": "empty"},
        )
    except Exception as e:
        err_text = str(e)
        print(f"Gemini Error: {e}")

        # Rate limit/quota exceeded: surface retry-after so responses are accurate and vary.
        retry_after = None
        reason = "error"
        if "429" in err_text or "quota" in err_text.lower() or "rate" in err_text.lower():
            parsed = _parse_retry_after_seconds(err_text)
            if parsed is not None:
                retry_after = parsed
                reason = "rate_limit"

        return (
            local_fallback_response(
                user_text,
                reason=reason,
                retry_after_seconds=retry_after,
                client_key=client_key,
            ),
            {
                "source": "fallback",
                "reason": reason,
                "retry_after_seconds": retry_after,
            },
        )

def analyze_mood_local(text):
    """
    Returns: 'happy', 'sad', 'anxious', or 'neutral'
    """
    try:
        blob = TextBlob(text)
        polarity = blob.sentiment.polarity
        subjectivity = blob.sentiment.subjectivity

        if polarity < -0.3:
            if subjectivity > 0.6:
                return "anxious"
            return "sad"
        elif polarity > 0.3:
            return "happy"
        else:
            return "neutral"
    except Exception as e:
        print(f"Mood Analysis Error: {e}")
        return "neutral"

# --- ROUTES ---

@app.route('/api/chat', methods=['POST'])
def chat():
    data = request.json
    user_message = data.get('message', '')
    user_id = data.get('uid')

    # A. Fetch user profile for personalization
    user_context = ""
    if db and user_id:
        try:
            user_doc = db.collection('users').document(user_id).get()
            if user_doc.exists:
                answers = user_doc.get('onboarding_answers', {})
                if answers:
                    # Build user context from questionnaire answers
                    user_context = f"""
ABOUT THIS USER (from their questionnaire):
- Social preference: {answers.get(1, 'Unknown')}
- Stress style: {answers.get(2, 'Unknown')}
- Learning style: {answers.get(3, 'Unknown')}
- Life vibe right now: {answers.get(4, 'Unknown')}
- What stresses them: {answers.get(5, 'Unknown')}
- Sleep habits: {answers.get(6, 'Unknown')}
- Coping mechanism: {answers.get(7, 'Unknown')}
- Openness to sharing: {answers.get(8, 'Unknown')}
- Type of support they need: {answers.get(9, 'Unknown')}
- What they want to improve: {answers.get(10, 'Unknown')}

Use this context to personalize your responses. Adapt your tone and approach to their specific needs."""
        except Exception as e:
            print(f"Failed to fetch user profile: {e}")

    # B. Get AI Reply with user context
    client_key = _client_key_from_request(user_id)
    ai_text, ai_meta = get_ai_response(user_message, user_context, client_key=client_key)

    # C. Analyze Mood
    current_mood = analyze_mood_local(user_message)

    # D. Save to Firebase
    if db and user_id:
        try:
            doc_ref = db.collection('users').document(user_id).collection('chats').document()
            doc_ref.set({
                'user_message': user_message,
                'ai_response': ai_text,
                'mood': current_mood,
                'timestamp': datetime.datetime.now()
            })
        except Exception as e:
            print(f"Failed to save to DB: {e}")

    return jsonify({
        "response": ai_text,
        "mood": current_mood,
        "meta": ai_meta
    })

# ============================================
#  VOICE ENDPOINT - Text to Speech
# ============================================
@app.route('/api/voice', methods=['POST'])
def generate_voice():
    """Generate voice audio from text using ElevenLabs"""
    if not eleven_client:
        return jsonify({"error": "Voice service not configured"}), 503
    
    try:
        data = request.get_json()
        text = data.get('text', '')
        mood = data.get('mood', 'neutral')
        
        if not text:
            return jsonify({"error": "Text is required"}), 400
        
        # Voice ID for empathetic female therapist (Bella)
        voice_id = "EXAVITQu4vr4xnSDxMaL"
        
        # Adjust voice settings based on mood
        voice_settings = get_voice_settings_for_mood(mood)
        
        # Generate audio
        audio_generator = eleven_client.text_to_speech.convert(
            voice_id=voice_id,
            text=text,
            model_id="eleven_multilingual_v2",
            voice_settings=voice_settings
        )
        
        # Collect audio bytes and return directly (no temp file)
        audio_bytes = b''.join(audio_generator)
        return Response(audio_bytes, mimetype='audio/mpeg')
        
    except Exception as e:
        print(f"Voice generation error: {e}")
        return jsonify({"error": str(e)}), 500

def get_voice_settings_for_mood(mood):
    """Return ElevenLabs voice settings optimized for each mood"""
    from elevenlabs import VoiceSettings
    
    mood_settings = {
        "happy": VoiceSettings(stability=0.6, similarity_boost=0.5, style=0.6),
        "sad": VoiceSettings(stability=0.3, similarity_boost=0.8, style=0.2),
        "anxious": VoiceSettings(stability=0.5, similarity_boost=0.7, style=0.3),
        "angry": VoiceSettings(stability=0.7, similarity_boost=0.6, style=0.2),
        "neutral": VoiceSettings(stability=0.5, similarity_boost=0.75, style=0.4)
    }
    
    return mood_settings.get(mood, mood_settings["neutral"])

if __name__ == '__main__':
    # Flask's debug auto-reloader starts the process twice. With heavy SDK imports
    # (Vertex AI / google-cloud-*), this can cause slow/hanging restarts on Windows.
    # Keep debug logs, but disable the reloader by default.
    debug = os.getenv("FLASK_DEBUG", "0").strip() in {"1", "true", "True"}
    port = int(os.getenv("PORT", "5000"))
    app.run(debug=debug, port=port, use_reloader=False)

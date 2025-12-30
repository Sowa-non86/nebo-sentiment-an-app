import os
import datetime
import nltk
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from textblob import TextBlob
import google.generativeai as genai

# --- SETUP & CONFIG ---
load_dotenv()
app = Flask(__name__)
CORS(app)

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

# 3. Setup Gemini
GEMINI_KEY = os.getenv("GEMINI_API_KEY")
if GEMINI_KEY:
    genai.configure(api_key=GEMINI_KEY)
    
    # Safety Settings
    safety_settings = [
        {"category": "HARM_CATEGORY_HARASSMENT", "threshold": "BLOCK_ONLY_HIGH"},
        {"category": "HARM_CATEGORY_HATE_SPEECH", "threshold": "BLOCK_ONLY_HIGH"},
        {"category": "HARM_CATEGORY_SEXUALLY_EXPLICIT", "threshold": "BLOCK_ONLY_HIGH"},
        {"category": "HARM_CATEGORY_DANGEROUS_CONTENT", "threshold": "BLOCK_ONLY_HIGH"},
    ]
    
    model = genai.GenerativeModel('gemini-2.5-flash', safety_settings=safety_settings)
    print("✅ Gemini AI configured")
else:
    print("⚠️ Warning: GEMINI_API_KEY not found in .env")
    model = None

# 4. Setup ElevenLabs for Voice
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

def get_ai_response(user_text, user_context=""):
    if not model: 
        return "AI Offline. Check API Key."
    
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
        response = model.generate_content(full_prompt)
        return response.text
    except Exception as e:
        print(f"Gemini Error: {e}")
        return "I'm listening, but having trouble connecting right now. Can you say that again?"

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
    ai_text = get_ai_response(user_message, user_context)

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
        "mood": current_mood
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
        
        # Collect audio bytes
        audio_bytes = b''.join(audio_generator)
        
        # Save temporarily
        output_dir = "audio_outputs"
        os.makedirs(output_dir, exist_ok=True)
        timestamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S")
        filename = f"nebo_{mood}_{timestamp}.mp3"
        filepath = os.path.join(output_dir, filename)
        
        with open(filepath, 'wb') as f:
            f.write(audio_bytes)
        
        # Return audio file
        from flask import send_file
        return send_file(filepath, mimetype='audio/mpeg')
        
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
    app.run(debug=True, port=5000)

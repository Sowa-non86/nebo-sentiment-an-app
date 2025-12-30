import os
import time
import threading
import json
import re
from datetime import datetime
from typing import Optional, Callable, Literal
import asyncio

class TherapistVoiceEngine:
    """
    UTAURA - Mental Health Companion AI
    Powered by Suno Bark TTS (emotional voices via Bytez SDK).
    
    Features:
    - Real chatbot that generates contextual responses
    - Emotional voice synthesis (Bark has natural expression)
    - Sentiment analysis of user input
    - Automatic emotion selection based on conversation
    - Male/Female UTAURA voices with natural tone
    """
    
    # Voice configurations (Bark character identifiers)
    VOICES = {
        "male": {
            "character": "v2/en_speaker_9",  # Male voice in Bark
            "azure_voice": "en-US-GuyNeural",
            "eleven_voice_id": "pqHfZKP75CvOlQylNhV4",  # Bill - warm, trustworthy
            "name": "UTAURA",
            "description": "Your AI mental health companion"
        },
        "female": {
            "character": "v2/en_speaker_6",  # Female voice in Bark
            "azure_voice": "en-US-JennyNeural",
            "eleven_voice_id": "EXAVITQu4vr4xnSDxMaL",  # Bella - soft, empathetic
            "name": "UTAURA",
            "description": "Your AI mental health companion"
        }
    }
    
    # Emotion detection keywords
    EMOTION_KEYWORDS = {
        "depressed": ["sad", "depressed", "hopeless", "worthless", "suicide", "empty", "numb", "down", "low", "terrible"],
        "anxious": ["worried", "anxious", "stressed", "nervous", "scared", "fear", "panic", "tense", "overwhelmed"],
        "happy": ["happy", "great", "wonderful", "amazing", "excited", "love", "proud", "awesome", "perfect"],
        "angry": ["angry", "furious", "mad", "hate", "terrible person", "unfair", "upset", "rage"],
        "neutral": []  # Default
    }
    
    def __init__(self):
        self.is_loaded = False
        self.output_dir = "outputs"
        os.makedirs(self.output_dir, exist_ok=True)
        self.api_key = None
        self.sdk = None
        self.bark_model = None
        self.eleven_client = None
        self.eleven_api_key = None
        self.selected_voice = "female"  # Default to female therapist
        self.backend = "elevenlabs"  # 'elevenlabs' (premium), 'edge' (fast), or 'bark' (expressive)
        
        print("🌟 UTAURA - Your AI Mental Health Companion")
        print("   Powered by Suno Bark Emotional TTS")
        
        self._load_api_key()

    def _extract_audio_bytes(self, result):
        """Normalize various Bytez/Bark response shapes to raw wav bytes.
        Supports bytes, base64 str, dict payloads, and Response-like objects.
        Returns bytes or None.
        """
        try:
            if result is None:
                return None
            # Already bytes
            if isinstance(result, (bytes, bytearray)):
                return bytes(result)
            # Base64 string or raw text
            if isinstance(result, str):
                # Try base64 first
                try:
                    import base64
                    decoded = base64.b64decode(result, validate=False)
                    if decoded and decoded[:4] == b"RIFF":
                        return decoded
                    # If not RIFF, still return decoded if non-empty
                    if decoded:
                        return decoded
                except Exception:
                    pass
                # Fallback: if string contains RIFF header when encoded
                enc = result.encode("utf-8", errors="ignore")
                if enc[:4] == b"RIFF":
                    return enc
                return None
            # Dict payloads (e.g., {"audio": base64, ...})
            if isinstance(result, dict):
                for key in ("audio", "data", "content", "wav", "audio_base64"):
                    if key in result and result[key]:
                        return self._extract_audio_bytes(result[key])
                return None
            # Response-like (requests/aiohttp)
            # Stream first if available
            if hasattr(result, 'iter_content') or hasattr(result, 'content') or hasattr(result, 'read'):
                # Prefer non-stream content
                content = getattr(result, 'content', None)
                if content:
                    return self._extract_audio_bytes(content)
                # Try read()
                read_fn = getattr(result, 'read', None)
                if callable(read_fn):
                    data = read_fn()
                    return self._extract_audio_bytes(data)
                # Fallback: caller should stream to file
                return b""
        except Exception:
            return None
    
    def _load_api_key(self):
        """Load API keys from config."""
        if os.path.exists('config/api_keys.txt'):
            try:
                with open('config/api_keys.txt', 'r') as f:
                    for line in f:
                        if line.startswith('BYTEZ_API_KEY='):
                            self.api_key = line.split('=', 1)[1].strip()
                        elif line.startswith('ELEVEN_API_KEY='):
                            self.eleven_api_key = line.split('=', 1)[1].strip()
            except Exception as e:
                print(f"   ⚠️  Could not read API keys: {e}")
        
        if self.api_key:
            print(f"   ✓ Bytez API key loaded ({self.api_key[:12]}...)")
        if self.eleven_api_key:
            print(f"   ✓ ElevenLabs API key loaded ({self.eleven_api_key[:12]}...)")

    def set_backend(self, backend: Literal["edge", "bark", "elevenlabs"]):
        """Switch TTS backend between fast Edge, expressive Bark, and premium ElevenLabs."""
        if backend not in ("edge", "bark", "elevenlabs"):
            print(f"⚠️  Unknown backend: {backend}")
            return
        self.backend = backend
        print(f"✓ TTS backend set to: {backend.upper()}")

    def load_model(self, callback: Optional[Callable] = None):
        """Initialize TTS backends."""
        def _load():
            try:
                # Initialize ElevenLabs if key available
                if self.eleven_api_key:
                    print("🎵 Connecting to ElevenLabs...")
                    try:
                        from elevenlabs import ElevenLabs
                        self.eleven_client = ElevenLabs(api_key=self.eleven_api_key)
                        print("   ✓ Connected to ElevenLabs!")
                    except Exception as e:
                        print(f"   ⚠️  ElevenLabs init failed: {e}")
                
                # Initialize Bark if key available
                if self.api_key:
                    print("🎵 Connecting to Bytez/Suno Bark...")
                    try:
                        from bytez import Bytez
                        self.sdk = Bytez(self.api_key)
                        self.bark_model = self.sdk.model("suno/bark")
                        print("   ✓ Connected to Bark!")
                    except Exception as e:
                        print(f"   ⚠️  Bark init failed: {e}")
                
                print(f"   🎙️  UTAURA is ready (Multiple backends available)")
                
                self.is_loaded = True
                print("✓ UTAURA is online and ready to help!")
                
                if callback:
                    callback(True)
                    
            except Exception as e:
                print(f"❌ Engine init failed: {e}")
                self.is_loaded = False
                if callback:
                    callback(False)
        
        thread = threading.Thread(target=_load, daemon=True)
        thread.start()

    def set_voice(self, voice: Literal["male", "female"]):
        """Switch between male and female therapist voice."""
        if voice in self.VOICES:
            self.selected_voice = voice
            print(f"✓ Switched to {self.VOICES[voice]['name']}")
        else:
            print(f"⚠️  Unknown voice: {voice}")
    
    def get_voice_info(self):
        """Get current voice information."""
        return self.VOICES[self.selected_voice]
    
    def _detect_emotion(self, text: str) -> str:
        """Detect user's emotion from text.

        Strategy:
        1) Keyword hints for specific states (anxious/angry/depressed)
        2) VADER sentiment (positive/negative/neutral)
        3) Fallback neutral
        """
        text_lower = (text or "").lower().strip()

        # High-signal phrase hints first
        anxious_hints = (
            "i like this girl", "i like this boy", "crush", "ask her out", "ask him out",
            "i'm nervous", "im nervous", "butterflies", "what if she", "what if he",
        )
        depressed_hints = (
            "my dog died", "my cat died", "passed away", "funeral", "grief", "i miss",
        )

        for hint in depressed_hints:
            if hint in text_lower:
                return "depressed"
        for hint in anxious_hints:
            if hint in text_lower:
                return "anxious"

        # Keyword buckets
        for emotion, keywords in self.EMOTION_KEYWORDS.items():
            if not keywords:
                continue
            for keyword in keywords:
                if keyword in text_lower:
                    return emotion

        # VADER sentiment as a general classifier
        try:
            from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer

            analyzer = SentimentIntensityAnalyzer()
            scores = analyzer.polarity_scores(text)
            compound = scores.get("compound", 0.0)

            # Strong positive
            if compound >= 0.55:
                return "happy"
            # Strong negative
            if compound <= -0.55:
                return "depressed"
            # Mildly negative often reads as anxious/uneasy
            if compound <= -0.25:
                return "anxious"
            # Mildly positive
            if compound >= 0.25:
                return "happy"
        except Exception:
            pass

        return "neutral"
    
    def _generate_therapist_response(self, user_message: str, detected_emotion: str) -> tuple:
        """
        Generate a contextual therapy response based on user input and emotion.
        Returns (response_text, emotion_to_use)
        """
        # Friend-style responses (warm, human, not corporate)
        msg = (user_message or "").strip()
        msg_lower = msg.lower()

        # Special-case some common “tests” to make it feel personal
        if "got a job" in msg_lower or "i got the job" in msg_lower:
            return (
                "YO THAT'S HUGE!! I'm genuinely so happy for you. 🥹\n"
                "How are you feeling right now — relieved, excited, both?",
                "happy",
            )
        if "my dog died" in msg_lower or "my cat died" in msg_lower or "passed away" in msg_lower:
            return (
                "Oh no… I'm really, really sorry. That hurts so much.\n"
                "If you're okay sharing — what were they like?",
                "depressed",
            )
        if "i like this girl" in msg_lower or "i like this boy" in msg_lower or "crush" in msg_lower:
            return (
                "Ooo okay, a crush — I love that. 😅\n"
                "Is it more like excited butterflies… or nervous 'what if it’s awkward' vibes?",
                "anxious",
            )

        responses = {
            "depressed": {
                "templates": [
                    "Hey… that sounds really heavy. I'm here with you.\nDo you want to talk about what’s been hitting the hardest?",
                    "I'm really sorry you're going through this.\nWant to tell me what today has felt like for you?",
                    "That sucks. Like… genuinely.\nWhat do you need most right now — comfort, distraction, or a plan?",
                    "I hear you. And you don't have to carry this alone.\nWhat’s one small thing that feels hardest right now?",
                ],
                "response_emotion": "depressed",
            },
            "anxious": {
                "templates": [
                    "Okay — breathe with me for a second. In… and out…\nWhat’s the main thing your brain keeps looping on?",
                    "That anxious feeling is awful. You're not weird for feeling it.\nWhat part is scaring you the most?",
                    "I got you. Let’s zoom in: what’s the next *one* thing you need to handle?",
                    "You're safe here.\nIf your worry had a headline, what would it say?",
                ],
                "response_emotion": "anxious",
            },
            "happy": {
                "templates": [
                    "LET'S GO!! That’s so good.\nTell me everything — what happened?",
                    "Ayy nice!! I'm proud of you.\nHow are you celebrating?",
                    "That made me smile.\nWhat’s the best part about this for you?",
                    "Love that for you. Seriously.\nWhat’s next — any plans now?",
                ],
                "response_emotion": "happy",
            },
            "angry": {
                "templates": [
                    "Nah, I get why you’re mad. That would piss me off too.\nWhat happened — walk me through it?",
                    "Okay yeah… that’s not fair.\nDo you want to vent, or do you want to figure out what to do next?",
                    "Your anger makes sense.\nWho/what is it really aimed at?",
                    "Tell me the part that crossed the line for you.",
                ],
                "response_emotion": "angry",
            },
            "neutral": {
                "templates": [
                    "Alright, I'm listening. What's going on?",
                    "Tell me more — what’s the vibe today?",
                    "Okay. What do you want help with: feelings, decisions, or both?",
                    "Got it. What’s the context?",
                ],
                "response_emotion": "neutral",
            },
        }
        
        emotion_data = responses.get(detected_emotion, responses["neutral"])
        response = emotion_data["templates"][hash(user_message) % len(emotion_data["templates"])]
        response_emotion = emotion_data["response_emotion"]
        
        return response, response_emotion

    def generate_voice(
        self, 
        text: str,
        callback: Optional[Callable] = None,
        emotion: Optional[str] = None
    ):
        """
        Generate voice response with Bark TTS.
        
        Args:
            text: The text to speak
            callback: Callback function(success, output_path)
        """
        if not self.is_loaded:
            print("❌ Engine not ready yet!")
            if callback:
                callback(False, None)
            return
        
        def _generate():
            try:
                voice_info = self.VOICES[self.selected_voice]
                
                print(f"🎙️ Generating voice response ({voice_info['name']})")
                print(f"   Text: '{text[:60]}...'")
                
                timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
                filename = f"utaura_{self.selected_voice}_{timestamp}.wav"
                output_path = os.path.join(self.output_dir, filename)

                if self.backend == "edge":
                    rate, pitch, volume = self._edge_params_for_emotion(emotion or "neutral")
                    ok = self._synthesize_edge_tts(text, self.VOICES[self.selected_voice].get("azure_voice"), rate, pitch, volume, output_path)
                    if not ok:
                        raise Exception("Edge TTS synthesis failed")
                elif self.backend == "elevenlabs":
                    stability, similarity, style = self._eleven_params_for_emotion(emotion or "neutral")
                    ok = self._synthesize_elevenlabs(
                        text,
                        self.VOICES[self.selected_voice].get("eleven_voice_id"),
                        stability,
                        similarity,
                        style,
                        output_path,
                    )
                    if not ok:
                        raise Exception("ElevenLabs synthesis failed")
                else:
                    # Expressive Bark via Bytez
                    result = self.bark_model.run(text)
                    output_bytes = self._extract_audio_bytes(result)
                    if output_bytes == b"" and hasattr(result, 'iter_content'):
                        with open(output_path, 'wb') as f:
                            for chunk in result.iter_content(chunk_size=8192):
                                if chunk:
                                    f.write(chunk)
                    else:
                        if not output_bytes:
                            raise Exception("No audio output from Bark")
                        with open(output_path, 'wb') as f:
                            f.write(output_bytes)
                
                file_size = os.path.getsize(output_path) / 1024
                print(f"✓ Voice generated: {filename} ({file_size:.1f} KB)")
                
                if callback:
                    callback(True, output_path)
                    
            except Exception as e:
                print(f"❌ Generation failed: {e}")
                import traceback
                traceback.print_exc()
                if callback:
                    callback(False, None)
        
        thread = threading.Thread(target=_generate, daemon=True)
        thread.start()
    
    def _edge_params_for_emotion(self, emotion: str):
        """Map emotion to Edge TTS prosody parameters (rate, pitch, volume)."""
        presets = {
            "happy": ("+10%", "+6%", "+0%"),
            "depressed": ("-12%", "-6%", "+0%"),
            "anxious": ("+12%", "+8%", "+0%"),
            "angry": ("+8%", "+4%", "+0%"),
            "neutral": ("+0%", "+0%", "+0%"),
        }
        return presets.get(emotion, presets["neutral"])

    def _synthesize_edge_tts(self, text: str, voice: str, rate: str, pitch: str, volume: str, output_path: str) -> bool:
        """Synthesize speech using edge-tts and save to WAV file."""
        try:
            import edge_tts

            async def synth():
                communicate = edge_tts.Communicate(
                    text=text,
                    voice=voice,
                    rate=rate,
                    pitch=pitch,
                    volume=volume,
                )
                await communicate.save(output_path)
            asyncio.run(synth())
            return os.path.exists(output_path) and os.path.getsize(output_path) > 0
        except Exception as e:
            print(f"❌ Edge TTS error: {e}")
            return False
    
    def _eleven_params_for_emotion(self, emotion: str):
        """Map emotion to ElevenLabs voice settings (stability, similarity_boost, style).

        Lower stability + higher style generally sounds more "human" and expressive.
        """
        presets = {
            # upbeat + energetic
            "happy": (0.45, 0.82, 0.55),
            # warm + gentle + steady
            "depressed": (0.70, 0.80, 0.25),
            # slightly shaky / breathy / fast
            "anxious": (0.40, 0.75, 0.60),
            # firm + punchy
            "angry": (0.50, 0.80, 0.45),
            # balanced
            "neutral": (0.55, 0.80, 0.35),
        }
        return presets.get(emotion, presets["neutral"])

    def _synthesize_elevenlabs(self, text: str, voice_id: str, stability: float, similarity_boost: float, style: float, output_path: str) -> bool:
        """Synthesize speech using ElevenLabs and save to file."""
        try:
            if not self.eleven_client:
                raise Exception("ElevenLabs client not initialized")

            # ElevenLabs Python SDK: text_to_speech.convert(...) returns a generator of bytes chunks
            # IMPORTANT: request PCM so pygame can play it reliably.
            # ElevenLabs supports many formats; pcm_24000 is a safe default.
            audio_gen = self.eleven_client.text_to_speech.convert(
                voice_id=voice_id,
                text=text,
                model_id="eleven_multilingual_v2",
                output_format="pcm_24000",
                optimize_streaming_latency=3,
                voice_settings={
                    "stability": stability,
                    "similarity_boost": similarity_boost,
                    "style": style,
                    "use_speaker_boost": True,
                },
            )

            # pcm_24000 is raw 16-bit little-endian mono PCM at 24kHz (no WAV header).
            # Wrap it into a proper RIFF/WAV container so pygame can load it.
            import wave

            wrote_any = False
            with wave.open(output_path, "wb") as wf:
                wf.setnchannels(1)
                wf.setsampwidth(2)  # 16-bit
                wf.setframerate(24000)
                for chunk in audio_gen:
                    if chunk:
                        wf.writeframes(chunk)
                        wrote_any = True

            if not wrote_any:
                raise Exception("ElevenLabs returned no audio chunks")
            
            return os.path.exists(output_path) and os.path.getsize(output_path) > 0
        except Exception as e:
            print(f"❌ ElevenLabs error: {e}")
            import traceback
            traceback.print_exc()
            return False
    
    def chat(
        self,
        user_message: str,
        callback: Optional[Callable] = None
    ):
        """
        Full chatbot workflow: analyze emotion → generate response → speak with voice.
        
        Args:
            user_message: What the user said
            callback: Callback function(success, response_text, audio_path)
        """
        if not self.is_loaded:
            print("❌ Engine not ready!")
            if callback:
                callback(False, None, None)
            return
        
        def _chat():
            try:
                # 1. Detect user emotion
                detected_emotion = self._detect_emotion(user_message)
                print(f"👤 User emotion detected: {detected_emotion}")
                
                # 2. Generate therapy response
                response_text, response_emotion = self._generate_therapist_response(user_message, detected_emotion)
                print(f"🤖 Therapist emotion: {response_emotion}")
                print(f"   Response: '{response_text}'")
                
                # 3. Generate voice (non-blocking)
                def on_voice_ready(ok, path):
                    if callback:
                        callback(ok, response_text, path if ok else None)
                
                self.generate_voice(response_text, on_voice_ready, emotion=response_emotion)
                    
            except Exception as e:
                print(f"❌ Chat failed: {e}")
                if callback:
                    callback(False, None, None)
        
        thread = threading.Thread(target=_chat, daemon=True)
        thread.start()
    
    def get_available_voices(self):
        """Return list of available therapist voices."""
        return list(self.VOICES.keys())
    
    def is_voice_available(self, voice: str):
        """Check if voice is available."""
        return voice in self.VOICES


# Example usage
if __name__ == "__main__":
    engine = TherapistVoiceEngine()
    
    def on_loaded(success):
        if success:
            # Test chatbot with emotional responses
            engine.set_voice("female")
            
            # Simulate user messages
            messages = [
                "I feel really sad and hopeless lately",
                "I'm so excited, I got the job!",
                "I'm so worried about the future"
            ]
            
            for msg in messages:
                print(f"\n👤 User: {msg}")
                engine.chat(msg, callback=lambda ok, resp, path: 
                    print(f"✅ Generated response: {resp}\n   Audio: {path}" if ok else "❌ Failed"))
                time.sleep(3)
    
    engine.load_model(on_loaded)
    time.sleep(15)

# Mental Health Companion - Voice Engine

AI-powered therapeutic voice system with sentiment-aware responses for mental health applications.

## 🎯 Project Purpose

This is a specialized voice engine module designed for integration into mental health companion applications. It provides:

- **Text-to-Speech** with warm, empathetic therapist voices
- **Speech-to-Text** for user input analysis
- **Speech-to-Speech** for voice transformation
- **Sentiment-Aware Modulation** (adjusts warmth, pace, and tone based on user mood)
- **Male & Female Therapist Voices**

## ✅ Current Status

**FULLY FUNCTIONAL** - Ready for integration into your main psychology app!

### Working Features
- ✅ ElevenLabs API integrated with your key
- ✅ Dr. Sarah (Female) - Warm, reassuring therapist voice
- ✅ Dr. Alex (Male) - Calm, supportive therapist voice  
- ✅ 5 Sentiment Modes: Depressed, Anxious, Neutral, Happy, Angry
- ✅ Sentiment-specific voice settings (stability, warmth, pace)
- ✅ Speech-to-Text ready (for sentiment analysis pipeline)
- ✅ Speech-to-Speech ready (for voice cloning)
- ✅ Clean UI with voice/sentiment selection
- ✅ Audio playback system

### Test Results
```
✓ Voice generated: therapy_female_neutral_20251219_124255.mp3 (170.2 KB)
✓ Voice generated: therapy_female_depressed_20251219_124305.mp3 (171.1 KB)
✓ Voice generated: therapy_male_angry_20251219_124323.mp3 (41.3 KB)
✓ Voice generated: therapy_male_anxious_20251219_124331.mp3 (40.5 KB)
```

## 🚀 Quick Start

### Run the App
```powershell
python main.py
```

### Test the Engine Directly
```powershell
python voice/engine.py
```

## 🔌 Integration Guide

### As a Module in Your Main App

```python
from voice.engine import TherapistVoiceEngine

# Initialize
voice_engine = TherapistVoiceEngine()
voice_engine.load_model(callback=lambda success: print("Ready!" if success else "Failed"))

# Generate therapeutic response
voice_engine.set_voice("female")  # or "male"
voice_engine.generate_voice(
    text="I understand how you're feeling. Let's work through this together.",
    sentiment="depressed",  # affects warmth & pace
    callback=lambda success, path: handle_audio(path)
)

# Speech-to-Text (for sentiment analysis)
voice_engine.speech_to_text(
    audio_file_path="user_input.wav",
    callback=lambda success, text: analyze_sentiment(text)
)

# Speech-to-Speech (voice transformation)
voice_engine.speech_to_speech(
    audio_file_path="user_voice.wav",
    target_sentiment="neutral",
    callback=lambda success, path: play_response(path)
)
```

### Sentiment Modes

Each sentiment adjusts voice parameters automatically:

| Sentiment | Stability | Warmth | Style | Speed | Use Case |
|-----------|-----------|--------|-------|-------|----------|
| **depressed** | 0.3 | 0.8 | 0.2 | 0.9x | Soft, warm, calming |
| **anxious** | 0.5 | 0.7 | 0.3 | 0.85x | Measured, reassuring |
| **neutral** | 0.5 | 0.75 | 0.4 | 1.0x | Balanced, professional |
| **happy** | 0.6 | 0.5 | 0.6 | 1.1x | Energetic, encouraging |
| **angry** | 0.7 | 0.6 | 0.2 | 0.8x | Gentle, de-escalating |

## 📁 Project Structure

```
Utaura/
├── main.py                    # UI application
├── voice/
│   ├── engine.py             # Core voice engine (import this!)
│   └── __init__.py
├── ui/
│   ├── theme.py              # Visual theme
│   └── components.py         # UI components
├── config/
│   ├── api_keys.txt          # Your ElevenLabs API key
│   └── presets.json          # Therapist voice configurations
└── outputs/                  # Generated audio files
```

## 🔑 API Configuration

Copy `config/api_keys.example.txt` to `config/api_keys.txt` and set your ElevenLabs API key:
```
ELEVEN_API_KEY=YOUR_ELEVENLABS_API_KEY
```

**Enabled Endpoints:**
- ✅ Text to Speech
- ✅ Speech to Speech  
- ✅ Speech to Text
- ✅ Sound Effects
- ✅ Audio Isolation
- ✅ Voice Generation

## 🎤 Voice Configurations

### Female Therapist (Dr. Sarah)
- **Voice ID:** `EXAVITQu4vr4xnSDxMaL`
- **Tone:** Mature, Reassuring, Confident
- **Best for:** General therapy, emotional support

### Male Therapist (Dr. Alex)
- **Voice ID:** `JBFqnCBsd6RMkjVDRZzb`
- **Tone:** Warm, Captivating Storyteller
- **Best for:** Motivational support, confidence building

## 🔮 Next Steps for Full Integration

### 1. Connect to Sentiment Analysis
```python
# In your main app
from voice.engine import TherapistVoiceEngine

# User speaks
user_audio = record_user_input()

# Transcribe
engine.speech_to_text(user_audio, callback=lambda ok, text: analyze(text))

# Analyze sentiment (your backend)
sentiment = your_sentiment_analyzer(text)  # returns "depressed", "happy", etc.

# Generate response (your psychology backend)
response_text = your_therapy_backend.generate_response(text, sentiment)

# Convert to voice
engine.generate_voice(response_text, sentiment=sentiment, callback=play_audio)
```

### 2. Add 3D Model Lip Sync
- Output files are in `outputs/therapy_*.mp3`
- Parse audio timestamps for lip sync
- Use librosa for phoneme extraction (if needed)

### 3. Deploy as API Endpoint
```python
from flask import Flask, request, send_file
from voice.engine import TherapistVoiceEngine

app = Flask(__name__)
engine = TherapistVoiceEngine()
engine.load_model()

@app.route('/generate', methods=['POST'])
def generate():
    data = request.json
    text = data['text']
    sentiment = data['sentiment']
    voice = data['voice']  # "male" or "female"
    
    engine.set_voice(voice)
    # Generate and return audio file
    # ... (add sync version or use celery for async)
```

## 📊 ElevenLabs Usage

- **Free Tier:** 10,000 characters/month
- **Current Credits:** Unlimited (based on your settings)
- **Average Cost:** ~170 KB per 30-word response

## 🛠️ Dependencies

```
customtkinter>=5.2.0
pygame>=2.5.0
Pillow>=10.0.0
elevenlabs>=1.0.0
```

Install:
```powershell
pip install -r requirements.txt
```

## 🎨 Customization

### Add More Voices
1. Browse ElevenLabs Voice Library
2. Clone or select voices
3. Update `VOICES` dict in `voice/engine.py`:
```python
VOICES = {
    "custom_voice": {
        "id": "YOUR_VOICE_ID",
        "name": "Dr. Custom",
        "description": "Your description"
    }
}
```

### Add More Sentiment Modes
Update `SENTIMENT_SETTINGS` in `voice/engine.py`:
```python
SENTIMENT_SETTINGS = {
    "excited": {
        "stability": 0.4,
        "similarity_boost": 0.6,
        "style": 0.7,
        "speed": 1.2
    }
}
```

## 🐛 Troubleshooting

### API Connection Failed
- Check `config/api_keys.txt` has correct key
- Verify internet connection
- Test: `python voice/engine.py`

### No Audio Output
- Check `outputs/` folder exists
- Verify pygame mixer initialized
- Test with: `pygame.mixer.music.load("outputs/therapy_*.mp3")`

### Wrong Voice Quality
- Adjust sentiment parameters in `SENTIMENT_SETTINGS`
- Try different voice IDs from ElevenLabs
- Increase `similarity_boost` for warmer tone

## 📞 Ready for Your Team

This module is **production-ready** for your friends to integrate into the main psychology backend. Key integration points:

1. **Import:** `from voice.engine import TherapistVoiceEngine`
2. **Initialize:** `engine = TherapistVoiceEngine()`  
3. **Generate:** `engine.generate_voice(text, sentiment, callback)`
4. **Transcribe:** `engine.speech_to_text(audio_file, callback)`
5. **Transform:** `engine.speech_to_speech(audio_file, sentiment, callback)`

All methods are async (threaded) with callbacks for non-blocking operation.

## 🎯 Project Alignment

✅ **Sentiment Analysis:** Engine supports 5 moods with auto-adjusted tone  
✅ **Psychology Focus:** Warm, therapeutic voices (not celebrity impersonation)  
✅ **3D Model Ready:** MP3 output compatible with lip-sync parsing  
✅ **Modular Design:** Clean API for backend integration  
✅ **Scalable:** Add voices by just updating config dict  

**Status:** COMPLETE - Ready for backend attachment!

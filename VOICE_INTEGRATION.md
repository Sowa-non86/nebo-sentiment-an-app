# Voice Model Integration Guide

## Overview
This guide explains how to integrate the UTAURA voice model with the Nebo Mental Health Companion React application.

## Architecture

```
┌─────────────────────────────────┐
│   React Frontend (Nebo App)     │
│  - Chat Interface               │
│  - Speech-to-Text Input         │
│  - Voice Button Triggers        │
└──────────────┬──────────────────┘
               │ HTTP/WebSocket
               ↓
┌─────────────────────────────────┐
│   Backend (Flask)               │
│  - API endpoints                │
│  - Request routing              │
│  - Audio processing             │
└──────────────┬──────────────────┘
               │
               ↓
┌─────────────────────────────────┐
│  UTAURA Voice Model             │
│  - Text-to-Speech (TTS)         │
│  - Speech Synthesis             │
│  - Audio Generation             │
└─────────────────────────────────┘
```

## Voice Model Components

### 1. Main Voice Model (`main.py`)
- Initializes the UTAURA model
- Manages TTS processing
- Handles audio streaming

### 2. TTS Implementation (`utaura_tts.py`)
- Text-to-speech conversion
- Voice customization
- Audio format handling

### 3. Configuration (`config/`)
- Model parameters
- Voice settings
- Audio output configuration

## Frontend Integration Points

### Chat Component (`src/components/Chat/ChatBox.jsx`)
Handles:
- Message input/output
- Voice button display
- Audio playback

### Voice Input Component (`src/components/Chat/VoiceInput.jsx`)
Handles:
- Speech-to-text capture
- Voice transmission to backend
- Response audio playback

### Speech-to-Text Hook (`src/hooks/useSpeechToText.js`)
Handles:
- Browser's Web Speech API
- Audio stream management
- Transcription processing

## Backend API Endpoints

The Flask backend should expose these endpoints for voice interaction:

```
POST /api/voice/synthesize
  - Input: { text: string, voice: string }
  - Output: Audio file/stream
  
POST /api/voice/process
  - Input: { audio: blob, command: string }
  - Output: { response: string, audio: blob }

GET /api/voice/voices
  - Output: List of available voices

POST /api/chat/message
  - Input: { message: string, userId: string }
  - Output: { response: string, emotion: string }
```

## Setup Instructions

### Step 1: Configure Backend for Voice
Edit `backend/app.py`:
```python
from utaura_voice import initialize_voice_model

# Initialize voice model
voice_model = initialize_voice_model()

@app.route('/api/voice/synthesize', methods=['POST'])
def synthesize_voice():
    data = request.json
    text = data.get('text')
    voice_id = data.get('voice_id', 'default')
    audio = voice_model.synthesize(text, voice_id)
    return send_file(audio, mimetype='audio/mpeg')
```

### Step 2: Configure Frontend API
Edit `src/api/axiosConfig.js`:
```javascript
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

export const voiceAPI = {
  synthesize: (text, voiceId = 'default') => {
    return axios.post(`${API_BASE_URL}/api/voice/synthesize`, {
      text,
      voice_id: voiceId
    }, { responseType: 'blob' });
  },
  
  processVoice: (audioBlob, command) => {
    const formData = new FormData();
    formData.append('audio', audioBlob);
    formData.append('command', command);
    return axios.post(`${API_BASE_URL}/api/voice/process`, formData);
  }
};
```

### Step 3: Update VoiceInput Component
Edit `src/components/Chat/VoiceInput.jsx`:
```javascript
import { voiceAPI } from '../../api/axiosConfig';

const handleVoiceResponse = async (messageText) => {
  try {
    // Get voice synthesis
    const audioBlob = await voiceAPI.synthesize(messageText);
    
    // Play the audio
    const audioUrl = URL.createObjectURL(audioBlob);
    const audio = new Audio(audioUrl);
    audio.play();
    
    // Show avatar animation
    setIsAnimating(true);
    audio.onended = () => setIsAnimating(false);
  } catch (error) {
    console.error('Voice synthesis error:', error);
  }
};
```

## Voice Customization

### Available Voices
The voice model supports multiple voice profiles. Configure in `Voicing model(UTAURA)/config/voice_config.json`:

```json
{
  "default_voice": "warm_compassionate",
  "voices": {
    "warm_compassionate": {
      "gender": "neutral",
      "tone": "supportive",
      "speed": 1.0,
      "pitch": 1.0
    },
    "professional": {
      "gender": "neutral",
      "tone": "professional",
      "speed": 0.95,
      "pitch": 1.1
    }
  }
}
```

### ElevenLabs Integration
If using ElevenLabs for voice:

```python
# In Voicing model(UTAURA)/utaura_tts.py
from elevenlabs import generate, play

def synthesize_with_elevenlabs(text, voice_id):
    audio = generate(
        text=text,
        voice=voice_id,
        model="eleven_monolingual_v1"
    )
    return audio
```

## Testing Voice Integration

### Frontend Test
```javascript
// In src/components/Chat/VoiceInput.jsx
const testVoiceOutput = async () => {
  const testText = "Hello, I'm Nebo, your mental health companion.";
  try {
    const response = await voiceAPI.synthesize(testText);
    const audio = new Audio(URL.createObjectURL(response));
    audio.play();
  } catch (error) {
    console.error('Test failed:', error);
  }
};
```

### Backend Test
```bash
cd backend
python -c "from utaura_tts import synthesize; synthesize('Test message')"
```

### Voice Model Test
```bash
cd "Voicing model(UTAURA)"
python test_tts.py
```

## Troubleshooting

### Voice Audio Not Playing
1. Check browser audio permissions
2. Verify backend is running
3. Check CORS configuration in Flask
4. Verify audio file format

### Voice Synthesis Errors
1. Check ElevenLabs API key
2. Verify text encoding (UTF-8)
3. Check text length limits
4. Review error logs in backend

### Connection Issues
1. Verify all services running (Frontend, Backend, Voice Model)
2. Check network/firewall settings
3. Verify API endpoints are correct
4. Check environment variables

## Performance Optimization

### Audio Caching
Cache frequently used voice responses:
```javascript
const voiceCache = new Map();

const getCachedVoice = async (text, voice) => {
  const key = `${text}-${voice}`;
  if (voiceCache.has(key)) {
    return voiceCache.get(key);
  }
  const audio = await voiceAPI.synthesize(text, voice);
  voiceCache.set(key, audio);
  return audio;
};
```

### Streaming Audio
For long responses, use audio streaming instead of waiting for complete synthesis.

## Security Considerations

1. **API Rate Limiting** - Prevent voice synthesis abuse
2. **Input Validation** - Sanitize text input before synthesis
3. **Authentication** - Require user authentication for voice API
4. **Audio Storage** - Don't store user audio without consent

## Next Steps

1. Run the backend server
2. Start the React development server
3. Test voice input/output in ChatBox component
4. Configure ElevenLabs API key
5. Customize voices for your brand

---

**Last Updated:** December 2024  
**Version:** 1.0.0

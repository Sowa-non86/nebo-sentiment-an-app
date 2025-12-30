# 🎤 Voice Integration Setup Guide

## Current Status

✅ **Backend voice endpoint created** (`/api/voice`)  
✅ **Frontend VoiceInput component ready**  
✅ **ChatBox integrated with voice playback**  
✅ **ElevenLabs SDK installed**  
❌ **API key needed** (get free key from ElevenLabs)

---

## 🚀 Quick Setup (5 minutes)

### Step 1: Get Your Free ElevenLabs API Key

1. Go to **[ElevenLabs](https://elevenlabs.io/sign-up)**
2. Sign up for a free account (10,000 characters/month free)
3. Go to **[Settings → API Keys](https://elevenlabs.io/app/settings/api-keys)**
4. Click **"Generate API Key"**
5. Copy your key (looks like: `sk_abc123...`)

### Step 2: Add API Key to Backend

Open `backend/.env` and replace the placeholder:

```env
ELEVEN_API_KEY="sk_YOUR_ACTUAL_KEY_HERE"
```

### Step 3: Restart Backend

```powershell
cd backend
python app.py
```

### Step 4: Test Voice

1. Open the app (should already be running)
2. Start chatting with Nebo
3. Click the **speaker icon** 🔊 in the chat header to toggle voice
4. Send a message - Nebo's response will be spoken!

---

## 🎯 Features Implemented

### Voice Output (Text-to-Speech)
- ✅ **Empathetic female therapist voice** (Bella from ElevenLabs)
- ✅ **Mood-aware voice modulation**:
  - **Happy**: Energetic, encouraging (stability 0.6, style 0.6)
  - **Sad**: Soft, warm, calming (stability 0.3, warmth 0.8)
  - **Anxious**: Measured, reassuring (stability 0.5)
  - **Angry**: Gentle, de-escalating (stability 0.7)
  - **Neutral**: Balanced, professional (stability 0.5)
- ✅ **Toggle button** to turn voice on/off
- ✅ **Auto-play** AI responses

### Voice Input (Speech-to-Text)
- ✅ **Microphone button** next to chat input
- ✅ **Uses browser's Web Speech API** (free, no backend needed)
- ✅ **Works offline** on Chrome/Edge

---

## 🎨 UI Changes Made

### ChatBox Header
- Added **voice toggle button** (🔊 when on, 🔇 when off)
- Orange gradient when active, gray when disabled

### Chat Input
- Added **microphone button** (🎤)
- **Red pulsing** animation when recording
- **Processing spinner** while transcribing
- **Auto-fills** input field with transcript

### Voice Settings
- Mood-based voice parameters automatically adjusted
- Audio files saved to `backend/audio_outputs/` folder

---

## 🔧 Technical Details

### Backend Endpoint

```python
POST /api/voice
Body: {
  "text": "Your message here",
  "mood": "happy" // or sad, anxious, angry, neutral
}
Returns: Audio file (MP3)
```

### Frontend Integration

```jsx
// Toggle voice
const [voiceEnabled, setVoiceEnabled] = useState(true);

// Play AI response
await playVoice(aiText, mood);

// Voice input
<VoiceInput onTranscript={(text) => setInput(text)} />
```

---

## 📊 API Limits

### ElevenLabs Free Tier
- **10,000 characters/month**
- **~100 messages** (average 100 chars per response)
- **Resets monthly**
- **No credit card required**

### Paid Plans (if needed later)
- **Starter**: $5/month → 30,000 characters
- **Creator**: $22/month → 100,000 characters

---

## 🐛 Troubleshooting

### "Voice service not configured"
- Check if `ELEVEN_API_KEY` is in `backend/.env`
- Restart backend: `python app.py`
- Look for `✅ ElevenLabs Voice Engine configured` in terminal

### Microphone not working
- Check browser permissions (click 🔒 in address bar)
- Use Chrome/Edge (Firefox has limited support)
- Try HTTPS (Speech API requires secure context)

### Voice not playing
- Check speaker icon 🔊 is orange (enabled)
- Open browser console (F12) for errors
- Verify backend is running on port 5000

### "Failed to fetch" error
- Make sure backend is running: `cd backend; python app.py`
- Check if `http://localhost:5000` is accessible
- Verify CORS is enabled in backend

---

## 🎭 Voice Personalities Available

Current voice: **Bella** (EXAVITQu4vr4xnSDxMaL)
- Soft, empathetic therapist tone
- Works well for mental health conversations

To change voice (in `backend/app.py`):
```python
voice_id = "EXAVITQu4vr4xnSDxMaL"  # Bella (female, empathetic)
# Or try:
# "pqHfZKP75CvOlQylNhV4"  # Bill (male, trustworthy)
# "21m00Tcm4TlvDq8ikWAM"  # Rachel (female, calm)
```

Browse more voices: https://elevenlabs.io/voice-library

---

## 🚀 Next Steps (Optional Upgrades)

1. **Custom voice cloning** - Clone your own therapist voice
2. **Real-time streaming** - Stream audio as it's generated
3. **Multiple languages** - Add support for Spanish, French, etc.
4. **Voice selection UI** - Let users choose male/female voice
5. **Background music** - Add subtle ambient sounds

---

## 📝 Files Modified

- ✅ `backend/app.py` - Added `/api/voice` endpoint
- ✅ `backend/requirements.txt` - Added `elevenlabs>=1.0.0`
- ✅ `backend/.env` - Added `ELEVEN_API_KEY` placeholder
- ✅ `src/components/Chat/VoiceInput.jsx` - Created voice input component
- ✅ `src/components/Chat/ChatBox.jsx` - Integrated voice playback + input

---

## ✨ Summary

Voice integration is **95% complete**! Just need your ElevenLabs API key to activate it.

**Get your key**: https://elevenlabs.io/sign-up (takes 2 minutes)

Once added, restart backend and enjoy talking with Nebo! 🎉

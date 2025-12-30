# ElevenLabs API Setup Guide

## Quick Start

### 1. Get Your API Key
1. Go to [ElevenLabs Settings](https://elevenlabs.io/app/settings/api-keys)
2. Sign up/login if needed
3. Copy your API key

### 2. Configure API Key
Open `config/api_keys.txt` and replace `your_api_key_here` with your actual key:
```
ELEVEN_API_KEY=sk_abc123...
```

### 3. Get Voice IDs
1. Go to [ElevenLabs Voice Library](https://elevenlabs.io/app/voice-library)
2. Find or create voices for your characters
3. Copy the Voice IDs

### 4. Update Voice Mappings
Edit `voice/engine.py` around line 75:
```python
voice_map = {
    "jesse_pinkman": "YOUR_VOICE_ID_HERE",  # Replace with actual ID
    "salman_khan": "YOUR_VOICE_ID_HERE",    # Replace with actual ID
}
```

### 5. Run the App
```powershell
python main.py
```

## Finding Voice IDs

### Option A: Use Pre-made Voices
Browse ElevenLabs Voice Library and copy IDs from voice URLs:
- URL: `https://elevenlabs.io/app/voice-lab/share/abc123`
- Voice ID: `abc123`

### Option B: Clone Voices
1. Go to Voice Lab
2. Upload audio samples (Jesse Pinkman clips, Salman Khan clips, etc.)
3. Create cloned voice
4. Copy the Voice ID from the voice settings

## API Pricing
- Free tier: 10,000 characters/month
- Paid: Starting at $5/month for 30,000 characters
- See: https://elevenlabs.io/pricing

## Testing
```powershell
# Test the engine directly
python voice/engine.py
```

## Troubleshooting

### "API key not configured"
- Check `config/api_keys.txt` exists
- Verify the key starts with `sk_`
- No spaces before/after the equals sign

### "Voice not found"
- Voice IDs must match exactly
- Check IDs in your ElevenLabs dashboard
- Case-sensitive

### Audio not playing
- ElevenLabs returns MP3 format
- pygame should handle this automatically
- Check `outputs/` folder for generated files

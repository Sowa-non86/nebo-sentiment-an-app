"""
UTAURA TTS — Single-file, reusable voice synthesis module

Purpose: Provide realistic, emotion-aware voice for your apps (React backend ready).
- Default backend: ElevenLabs (premium quality)
- Returns WAV bytes (ready to send to clients or write once to temp file)
- No UI dependencies

Usage:
    from utaura_tts import UtauraTTS
    tts = UtauraTTS()
    wav_bytes, emotion = tts.synthesize("I got a job!", voice="female")
    # send wav_bytes to frontend or write to a temp file

Config:
- Reads ELEVEN_API_KEY from environment or config/api_keys.txt
    Environment: set ELEVEN_API_KEY
    File:        config/api_keys.txt with a line ELEVEN_API_KEY=...

Dependencies:
- elevenlabs>=1.0.0
- vaderSentiment>=3.3.2
"""

from __future__ import annotations
import os
import io
import wave
from typing import Optional, Tuple, Literal

# Emotion detection (VADER)
try:
    from vaderSentiment.vaderSentiment import SentimentIntensityAnalyzer
    _HAS_VADER = True
except Exception:
    _HAS_VADER = False

# ElevenLabs SDK
try:
    from elevenlabs import ElevenLabs
    _HAS_ELEVEN = True
except Exception:
    _HAS_ELEVEN = False


class UtauraTTS:
    """Minimal, production-ready TTS with emotion-aware parameter tuning."""

    VOICES = {
        "male": {
            "eleven_voice_id": "pqHfZKP75CvOlQylNhV4",  # Bill - warm
        },
        "female": {
            "eleven_voice_id": "EXAVITQu4vr4xnSDxMaL",  # Bella - empathetic
        },
    }

    EMOTION_KEYWORDS = {
        "depressed": ["sad", "depressed", "hopeless", "worthless", "suicide", "empty", "numb", "down", "low", "terrible"],
        "anxious": ["worried", "anxious", "stressed", "nervous", "scared", "fear", "panic", "tense", "overwhelmed"],
        "happy": ["happy", "great", "wonderful", "amazing", "excited", "love", "proud", "awesome", "perfect"],
        "angry": ["angry", "furious", "mad", "hate", "unfair", "upset", "rage"],
        "neutral": [],
    }

    def __init__(self, eleven_api_key: Optional[str] = None):
        if not _HAS_ELEVEN:
            raise RuntimeError("elevenlabs package not installed. Run: pip install elevenlabs")

        self.eleven_api_key = (
            eleven_api_key
            or os.environ.get("ELEVEN_API_KEY")
            or self._read_key_from_file("config/api_keys.txt", "ELEVEN_API_KEY")
        )
        if not self.eleven_api_key:
            raise RuntimeError("Missing ELEVEN_API_KEY (env or config/api_keys.txt)")

        self.client = ElevenLabs(api_key=self.eleven_api_key)
        self._analyzer = SentimentIntensityAnalyzer() if _HAS_VADER else None

    @staticmethod
    def _read_key_from_file(path: str, key_name: str) -> Optional[str]:
        try:
            if os.path.exists(path):
                with open(path, "r", encoding="utf-8") as f:
                    for line in f:
                        line = line.strip()
                        if line.startswith(f"{key_name}="):
                            return line.split("=", 1)[1].strip()
        except Exception:
            pass
        return None

    def detect_emotion(self, text: str) -> str:
        """Detect emotion using phrase hints, keywords, and VADER sentiment."""
        if not text:
            return "neutral"
        t = text.lower().strip()

        # High-signal hints
        if any(h in t for h in ("my dog died", "my cat died", "passed away", "funeral", "grief")):
            return "depressed"
        if any(h in t for h in ("i like this girl", "i like this boy", "crush")):
            return "anxious"

        # Keyword pass
        for emo, kws in self.EMOTION_KEYWORDS.items():
            for kw in kws:
                if kw in t:
                    return emo

        # VADER sentiment
        try:
            if self._analyzer:
                scores = self._analyzer.polarity_scores(text)
                c = scores.get("compound", 0.0)
                if c >= 0.55:
                    return "happy"
                if c <= -0.55:
                    return "depressed"
                if c <= -0.25:
                    return "anxious"
                if c >= 0.25:
                    return "happy"
        except Exception:
            pass

        return "neutral"

    def _eleven_params_for_emotion(self, emotion: str) -> Tuple[float, float, float]:
        """Return (stability, similarity_boost, style) for ElevenLabs."""
        presets = {
            "happy": (0.45, 0.82, 0.55),       # upbeat
            "depressed": (0.70, 0.80, 0.25),   # gentle
            "anxious": (0.40, 0.75, 0.60),     # slightly shaky
            "angry": (0.50, 0.80, 0.45),       # firm
            "neutral": (0.55, 0.80, 0.35),     # balanced
        }
        return presets.get(emotion, presets["neutral"])

    def _wrap_pcm_to_wav(self, pcm_bytes: bytes, sample_rate: int = 24000) -> bytes:
        """Wrap raw 16-bit mono PCM into RIFF/WAV container bytes."""
        out = io.BytesIO()
        with wave.open(out, "wb") as wf:
            wf.setnchannels(1)
            wf.setsampwidth(2)  # 16-bit
            wf.setframerate(sample_rate)
            wf.writeframes(pcm_bytes)
        return out.getvalue()

    def synthesize(
        self,
        text: str,
        voice: Literal["male", "female"] = "female",
        emotion_hint: Optional[str] = None,
    ) -> Tuple[bytes, str]:
        """Synthesize speech and return (wav_bytes, detected_emotion).

        - Detect emotion if not provided, tune ElevenLabs voice settings accordingly.
        - Output: WAV bytes (wrapped from raw PCM for compatibility).
        """
        if not text or not text.strip():
            raise ValueError("Text is empty")

        voice_id = self.VOICES.get(voice, self.VOICES["female"])['eleven_voice_id']
        emotion = emotion_hint or self.detect_emotion(text)
        stability, similarity, style = self._eleven_params_for_emotion(emotion)

        # ElevenLabs: generator of raw PCM chunks when output_format='pcm_24000'
        audio_gen = self.client.text_to_speech.convert(
            voice_id=voice_id,
            text=text,
            model_id="eleven_multilingual_v2",
            output_format="pcm_24000",
            optimize_streaming_latency=3,
            voice_settings={
                "stability": stability,
                "similarity_boost": similarity,
                "style": style,
                "use_speaker_boost": True,
            },
        )

        # Accumulate PCM chunks in memory
        pcm_buf = io.BytesIO()
        wrote_any = False
        for chunk in audio_gen:
            if chunk:
                pcm_buf.write(chunk)
                wrote_any = True
        if not wrote_any:
            raise RuntimeError("ElevenLabs returned no audio chunks")

        wav_bytes = self._wrap_pcm_to_wav(pcm_buf.getvalue(), sample_rate=24000)
        return wav_bytes, emotion


if __name__ == "__main__":
    # Quick self-test
    tts = UtauraTTS()
    for txt in [
        "i got a job",
        "my dog died",
        "i like this girl in my class",
    ]:
        wav, emo = tts.synthesize(txt, voice="female")
        print(f"text='{txt}' -> emotion='{emo}', wav_len={len(wav)} bytes")
        # Optionally write to temp file for a manual listen
        # import tempfile
        # p = tempfile.NamedTemporaryFile(delete=False, suffix=".wav").name
        # open(p, 'wb').write(wav)
        # print("saved:", p)

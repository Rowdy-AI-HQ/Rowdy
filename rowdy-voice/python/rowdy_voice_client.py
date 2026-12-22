"""Rowdy Voice client example (Python 3, standard library only).

AI voice — not a real human. Browser default: free Kokoro "af_heart",
natural rate 0.96, pitch 1.0, brief pauses between sentences.
Run: python3 rowdy_voice_client.py "Hello Rowdy" Shared config: ../protocol.json (same APIv2/Kokoro settings as ../rowdy-voice.js).
"""
import json
import re
import sys
import time
import urllib.request

API_BASE = "https://apiv2.areturns13.workers.dev"
VOICE = {"engine": "kokoro", "voice": "af_heart", "rate": 0.96, "pitch": 1.0}


def split_sentences(text):
    clean = re.sub(r"\s+", " ", text or "").strip()
    return [s for s in re.split(r"(?<=[.!?])\s+", clean) if s]


def sentence_pause_ms(sentence):
    c = sentence.strip()[-1:] 
    return 420 if c in "?!" else 320 if c == "." else 160


def ask_rowdy(message, api_base=API_BASE):
    req = urllib.request.Request(
        api_base + "/chat",
        data=json.dumps({"message": message}).encode(),
        headers={"Content-Type": "application/json", "Accept": "application/json", "User-Agent": "RowdyVoice/1.0 (+https://github.com/Rowdy-AI-HQ/Rowdy/tree/main/rowdy-voice/python)"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=60) as res:
        data = json.loads(res.read().decode())
    return data.get("reply") or data.get("response") or data.get("message") or data.get("text") or ""


def speak_reply(text, speak=print):
    """Speak one sentence at a time, pausing naturally between them."""
    for sentence in split_sentences(text):
        speak(sentence)  # plug in Kokoro / your TTS here, using VOICE settings
        time.sleep(sentence_pause_ms(sentence) / 1000)


if __name__ == "__main__":
    speak_reply(ask_rowdy(" ".join(sys.argv[1:]) or "Hello Rowdy"))

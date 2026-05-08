import whisper
import torch
import sounddevice as sd
import numpy as np

class VoiceModule:
    def __init__(self):
        # Load whisper model on GPU
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        self.model = whisper.load_model("base", device=self.device)

    def listen(self):
        # Record audio and transcribe
        print("Listening...")
        # Placeholder for recording logic
        # result = self.model.transcribe(audio_path)
        # return result["text"]
        return "voice command placeholder"

    def speak(self, text):
        # Integration with ElevenLabs or local TTS
        print(f"Speaking: {text}")
        pass

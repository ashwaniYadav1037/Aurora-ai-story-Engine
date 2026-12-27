"""Synthesize a timed English narration with one Piper session per story."""
import json
import sys
import wave
from piper_tts import PiperVoice, SynthesisConfig

# length multiplier, gain and silence in seconds
delivery = {
    "Steady": (1.08, 1, .23),
    "Suspense": (1.19, .88, .52),
    "Urgent": (.94, 1, .14),
    "Tender": (1.15, .90, .38),
    "Bright": (1.01, .98, .20),
}


def narrate(model, path, segments):
    voice = PiperVoice.load(model)
    rate = voice.config.sample_rate
    with wave.open(path, "wb") as track:
        track.setparams((1, 2, rate, 0, "NONE", "PCM"))
        for segment in segments:
            scale, gain, gap = delivery[segment["tone"]]
            config = SynthesisConfig(length_scale=scale, volume=gain)
            start = track.tell()
            for chunk in voice.synthesize(segment["line"], syn_config=config):
                track.writeframes(chunk.audio_int16_bytes)
            if track.tell() == start:
                continue
            # The final mix adds 1.1 seconds of lead-in.
            segment["start"] = round(start / rate + 1.1, 3)
            track.writeframes(bytes(round(rate * gap) * 2))
        return {"duration": track.tell() / rate + 3, "segments": segments}


if __name__ == "__main__":
    with open(sys.argv[3], encoding="utf-8") as source:
        print(json.dumps(narrate(sys.argv[1], sys.argv[2], json.load(source))))

"""Generate the Hindi dialogue with Kokoro TTS. Usage: python voice.py <model_dir> <out_dir>"""
import json, sys, soundfile as sf
from kokoro_onnx import Kokoro

LINES = [
    ("owl",   "hm_psi",   1.25, "डायमंड हेलीकॉप्टर, सौ करोड़!"),
    ("hathi", "hm_psi",   1.20, "पचास हज़ार करोड़ मेरी बोली!"),
    ("hathi", "hm_psi",   1.25, "शेरू, तेरी इतनी औकात नहीं, घर जा!"),
    ("sheru", "hm_omega", 1.35, "मिलियन, बिलियन, ट्रिलियन, घोप घोप डॉलर, आलू का पकोड़ा! रसोड़े में कौन था?"),
    ("hathi", "hm_psi",   1.10, "मैं हार गया!"),
    ("sheru", "hm_omega", 1.05, "हेलीकॉप्टर मेरा!"),
]

model_dir, out_dir = sys.argv[1], sys.argv[2]
k = Kokoro(f"{model_dir}/kokoro.onnx", f"{model_dir}/voices.bin")
meta = []
for i, (who, voice, speed, text) in enumerate(LINES):
    samples, sr = k.create(text, voice=voice, speed=speed, lang="hi")
    path = f"{out_dir}/raw_{i}_{who}.wav"
    sf.write(path, samples, sr)
    meta.append({"i": i, "who": who, "file": path, "dur": round(len(samples) / sr, 3)})
print(json.dumps(meta, indent=1))

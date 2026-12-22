"""Kokoro (0.9.4, PyTorch KPipeline) narration for the Afterhours demo.

Reads remotion/src/narration.json (a copy of script section 4, the single source of the words), synthesizes one wav per scene into
tts/ (git-ignored) and writes word timings (tts/<scene>.words.json) aligned back to the DISPLAYED words, so the captions show the
script's own spelling (TESTUSD, SellerNotAuthorized) while the voice says its pronunciation gloss. Usage: python scripts/tts.py [scene ...]
"""
import json, re, sys, pathlib
import numpy as np
import soundfile as sf
from kokoro import KPipeline

HERE = pathlib.Path(__file__).resolve().parent.parent
NARR = json.loads((HERE / "remotion" / "src" / "narration.json").read_text(encoding="utf8"))
OUT = HERE / "tts"; OUT.mkdir(exist_ok=True)
VOICE, SPEED, SR = "af_heart", 1.0, 24000

# Pronunciation gloss (script section 4): displayed word -> what the voice should say.
GLOSS = {
    "TESTUSD": "test U S D", "MOCKFUND": "mock fund", "NAV": "nav", "USDC": "U S D C", "LP": "L P",
    "SellerNotAuthorized": "Seller Not Authorized", "LP-funded,": "L P funded,", "LP-funded": "L P funded",
}

def say(word: str) -> str:
    core = word
    if core in GLOSS: return GLOSS[core]
    m = re.match(r"^(.*?)([.,:;!?]*)$", word)
    base, punct = m.group(1), m.group(2)
    if base in GLOSS: return GLOSS[base] + punct
    return word.replace("-", " ")

def alnum(s: str) -> str:
    return re.sub(r"[^a-z0-9]", "", s.lower())

pipe = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M")
only = set(sys.argv[1:])
for scene, (_secs, text) in NARR.items():
    if only and scene not in only: continue
    shown = text.split()
    spoken = [say(w) for w in shown]
    tts_text = " ".join(spoken)
    audio, timed, offset = [], [], 0.0
    for r in pipe(tts_text, voice=VOICE, speed=SPEED, split_pattern=None):
        a = r.audio.numpy() if hasattr(r.audio, "numpy") else np.asarray(r.audio)
        for tk in (r.tokens or []):
            if tk.start_ts is None or tk.end_ts is None or not alnum(tk.text): continue
            timed.append((alnum(tk.text), offset + float(tk.start_ts), offset + float(tk.end_ts)))
        offset += len(a) / SR
        audio.append(a)
    wav = np.concatenate(audio)
    sf.write(OUT / f"{scene}.wav", wav, SR)
    # char-level alignment: each displayed word owns the timed tokens that cover its spoken letters
    words, ti, buf_chars = [], 0, ""
    for disp, spk in zip(shown, spoken):
        need = alnum(spk); start = end = None; got = ""
        while ti < len(timed) and len(got) < len(need):
            tok, s, e = timed[ti]; ti += 1
            got += tok; start = s if start is None else start; end = e
        if start is None:  # no timed token left: pin to the end of what we have
            start = end = words[-1]["end"] if words else 0.0
        words.append({"text": disp, "start": round(start, 3), "end": round(end, 3)})
        if got != need: print(f"  align note {scene}: '{disp}' wanted '{need}' got '{got}'")
    (OUT / f"{scene}.words.json").write_text(json.dumps({"scene": scene, "seconds": round(len(wav) / SR, 3), "words": words}, indent=1), encoding="utf8")
    print(f"{scene}: {len(wav)/SR:5.2f}s audio, {len(shown)} words (planned {_secs}s)")

"""
Renders every delegation's opening speech to audio/<slug>.mp3 via ElevenLabs.

Colab:
    !pip -q install elevenlabs
    # upload speeches.json + this file, then:
    !python generate_audio.py

The [tags] in each speech only work on eleven_v3 — on v2 models the voice
reads the word "excited" out loud.
"""
import json, os, sys
from elevenlabs.client import ElevenLabs

MODEL_ID = "eleven_v3"
DEFAULT_VOICE = "A3TiUH9xcSptIzvOUBnB"   # fallback only; casting lives in build_speeches.py

def get_key():
    if os.environ.get("ELEVENLABS_API_KEY"):
        return os.environ["ELEVENLABS_API_KEY"]
    try:                                    # Colab Secrets (key icon, left sidebar)
        from google.colab import userdata
        return userdata.get("ELEVENLABS_API_KEY")
    except Exception:
        import getpass
        return getpass.getpass("ElevenLabs API key: ")

client = ElevenLabs(api_key=get_key())

def synthesize(text, voice_id, out_path):
    stream = client.text_to_speech.convert(
        voice_id=voice_id,
        model_id=MODEL_ID,
        text=text,
        output_format="mp3_44100_128",
        voice_settings={"stability": 0.5, "similarity_boost": 0.75},
    )
    with open(out_path, "wb") as f:
        f.write(b"".join(stream))

def main():
    speeches = json.load(open("speeches.json", encoding="utf-8"))
    os.makedirs("audio", exist_ok=True)
    only = set(sys.argv[1:])                # `python generate_audio.py kenya india` for a subset

    for s in speeches:
        if only and s["slug"] not in only:
            continue
        out = s["audio"]
        if os.path.exists(out):             # never pay twice for the same line
            print(f"skip   {s['country']:<15} (exists)")
            continue
        try:
            synthesize(s["tts"], s.get("voice", DEFAULT_VOICE), out)
            print(f"wrote  {s['country']:<15} {s.get('voice_name',''):<9} {out}")
        except Exception as e:
            print(f"FAILED {s['country']:<15} {e}")

if __name__ == "__main__":
    main()

import asyncio
import unicodedata
from pathlib import Path
import edge_tts

VOICE = "bn-BD-NabanitaNeural"
RATE = "+20%"  # same speed as the video

OUT = Path("voice_test")
OUT.mkdir(exist_ok=True)


def nfc(text):
    return unicodedata.normalize("NFC", text)


def one_piece(text):
    # one-piece forms of ড় and য় (U+09DC, U+09DF)
    return text.replace("\u09a1\u09bc", "\u09dc").replace("\u09af\u09bc", "\u09df")


def build(template, *words, whole=False):
    # same steps as make_voice.py: normalise, then সৈয়দ in one-piece form
    text = nfc(template.format(*words))
    text = text.replace(nfc("সৈয়দ"), one_piece(nfc("সৈয়দ")))
    return one_piece(text) if whole else text


S2 = "এই {} লড়াইয়ের নেতৃত্বে ছিলেন {} মীর নিসার আলী। ইতিহাস তাঁকে চেনে তিতুমীর নামে।"
S6 = (
    "আঠারোই নভেম্বর, আঠারোশো একত্রিশ। ব্রিটিশ ইস্ট ইন্ডিয়া কোম্পানির বাহিনী "
    "এগিয়ে এইলো নারকেলবেড়িয়ার দিকে। একদিকে প্রশিক্ষিত {} আর কামান। "
    "অন্যদিকে তিতুমীরের অনুসারীরা, সীমিত অস্ত্র নিয়ে প্রতিরোধের প্রস্তুতিতে।"
)

TESTS = [
    (
        "01  অসম  (scene 2)",
        [
            ("অশম  (as in the video now)", build(S2, "অশম", "সৈয়দ")),
            ("ওশম", build(S2, "ওশম", "সৈয়দ")),
            ("অশোম", build(S2, "অশোম", "সৈয়দ")),
            ("ওশোম", build(S2, "ওশোম", "সৈয়দ")),
            ("অসম  (original spelling)", build(S2, "অসম", "সৈয়দ")),
            ("অশম, with one-piece ড় য় in the whole sentence",
             build(S2, "অশম", "সৈয়দ", whole=True)),
        ],
    ),
    (
        "02  সৈন্য  (scene 6)",
        [
            ("সৈন্য  (as in the video now)", build(S6, "সৈন্য")),
            ("শৈন্য", build(S6, "শৈন্য")),
            ("শৈন্নো", build(S6, "শৈন্নো")),
            ("সৈন্নো", build(S6, "সৈন্নো")),
            ("শইন্নো", build(S6, "শইন্নো")),
        ],
    ),
]


async def say(text, path):
    for attempt in range(3):
        try:
            await edge_tts.Communicate(text, VOICE, rate=RATE).save(str(path))
            return True
        except edge_tts.exceptions.NoAudioReceived:
            await asyncio.sleep(1)
    return False


async def main():
    lines = []
    for i, (title, versions) in enumerate(TESTS, start=1):
        lines.append(title)
        for letter, (label, text) in zip("abcdefgh", versions):
            ok = await say(text, OUT / f"{i:02d}_{letter}.mp3")
            note = "" if ok else "   (FAILED, no audio)"
            lines.append(f"     {letter} = {label}{note}")
    (OUT / "list.txt").write_text("\n".join(lines), encoding="utf-8")
    print("Done. Open voice_test/list.txt in VS Code to see the list.")


asyncio.run(main())
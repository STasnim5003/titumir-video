import asyncio
import re
import unicodedata
from pathlib import Path
import edge_tts

VOICE = "bn-BD-NabanitaNeural"
RATE = "+20%"  # target: total 75-90 seconds

OUT_DIR = Path("public/voice")
OUT_DIR.mkdir(parents=True, exist_ok=True)

BN = r"[\u0980-\u09FF]"  # any Bengali letter

# Spelling fixes for the VOICE only. The words on screen stay the same.
FIXES = [
    ("সাল", "শাল"),
    (rf"শতাংশ(?!{BN})", "শতাংশো"),
    ("শপথ", "শপত"),
    (rf"(?<!{BN})বড়(?!{BN})", "বড়ো"),
    (rf"(?<!{BN})ঋণ(?!{BN})", "রিন"),
    ("ঝুঁকিতে", "ঝুকিতে"),
    ("বিনিয়োগ", "বিনিওগ"),
    (rf"সিদ্ধান্ত(?!{BN})", "শিদ্ধান্তো"),
    (rf"(?<!{BN})অসম(?!{BN})", "অশমো"),
    (rf"(?<!{BN})সৈন্য(?!{BN})", "শৈন্নো"),
    (rf"(?<!{BN})পড়ল(?!{BN})", "পড়লো"),
    (rf"(?<!{BN})নিল(?!{BN})", "নিলো"),
    (rf"আসছিল(?!{BN})", "আসছিলো"),
    (rf"(?<!{BN})এল(?!{BN})", "এইলো"),
    ("সামরিকভাবে", "সামোরিকভাবে"),
    ("বিস্মৃত", "বিশ্মৃত"),
    ("আড়ালে", "আরালে"),
]

# Words where ড় and য় must be sent as ONE letter (not two parts)
ONE_PIECE_WORDS = ["সৈয়দ"]


def nfc(text):
    return unicodedata.normalize("NFC", text)


def one_piece(text):
    return text.replace("\u09a1\u09bc", "\u09dc").replace("\u09af\u09bc", "\u09df")


def fix_for_voice(text):
    text = nfc(text.strip())
    for pattern, replacement in FIXES:
        text = re.sub(nfc(pattern), nfc(replacement), text)
    for word in ONE_PIECE_WORDS:
        text = text.replace(nfc(word), one_piece(nfc(word)))
    return text


SCENES = {
    "scene1": """
আঠারোশো একত্রিশ সাল। বাংলার এক গ্রামে দাঁড়িয়ে আছে বাঁশের তৈরি এক দুর্গ। সামনে ব্রিটিশ বাহিনী। সঙ্গে কামান। প্রশ্ন একটাই, কামানের গোলার সামনে বাঁশ কতক্ষণ টিকবে?
""",
    "scene2": """
এই অসম লড়াইয়ের নেতৃত্বে ছিলেন সৈয়দ মীর নিসার আলী। ইতিহাস তাঁকে চেনে তিতুমীর নামে।
""",
    "scene3": """
তাঁর আন্দোলনের শুরুটা শুধু ইংরেজদের বিরুদ্ধে ছিল না। স্থানীয় জমিদারদের নিপীড়ন, ধর্মীয় বিরোধ আর কৃষকদের ওপর অত্যাচার, সব মিলিয়ে বাংলার গ্রামাঞ্চলে জমছিল ক্ষোভ।
""",
    "scene4": """
তিতুমীর সংগঠিত করলেন অনুসারীদের। প্রতিরোধ ছড়িয়ে পড়ল বারাসাত অঞ্চলে। স্থানীয় ক্ষমতার সঙ্গে সংঘাত ক্রমেই রূপ নিল কোম্পানি শাসনের বিরুদ্ধে চ্যালেঞ্জে।
""",
    "scene5": """
নারকেলবেড়িয়ায় তৈরি হলো বাঁশের কেল্লা। বাঁশ, মাটি আর স্থানীয় উপকরণে গড়া সেই প্রতিরক্ষা ঘাঁটি হয়ে উঠল বিদ্রোহের প্রতীক। কিন্তু সামনে আসছিল আরও বড় বিপদ।
""",
    "scene6": """
আঠারোই নভেম্বর, আঠারোশো একত্রিশ। ব্রিটিশ ইস্ট ইন্ডিয়া কোম্পানির বাহিনী এগিয়ে এল নারকেলবেড়িয়ার দিকে। একদিকে প্রশিক্ষিত সৈন্য আর কামান। অন্যদিকে তিতুমীরের অনুসারীরা, সীমিত অস্ত্র নিয়ে প্রতিরোধের প্রস্তুতিতে।
""",
    "scene7": """
উনিশে নভেম্বর। কামানের আঘাতে ভেঙে পড়ল বাঁশের কেল্লার প্রতিরক্ষা। তিতুমীর নিহত হলেন। বিদ্রোহ সামরিকভাবে পরাজিত হলো।
""",
    "scene8": """
তিতুমীরের কেল্লা কামান থামাতে পারেনি। কিন্তু তাঁর প্রতিরোধ দেখিয়ে দিয়েছিল, বাংলার গ্রামাঞ্চলেও কোম্পানির কর্তৃত্বকে চ্যালেঞ্জ করা সম্ভব।
""",
    "scene9": """
কেল্লা ধ্বংস হয়েছিল। তিতুমীরও বেঁচে ফেরেননি। তবু প্রায় দুই শতাব্দী পরেও মানুষ মনে রেখেছে সেই বাঁশের কেল্লা। কারণ ইতিহাসে সব পরাজয় বিস্মৃত হয় না। বেঙ্গল আনফোল্ডেড। ইতিহাসের আড়ালে থাকা গল্প।
""",
}


async def main():
    for name, text in SCENES.items():
        out_file = OUT_DIR / f"{name}.mp3"
        print("Creating", out_file)
        spoken = fix_for_voice(text)
        for attempt in range(3):
            try:
                communicate = edge_tts.Communicate(spoken, VOICE, rate=RATE)
                await communicate.save(str(out_file))
                break
            except edge_tts.exceptions.NoAudioReceived:
                print("  no audio received, trying again...")
                await asyncio.sleep(1)
        else:
            print("  FAILED:", name)
    print("Done")


asyncio.run(main())
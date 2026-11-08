import os
import sys
import re
import json
import hashlib
import asyncio
import edge_tts

try:
    if sys.stdout.encoding != 'utf-8':
        sys.stdout.reconfigure(encoding='utf-8', errors='replace')
        sys.stderr.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE_DIR = os.path.join(BASE_DIR, "audio_cache")
MANIFEST_FILE = os.path.join(BASE_DIR, "js", "audio_manifest.js")
os.makedirs(CACHE_DIR, exist_ok=True)

VOICE = "vi-VN-HoaiMyNeural"
SEMAPHORE = asyncio.Semaphore(4)

def get_hashes(text: str):
    h_0 = hashlib.md5(f"{text}_{VOICE}_+0%".encode("utf-8")).hexdigest()
    h_fast = hashlib.md5(f"{text}_{VOICE}_+10%".encode("utf-8")).hexdigest()
    h_slow = hashlib.md5(f"{text}_{VOICE}_-15%".encode("utf-8")).hexdigest()
    h_raw = hashlib.md5(f"{text}_{VOICE}".encode("utf-8")).hexdigest()
    return [h_0, h_fast, h_slow, h_raw]

def extract_phrases():
    phrases = set()
    vn_file = os.path.join(BASE_DIR, "js", "vietnamese.js")
    with open(vn_file, "r", encoding="utf-8") as f:
        content = f.read()

    # Find getReadingStories()
    m = re.search(r'getReadingStories\(\)\s*\{(.*?)\n  initReadingView', content, re.DOTALL)
    if not m:
        print("Could not find getReadingStories!")
        return phrases
    block = m.group(1)

    # Extract sentences in paragraphs: '...'
    # Single quoted strings inside paragraphs
    para_sentences = re.findall(r"'(Trong[^']*?|Một[^']*?|Sóc[^']*?|Thỏ[^']*?|Khi[^']*?|Sáng[^']*?|Bé[^']*?|Bà[^']*?|Mai[^']*?|Rùa[^']*?|Đến[^']*?|Tất[^']*?|Năm[^']*?|Sân[^']*?|Cô[^']*?|Mỗi[^']*?|Mẹ[^']*?|Hôm[^']*?|Mười[^']*?|Đàn[^']*?|Có[^']*?|Vì[^']*?|Dân[^']*?|Mất[^']*?|Suốt[^']*?|Ve[^']*?|Kiến[^']*?|Chú[^']*?|Tổ[^']*?|Các[^']*?|An[^']*?|Dưới[^']*?|Đối[^']*?|Nhà[^']*?|Mắt[^']*?|Bàn[^']*?|Buổi[^']*?|Nam[^']*?|Hải[^']*?|Bầu[^']*?|Nhìn[^']*?|Ba[^']*?|Tình[^']*?|Kỳ[^']*?|Đường[^']*?|Vừa[^']*?|Hoa[^']*?|Với[^']*?|Cây[^']*?|Chúng[^']*?|Trên[^']*?|Đúng[^']*?|Nghe[^']*?)'", block)
    for s in para_sentences:
        clean = s.strip()
        if clean:
            phrases.add(clean)

    # Also extract explains
    explains = re.findall(r"explain:\s*'([^']+)'", block)
    for exp in explains:
        clean = exp.strip()
        if clean:
            phrases.add(f"Đúng rồi bé ơi! {clean}")

    return sorted(list(phrases))

async def process_phrase(text: str, idx: int, total: int):
    text = text.strip()
    if not text:
        return
    
    hashes = get_hashes(text)
    paths = [os.path.join(CACHE_DIR, f"{h}.mp3") for h in hashes]
    
    if os.path.exists(paths[0]) and os.path.getsize(paths[0]) > 1000:
        with open(paths[0], "rb") as f:
            data = f.read()
        for p in paths[1:]:
            if not os.path.exists(p) or os.path.getsize(p) <= 1000:
                with open(p, "wb") as f:
                    f.write(data)
        return
    
    async with SEMAPHORE:
        for attempt in range(3):
            try:
                comm = edge_tts.Communicate(text, VOICE)
                await comm.save(paths[0])
                
                with open(paths[0], "rb") as f:
                    data = f.read()
                
                for p in paths[1:]:
                    with open(p, "wb") as f:
                        f.write(data)
                
                print(f"[{idx+1}/{total}] OK: '{text[:35]}...' ({len(data)} bytes)")
                return
            except Exception as e:
                if attempt == 2:
                    print(f"[{idx+1}/{total}] FAIL: '{text[:35]}...': {e}")
                await asyncio.sleep(1.0)

async def main():
    phrases = extract_phrases()
    print(f"Extracted {len(phrases)} unique reading phrases to precache.")
    
    tasks = [process_phrase(text, i, len(phrases)) for i, text in enumerate(phrases)]
    await asyncio.gather(*tasks)
    
    # Generate manifest
    all_files = [f for f in os.listdir(CACHE_DIR) if f.endswith(".mp3")]
    hashes = sorted([os.path.splitext(f)[0] for f in all_files])
    
    js_content = "// Audio Cache Manifest for GitHub Pages\n"
    js_content += f"// Generated {len(hashes)} cached neural AI audio files\n"
    js_content += "window.AUDIO_CACHE_MANIFEST = new Set([\n"
    for h in hashes:
        js_content += f'  "{h}",\n'
    js_content += "]);\n"
    
    with open(MANIFEST_FILE, "w", encoding="utf-8") as fp:
        fp.write(js_content)
    print(f"Successfully updated manifest with {len(hashes)} entries in {MANIFEST_FILE}")

if __name__ == "__main__":
    asyncio.run(main())


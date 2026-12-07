#!/usr/bin/env python3
"""Generate UK & US MP3 audio files for the 379 IELTS V2 expansion words using edge-tts."""

import asyncio
import json
import re
import sys
from pathlib import Path

import edge_tts

ROOT_DIR = Path(__file__).resolve().parent.parent
EXP_PATH = ROOT_DIR / "ielts" / "vocab" / "vocab_expansion_v2.js"
MEDIA_DIR = ROOT_DIR / "ielts" / "vocab" / "media"

START_MARKER = "var EXP = "
END_MARKER = ";\n  window.LP_VOCAB_EXPANSION_V2 = EXP;"
MIN_MP3_BYTES = 500
CONCURRENCY = 6
MAX_RETRIES = 3

VOICES = {
    "uk": "en-GB-SoniaNeural",
    "us": "en-US-AriaNeural",
}


def make_slug(word: str) -> str:
    slug = re.sub(r"[^a-z0-9]+", "_", word.lower()).strip("_")[:36]
    return slug or "word"


def parse_expansion_js(raw_text: str):
    start_idx = raw_text.find(START_MARKER)
    if start_idx == -1:
        raise ValueError("Could not find 'var EXP = ' marker in vocab_expansion_v2.js")
    json_start = start_idx + len(START_MARKER)
    end_idx = raw_text.find(END_MARKER, json_start)
    if end_idx == -1:
        raise ValueError("Could not find 'window.LP_VOCAB_EXPANSION_V2 = EXP;' marker")
    prefix = raw_text[:json_start]
    suffix = raw_text[end_idx:]
    exp_obj = json.loads(raw_text[json_start:end_idx])
    return prefix, exp_obj, suffix


async def synthesize_one(
    sem: asyncio.Semaphore,
    text: str,
    voice: str,
    out_path: Path,
    stats: dict,
    total: int,
):
    if out_path.is_file() and out_path.stat().st_size > MIN_MP3_BYTES:
        stats["skipped"] += 1
        stats["done"] += 1
        return None

    tmp_path = out_path.with_suffix(".mp3.tmp")
    last_err = None
    backoffs = (0.8, 2.0, 4.0)

    async with sem:
        for attempt in range(MAX_RETRIES):
            try:
                if tmp_path.exists():
                    tmp_path.unlink()
                comm = edge_tts.Communicate(text, voice, rate="-4%")
                await comm.save(str(tmp_path))
                if tmp_path.is_file() and tmp_path.stat().st_size > MIN_MP3_BYTES:
                    tmp_path.replace(out_path)
                    stats["generated"] += 1
                    stats["done"] += 1
                    if stats["done"] % 50 == 0 or stats["done"] == total:
                        print(
                            f"Progress: {stats['done']}/{total} "
                            f"(generated={stats['generated']}, skipped={stats['skipped']}, failed={stats['failed']})",
                            flush=True,
                        )
                    return None
                last_err = f"Output too small ({tmp_path.stat().st_size if tmp_path.exists() else 0} bytes)"
            except Exception as exc:
                last_err = str(exc)
            if attempt < MAX_RETRIES - 1:
                await asyncio.sleep(backoffs[attempt])

    if tmp_path.exists():
        try:
            tmp_path.unlink()
        except OSError:
            pass
    stats["failed"] += 1
    stats["done"] += 1
    return (out_path.name, text, voice, last_err or "unknown error")


async def run():
    MEDIA_DIR.mkdir(parents=True, exist_ok=True)
    raw_text = EXP_PATH.read_text(encoding="utf-8")
    prefix, exp_obj, suffix = parse_expansion_js(raw_text)
    items = exp_obj.get("items") or []
    if not items:
        raise ValueError("No items found in EXP")

    tasks_meta = []
    for item in items:
        word = str(item.get("word", "")).strip()
        wid = str(item.get("id", "")).strip()
        if not word or not wid:
            raise ValueError(f"Invalid item: {item}")
        slug = make_slug(word)
        uk_name = f"uk_{slug}_{wid}.mp3"
        us_name = f"us_{slug}_{wid}.mp3"
        tasks_meta.append((item, word, uk_name, us_name))

    total = len(tasks_meta) * 2
    stats = {"done": 0, "generated": 0, "skipped": 0, "failed": 0}
    sem = asyncio.Semaphore(CONCURRENCY)

    coros = []
    for _, word, uk_name, us_name in tasks_meta:
        coros.append(synthesize_one(sem, word, VOICES["uk"], MEDIA_DIR / uk_name, stats, total))
        coros.append(synthesize_one(sem, word, VOICES["us"], MEDIA_DIR / us_name, stats, total))

    results = await asyncio.gather(*coros)
    failures = [r for r in results if r is not None]

    print(
        f"Finished audio synthesis: total={total}, generated={stats['generated']}, "
        f"skipped={stats['skipped']}, failed={len(failures)}",
        flush=True,
    )

    if failures:
        print("Failed files (showing up to 20):", file=sys.stderr)
        for fail in failures[:20]:
            print(" ", fail, file=sys.stderr)
        sys.exit(1)

    for item, _, uk_name, us_name in tasks_meta:
        uk_path = MEDIA_DIR / uk_name
        us_path = MEDIA_DIR / us_name
        if not (uk_path.is_file() and uk_path.stat().st_size > MIN_MP3_BYTES):
            raise RuntimeError(f"Missing/invalid UK file: {uk_path}")
        if not (us_path.is_file() and us_path.stat().st_size > MIN_MP3_BYTES):
            raise RuntimeError(f"Missing/invalid US file: {us_path}")
        item["localUkAudio"] = f"media/{uk_name}"
        item["localUsAudio"] = f"media/{us_name}"

    new_json = json.dumps(exp_obj, indent=2, ensure_ascii=False)
    EXP_PATH.write_text(prefix + new_json + suffix, encoding="utf-8")
    print(f"Updated {EXP_PATH.name} with {len(tasks_meta)} items' localUkAudio/localUsAudio.", flush=True)


if __name__ == "__main__":
    asyncio.run(run())

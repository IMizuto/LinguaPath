#!/usr/bin/env python3
"""
Build the LinguaPath AI Dictionary Gloss Pack (CC BY-NC-SA 4.0) from dat-santa/ai-dictionary.

Generates 2 files inside the output directory (default: assets/packs/ai-dictionary):
  1. LICENSE              (verbatim CC BY-NC-SA 4.0 license from upstream)
  2. ai-dict-gloss.json   (compact lookup index for S4WordDict & Global Search)
"""

from __future__ import annotations

import argparse
import datetime
import io
import json
import re
import urllib.request
import zipfile
from pathlib import Path

DEFAULT_ZIP_URL = "https://github.com/dat-santa/ai-dictionary/archive/refs/heads/main.zip"
DEFAULT_OUT_DIR = Path("assets/packs/ai-dictionary")

LEVEL_ORDER = ("beginner", "business", "coder")
INVALID_XML_CTRL_RE = re.compile(r"[\x00-\x08\x0b\x0c\x0e-\x1f]")
PAREN_SPLIT_RE = re.compile(r"^(.+?)\s*\(([^()]+)\)\s*$")


def clean_text(text: str) -> str:
    """Strip disallowed control characters."""
    return INVALID_XML_CTRL_RE.sub("", text or "")


def fetch_zip_bytes(source_zip: Path | None, url: str) -> bytes:
    """Load the upstream repository zip from disk or download it into memory."""
    if source_zip is not None:
        return source_zip.read_bytes()
    req = urllib.request.Request(
        url,
        headers={
            "User-Agent": "LinguaPath-PackBuilder/1.0 (+https://github.com/dat-santa/ai-dictionary)"
        },
    )
    with urllib.request.urlopen(req, timeout=60) as resp:
        return resp.read()


def detect_zip_prefix(names: list[str]) -> str:
    """Find the top-level directory prefix inside a GitHub archive zip."""
    for name in names:
        if name.endswith("terms-index.json"):
            return name[: -len("terms-index.json")]
    raise RuntimeError("Cannot find terms-index.json inside source zip.")


def read_zip_text(zf: zipfile.ZipFile, prefix: str, rel_path: str) -> str:
    raw = zf.read(prefix + rel_path.lstrip("/"))
    return clean_text(raw.decode("utf-8"))


def build_aliases(slug: str, en_title: str) -> list[str]:
    """Generate clean lowercase lookup aliases including acronyms and parenthetical expansions."""
    seen: dict[str, None] = {}

    def add(val: str) -> None:
        cleaned = re.sub(r"\s+", " ", (val or "").strip().lower())
        if len(cleaned) >= 2 and cleaned not in seen:
            seen[cleaned] = None

    add(slug.replace("-", " "))
    if "-" in slug:
        add(slug)
    add(en_title)

    m = PAREN_SPLIT_RE.match(en_title.strip())
    if m:
        main_part = m.group(1).strip()
        paren_part = m.group(2).strip()
        add(main_part)
        for sub in re.split(r"\s*/\s*", paren_part):
            add(sub)
        for sub in re.split(r"\s*/\s*", main_part):
            add(sub)

    return list(seen.keys())


def build_pack(source_zip: Path | None, url: str, out_dir: Path) -> dict:
    raw_zip = fetch_zip_bytes(source_zip, url)
    out_dir.mkdir(parents=True, exist_ok=True)
    built_date = datetime.date.today().isoformat()

    with zipfile.ZipFile(io.BytesIO(raw_zip), "r") as zf:
        prefix = detect_zip_prefix(zf.namelist())
        license_text = read_zip_text(zf, prefix, "LICENSE")
        (out_dir / "LICENSE").write_text(license_text, encoding="utf-8", newline="\n")

        index_raw = read_zip_text(zf, prefix, "terms-index.json")
        index_data = json.loads(index_raw)
        raw_terms = index_data.get("terms") or []
        if not raw_terms:
            raise RuntimeError("terms-index.json contains 0 terms.")

        grouped: dict[str, list[dict]] = {lvl: [] for lvl in LEVEL_ORDER}
        for item in raw_terms:
            lvl = str(item.get("level") or "").lower().strip()
            if lvl not in grouped:
                grouped[lvl] = []
            grouped[lvl].append(item)

        ordered_terms: list[dict] = []
        for lvl in LEVEL_ORDER:
            lvl_items = sorted(
                grouped.get(lvl, []),
                key=lambda t: ((t.get("en") or {}).get("title") or t.get("slug") or "").lower(),
            )
            ordered_terms.extend(lvl_items)

        counts_by_level = {lvl: len(grouped.get(lvl, [])) for lvl in LEVEL_ORDER}
        gloss_terms: list[dict] = []

        for item in ordered_terms:
            slug = str(item["slug"]).strip()
            lvl = str(item["level"]).strip().lower()
            en_meta = item.get("en") or {}
            vi_meta = item.get("vi") or {}

            en_title = str(en_meta.get("title") or slug).strip()
            vi_title = str(vi_meta.get("title") or en_title).strip()
            en_summary = str(en_meta.get("summary") or "").strip()
            vi_summary = str(vi_meta.get("summary") or "").strip()

            gloss_terms.append(
                {
                    "slug": slug,
                    "level": lvl,
                    "enTitle": en_title,
                    "viTitle": vi_title,
                    "enSummary": en_summary,
                    "viSummary": vi_summary,
                    "aliases": build_aliases(slug, en_title),
                    "related": list(item.get("related") or []),
                }
            )

        gloss_payload = {
            "schemaVersion": 1,
            "packId": "ai-dictionary",
            "source": "https://github.com/dat-santa/ai-dictionary",
            "repoBlobBase": "https://github.com/dat-santa/ai-dictionary/blob/main/",
            "author": "Dat Santa (https://datsanta.com)",
            "license": "CC BY-NC-SA 4.0",
            "licenseUrl": "https://creativecommons.org/licenses/by-nc-sa/4.0/",
            "builtAt": built_date,
            "totalTerms": len(gloss_terms),
            "countsByLevel": counts_by_level,
            "terms": gloss_terms,
        }
        gloss_path = out_dir / "ai-dict-gloss.json"
        gloss_path.write_text(
            json.dumps(gloss_payload, ensure_ascii=False, separators=(",", ":")),
            encoding="utf-8",
            newline="\n",
        )

    return {
        "out_dir": str(out_dir),
        "total_terms": len(gloss_terms),
        "counts_by_level": counts_by_level,
        "gloss_bytes": gloss_path.stat().st_size,
        "license_bytes": (out_dir / "LICENSE").stat().st_size,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Build LinguaPath AI Dictionary gloss pack.")
    parser.add_argument("--zip", type=Path, default=None, help="Optional local upstream zip path.")
    parser.add_argument("--url", default=DEFAULT_ZIP_URL, help="Upstream GitHub archive zip URL.")
    parser.add_argument("--out", type=Path, default=DEFAULT_OUT_DIR, help="Output directory.")
    args = parser.parse_args()
    stats = build_pack(args.zip, args.url, args.out)
    print(json.dumps(stats, ensure_ascii=False, indent=2))


if __name__ == "__main__":
    main()

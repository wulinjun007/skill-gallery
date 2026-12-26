#!/usr/bin/env python3
"""Generate the 14 category posters used by the SkillAtlas catalog browser.

Reuses the procedural art helpers from generate_covers.py so the catalog keeps
the same visual family as the curated posters while reading as a separate set.

Output: public/covers/categories/<key>.svg + manifest.json
"""
from __future__ import annotations

import json
import random
from pathlib import Path

from generate_covers import PAL, ROOT, abstract_art, wrap_svg

OUT = ROOT / "public" / "covers" / "categories"
OUT.mkdir(parents=True, exist_ok=True)

CATEGORIES = [
    # key, English label, count, palette, abstract variant
    ("design", "Design & Creative", 2310, "cobalt", 0),
    ("web", "Web & Frontend", 529, "ice", 1),
    ("code", "Code & Dev Tools", 2510, "emerald", 2),
    ("ai", "AI & Agents", 2031, "violet", 3),
    ("automation", "Automation & Productivity", 2849, "indigo", 0),
    ("content", "Content & Marketing", 996, "coral", 1),
    ("docs", "Docs & Office", 823, "amber", 2),
    ("data", "Data & Analytics", 876, "teal", 3),
    ("research", "Research & Learning", 1061, "violet", 4),
    ("security", "Security & Testing", 1032, "ice", 4),
    ("devops", "DevOps & Cloud", 993, "cobalt", 5),
    ("mobile", "Mobile & Desktop", 337, "magenta", 2),
    ("business", "Business & Finance", 724, "sunset", 0),
    ("life", "Lifestyle & Fun", 664, "teal", 1),
]


def main() -> None:
    manifest = []
    for idx, (key, label, count, pal_name, variant) in enumerate(CATEGORIES, start=1):
        p = PAL[pal_name]
        rng = random.Random(9000 + idx * 37)
        art = abstract_art(p, rng, variant)
        svg = wrap_svg(
            p,
            idx,
            art,
            "ATLAS CATALOG",
            f"{count:,} SKILLS",
            label,
            "PUBLIC CATALOG · 24 SOURCES",
        )
        (OUT / f"{key}.svg").write_text(svg, encoding="utf-8")
        manifest.append({"key": key, "label": label, "count": count, "file": f"{key}.svg"})

    (OUT / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"generated {len(manifest)} category posters -> {OUT}")


if __name__ == "__main__":
    main()

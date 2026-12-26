#!/usr/bin/env python3
"""Generate original SVG cover art for Skill Gallery.

Every cover is drawn procedurally from primitives — no external images are used.
Outputs:
  public/covers/<slug>.svg        (vector posters, served directly)
  public/covers-manifest.json     (slug -> title, kicker, kind, order)
Render to WebP with `npm run covers:render`.
"""
import html
import json
import math
import random
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "covers"
OUT.mkdir(parents=True, exist_ok=True)
W, H = 1200, 800

SANS = "Helvetica Neue, Helvetica, Arial, sans-serif"
MONO = "SF Mono, Menlo, Consolas, monospace"

PAL = {
    "cobalt": dict(bg1="#04070f", bg2="#0a1430", bg3="#0d1a3d", a="#6c8bff", b="#38bdf8", c="#f3f5fa", warm="#ffb56b", dim="#8ea2c9", green="#34d399", red="#fb7185"),
    "violet": dict(bg1="#080611", bg2="#16102b", bg3="#24143f", a="#a78bfa", b="#f472b6", c="#f5f3ff", warm="#fcd34d", dim="#b3a6d6", green="#34d399", red="#fb7185"),
    "emerald": dict(bg1="#03100e", bg2="#071f22", bg3="#0c2b2e", a="#34d399", b="#22d3ee", c="#ecfeff", warm="#fde68a", dim="#8fc7bc", green="#86efac", red="#fb7185"),
    "amber": dict(bg1="#110906", bg2="#22130c", bg3="#321b12", a="#f59e0b", b="#fb7185", c="#fff7ed", warm="#fde68a", dim="#d9b28f", green="#34d399", red="#f87171"),
    "indigo": dict(bg1="#050a18", bg2="#0f1a38", bg3="#182654", a="#818cf8", b="#60a5fa", c="#eef2ff", warm="#fbcfe8", dim="#9aa9cf", green="#34d399", red="#fb7185"),
    "coral": dict(bg1="#130a0a", bg2="#251316", bg3="#341a1d", a="#ff9a7a", b="#f472b6", c="#fff1ec", warm="#fcd34d", dim="#d6aaa0", green="#34d399", red="#fb7185"),
    "teal": dict(bg1="#04111d", bg2="#081e2d", bg3="#0c2a3d", a="#2dd4bf", b="#a3e635", c="#ecfeff", warm="#fde68a", dim="#92bcc5", green="#a3e635", red="#fb7185"),
    "magenta": dict(bg1="#0e0614", bg2="#1e0e31", bg3="#2f174a", a="#e879f9", b="#8b5cf6", c="#faf5ff", warm="#38bdf8", dim="#c0a6d6", green="#34d399", red="#fb7185"),
    "ice": dict(bg1="#050b12", bg2="#0a1826", bg3="#10263b", a="#7dd3fc", b="#e0f2fe", c="#f8fafc", warm="#fda4af", dim="#9fb9ce", green="#34d399", red="#fb7185"),
    "sunset": dict(bg1="#120810", bg2="#251226", bg3="#361b35", a="#fb923c", b="#f472b6", c="#fff7ed", warm="#fde68a", dim="#d3a9bd", green="#34d399", red="#fb7185"),
}


def esc(s):
    return html.escape(str(s))


def T(x, y, s, size=16, fill="#ffffff", weight=500, anchor="start", mono=False, ls=0, op=1.0, extra=""):
    font = MONO if mono else SANS
    return (f'<text x="{x}" y="{y}" fill="{fill}" font-family="{font}" font-size="{size}" font-weight="{weight}" '
            f'text-anchor="{anchor}" letter-spacing="{ls}" opacity="{op}" {extra}>{esc(s)}</text>')


def rr(x, y, w, h, r=18, fill="#ffffff", fop=0.08, stroke="#ffffff", sop=0.22, sw=1.2, extra=""):
    return (f'<rect x="{x:.1f}" y="{y:.1f}" width="{w:.1f}" height="{h:.1f}" rx="{r}" fill="{fill}" fill-opacity="{fop}" '
            f'stroke="{stroke}" stroke-opacity="{sop}" stroke-width="{sw}" {extra}/>')


def glass(x, y, w, h, r=20, fop=0.08, sop=0.24, sw=1.2, extra=""):
    return rr(x, y, w, h, r, "#ffffff", fop, "#ffffff", sop, sw, extra)


def circle(cx, cy, r, fill="none", stroke="#ffffff", sop=0.4, sw=1.5, fop=1.0, extra=""):
    return f'<circle cx="{cx:.1f}" cy="{cy:.1f}" r="{r:.1f}" fill="{fill}" fill-opacity="{fop}" stroke="{stroke}" stroke-opacity="{sop}" stroke-width="{sw}" {extra}/>'


def path(d, stroke="#ffffff", sop=0.5, sw=2, fill="none", fop=1, extra=""):
    return f'<path d="{d}" fill="{fill}" fill-opacity="{fop}" stroke="{stroke}" stroke-opacity="{sop}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round" {extra}/>'


def ln(x1, y1, x2, y2, stroke="#ffffff", sop=0.4, sw=1.5, extra=""):
    return f'<line x1="{x1:.1f}" y1="{y1:.1f}" x2="{x2:.1f}" y2="{y2:.1f}" stroke="{stroke}" stroke-opacity="{sop}" stroke-width="{sw}" stroke-linecap="round" {extra}/>'


def node(cx, cy, r=6, color="#6c8bff", core="#ffffff", halo=26):
    return (f'<circle cx="{cx}" cy="{cy}" r="{halo}" fill="{color}" opacity=".22" filter="url(#soft)"/>'
            f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{core}" stroke="{color}" stroke-width="2.5"/>')


def sparkle(cx, cy, r=10, color="#ffffff", op=0.9):
    d = f"M{cx} {cy-r} Q{cx+r*0.18} {cy-r*0.18} {cx+r} {cy} Q{cx+r*0.18} {cy+r*0.18} {cx} {cy+r} Q{cx-r*0.18} {cy+r*0.18} {cx-r} {cy} Q{cx-r*0.18} {cy-r*0.18} {cx} {cy-r} Z"
    return f'<path d="{d}" fill="{color}" opacity="{op}"/>'


def check(cx, cy, r=14, color="#34d399", bg="#06131a"):
    return (f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{color}" fill-opacity=".18" stroke="{color}" stroke-width="2"/>'
            f'<path d="M{cx-r*0.42} {cy+r*0.02} l{r*0.3} {r*0.32} l{r*0.56} -{r*0.66}" fill="none" stroke="{color}" stroke-width="{max(2, r*0.18)}" stroke-linecap="round" stroke-linejoin="round"/>')


def cross(cx, cy, r=14, color="#fb7185"):
    return (f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{color}" fill-opacity=".18" stroke="{color}" stroke-width="2"/>'
            f'<path d="M{cx-r*0.38} {cy-r*0.38} l{r*0.76} {r*0.76} M{cx+r*0.38} {cy-r*0.38} l-{r*0.76} {r*0.76}" stroke="{color}" stroke-width="{max(2, r*0.18)}" stroke-linecap="round"/>')


def defs(p, seed=0):
    return f'''<defs>
  <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="{p['bg1']}"/><stop offset=".58" stop-color="{p['bg2']}"/><stop offset="1" stop-color="{p['bg3']}"/>
  </linearGradient>
  <radialGradient id="glowA" cx="50%" cy="50%" r="50%">
    <stop offset="0" stop-color="{p['a']}" stop-opacity=".55"/><stop offset=".55" stop-color="{p['a']}" stop-opacity=".16"/><stop offset="1" stop-color="{p['a']}" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="glowB" cx="50%" cy="50%" r="50%">
    <stop offset="0" stop-color="{p['b']}" stop-opacity=".42"/><stop offset="1" stop-color="{p['b']}" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="glowWarm" cx="50%" cy="50%" r="50%">
    <stop offset="0" stop-color="{p['warm']}" stop-opacity=".42"/><stop offset="1" stop-color="{p['warm']}" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="acc" x1="0" y1="0" x2="1" y2="1">
    <stop offset="0" stop-color="{p['a']}"/><stop offset="1" stop-color="{p['b']}"/>
  </linearGradient>
  <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="{p['a']}" stop-opacity="0"/><stop offset=".5" stop-color="{p['a']}" stop-opacity=".7"/><stop offset="1" stop-color="{p['b']}" stop-opacity="0"/>
  </linearGradient>
  <linearGradient id="fadeV" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#ffffff" stop-opacity=".22"/><stop offset="1" stop-color="#ffffff" stop-opacity=".02"/>
  </linearGradient>
  <filter id="soft" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="12"/></filter>
  <filter id="soft2" x="-80%" y="-80%" width="260%" height="260%"><feGaussianBlur stdDeviation="26"/></filter>
  <filter id="grain">
    <feTurbulence type="fractalNoise" baseFrequency=".86" numOctaves="2" stitchTiles="stitch" seed="{seed%7+1}"/>
    <feColorMatrix type="saturate" values="0"/>
  </filter>
  <pattern id="dots" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2.2" cy="2.2" r="1.35" fill="#ffffff"/></pattern>
  <pattern id="grid" width="80" height="80" patternUnits="userSpaceOnUse"><path d="M80 0H0V80" fill="none" stroke="#ffffff" stroke-opacity=".055" stroke-width="1"/></pattern>
</defs>'''


def backdrop(p, seed=0, glow_strong=True):
    rng = random.Random(seed * 977 + 13)
    s = [f'<rect width="{W}" height="{H}" fill="url(#bg)"/>']
    s.append(f'<circle cx="{900 + rng.randint(-60, 60)}" cy="{140 + rng.randint(-40, 40)}" r="{430 + rng.randint(-40, 70)}" fill="url(#glowA)" opacity="{0.8 if glow_strong else 0.55}"/>')
    s.append(f'<circle cx="{170 + rng.randint(-50, 50)}" cy="{660 + rng.randint(-40, 40)}" r="{440 + rng.randint(-30, 60)}" fill="url(#glowB)" opacity=".72"/>')
    s.append(f'<circle cx="{610 + rng.randint(-80, 80)}" cy="{360 + rng.randint(-40, 40)}" r="{300 + rng.randint(-30, 60)}" fill="url(#glowWarm)" opacity=".34"/>')
    # stars
    stars = []
    for _ in range(74):
        x = rng.uniform(0, W); y = rng.uniform(0, 600)
        r = rng.choice([0.7, 0.9, 1.1, 1.4, 1.8, 2.2])
        col = rng.choice(["#ffffff", "#ffffff", p["b"], p["a"]])
        op = rng.uniform(0.18, 0.85)
        stars.append(circle(x, y, r, col, "none", 0, 0, op))
    s.append('<g>' + "".join(stars) + '</g>')
    s.append(f'<rect width="{W}" height="{H}" fill="url(#grid)" opacity=".85"/>')
    # horizon arc
    s.append(path(f"M-40 620 Q600 520 1240 620", p["a"], 0.22, 1.2))
    return "".join(s)


# ===========================================================================
# Core methodology motifs
# ===========================================================================
def m_in_your_own_words(p, rng):
    s = []
    # echo rings
    for r in (120, 190, 260):
        s.append(circle(600, 330, r, "none", p["a"], 0.16 + (260 - r) * 0.0008, 1.3, extra='stroke-dasharray="3 9"'))
    # left bubble (vague)
    s.append('<g transform="rotate(-5 300 290)">')
    s.append(glass(140, 180, 320, 210, 38, 0.06, 0.2))
    s.append(path("M200 386 L180 432 L250 392 Z", "#ffffff", 0.2, 1.2, "#ffffff", 0.06))
    for i, w in enumerate([210, 150, 236, 112, 190]):
        yy = 224 + i * 30
        s.append(ln(172, yy, 172 + w, yy + rng.randint(-4, 4), "#ffffff", 0.38, 7))
    s.append(path("M166 214 L452 356", p["red"], 0.55, 2.2, extra='stroke-dasharray="7 8"'))
    s.append(T(160, 166, "WHAT YOU SAID", 13, p["dim"], 600, mono=True, ls=2.2))
    s.append('</g>')
    # right bubble (clear)
    s.append('<g transform="rotate(4 880 300)">')
    s.append(circle(900, 300, 175, p["a"], "none", 0, 0, 0.16, extra='filter="url(#soft2)"'))
    s.append(glass(700, 178, 372, 236, 40, 0.11, 0.5, 1.5))
    s.append(path("M1010 402 L1042 448 L960 408 Z", "#ffffff", 0.45, 1.3, "#ffffff", 0.1))
    for i, (w, col) in enumerate([(280, p["c"]), (232, p["a"]), (264, "#ffffff"), (180, p["b"])]):
        yy = 222 + i * 34
        s.append(ln(732, yy, 732 + w, yy, col, 0.85 - i * 0.1, 9))
    s.append(check(1024, 388, 16, p["green"]))
    s.append(T(716, 166, "WHAT I HEARD", 13, p["a"], 700, mono=True, ls=2.2))
    s.append('</g>')
    # connector
    s.append(path("M486 300 C 552 210, 632 210, 690 286", p["b"], 0.8, 2.2, extra='stroke-dasharray="2 8"'))
    s.append(path("M668 268 L692 288 L662 294", p["b"], 0.9, 2.4))
    s.append(glass(524, 462, 152, 34, 17, 0.08, 0.25))
    s.append(T(600, 484, "RESTATE FIRST", 12, p["c"], 700, "middle", mono=True, ls=1.8, op=0.86))
    s.append(sparkle(600, 170, 11, p["warm"]))
    s.append(sparkle(1120, 250, 7, p["c"], 0.7))
    return "".join(s)


def m_grilling(p, rng):
    s = []
    # tree canvas grid
    s.append(rr(90, 110, 1020, 450, 26, "#ffffff", 0.025, "#ffffff", 0.14))
    # edges
    levels = [
        [(170, 335)],
        [(385, 200), (385, 335), (385, 470)],
        [(610, 150), (610, 255), (610, 360), (610, 465)],
        [(825, 125), (825, 215), (825, 300), (825, 385), (825, 470)],
    ]
    edges = []
    for i in range(len(levels) - 1):
        for a in levels[i]:
            for b in levels[i + 1]:
                if abs(a[1] - b[1]) <= 90 or i == 0 or (a[1] == 335):
                    mx = (a[0] + b[0]) / 2
                    edges.append((a, b, f"M{a[0]} {a[1]} C {mx} {a[1]}, {mx} {b[1]}, {b[0]} {b[1]}"))
    for a, b, d in edges:
        s.append(path(d, p["a"], 0.3, 1.8))
    # highlighted branch
    hi = [(170, 335), (385, 200), (610, 255), (825, 215), (990, 215)]
    d = f"M{hi[0][0]} {hi[0][1]} C 270 335, 290 200, {hi[1][0]} {hi[1][1]} C 500 200, 500 255, {hi[2][0]} {hi[2][1]} C 720 255, 720 215, {hi[3][0]} {hi[3][1]} L {hi[4][0]} {hi[4][1]}"
    s.append(path(d, p["b"], 0.45, 10, extra='filter="url(#soft)"'))
    s.append(path(d, p["b"], 0.95, 2.8))
    # nodes + Q labels
    qmap = {(385, 200): "Q1", (610, 255): "Q8", (825, 215): "Q14", (825, 300): "Q22"}
    for li, row in enumerate(levels):
        for (x, y) in row:
            is_hi = (x, y) in hi
            if is_hi:
                s.append(node(x, y, 8 if li else 11, p["b"], "#ffffff", 26))
            else:
                s.append(circle(x, y, 6.5, "#ffffff", p["a"], 0.55, 1.6, 0.1))
    for (x, y), q in qmap.items():
        s.append(glass(x - 24, y - 56, 48, 28, 14, 0.1, 0.3))
        s.append(T(x, y - 37, q, 12, p["c"], 700, "middle", mono=True))
    s.append(node(990, 215, 12, p["green"], "#ffffff", 34))
    s.append(T(1015, 200, "SHARED", 11, p["green"], 700, mono=True, ls=1.6))
    s.append(T(1015, 216, "UNDERSTANDING", 11, p["green"], 700, mono=True, ls=1.6))
    # side annotations
    s.append(T(118, 152, "ROUND 1 · THE FRONTIER", 12, p["dim"], 600, mono=True, ls=2))
    s.append(glass(456, 520, 288, 28, 14, 0.07, 0.2))
    s.append(T(600, 539, "EVERY QUESTION CARRIES A RECOMMENDATION", 10.5, p["dim"], 600, "middle", mono=True, ls=1.2))
    s.append(sparkle(930, 380, 8, p["warm"], 0.75))
    return "".join(s)


def m_reframe(p, rng):
    s = []
    # incoming beam
    for i, dy in enumerate([-28, 0, 28]):
        s.append(path(f"M40 {330 + dy} C 200 {330 + dy * 1.4}, 300 {330 + dy * 0.5}, 436 330", p["c"], 0.35 - i * 0.05, 2))
    s.append(T(64, 270, "VAGUE ASK", 13, p["dim"], 600, mono=True, ls=2.4))
    # prism
    s.append(f'<polygon points="600,128 776,330 600,532 424,330" fill="{p["a"]}" fill-opacity=".14" stroke="{p["a"]}" stroke-width="2.2"/>')
    s.append(f'<polygon points="600,178 716,330 600,482 484,330" fill="#ffffff" fill-opacity=".06" stroke="#ffffff" stroke-opacity=".32" stroke-width="1.2"/>')
    s.append(path("M600 128 V532", "#ffffff", 0.2, 1.2, extra='stroke-dasharray="4 8"'))
    s.append(sparkle(600, 330, 16, p["c"], 0.95))
    # outgoing rays
    rays = [(1140, 180, p["a"]), (1160, 292, p["b"]), (1150, 398, p["warm"]), (1120, 500, p["green"])]
    for x2, y2, col in rays:
        s.append(path(f"M776 330 L{x2} {y2}", col, 0.35, 9, extra='filter="url(#soft)"'))
        s.append(path(f"M776 330 L{x2} {y2}", col, 0.92, 3))
    s.append(T(970, 152, "EXACT WORDS", 13, p["c"], 600, mono=True, ls=2.4, op=0.85))
    # lexicon chips
    chips = [
        (388, 140, "COYOTE TIME", p["b"]), (812, 118, "HIT STOP", p["warm"]), (922, 170, "BUFFER", p["a"]),
        (368, 520, "DEDUPE", p["a"]), (740, 548, "AUDIO FOCUS", p["b"]), (830, 478, "IDEMPOTENT", p["warm"]),
        (296, 236, "SEAM", p["dim"]), (908, 560, "EDGE CASE", p["dim"]),
    ]
    for x, y, label, col in chips:
        w = 22 + len(label) * 8.4
        s.append('<g transform="rotate(%d %d %d)">' % (rng.randint(-6, 6), x, y))
        s.append(rr(x - w / 2, y - 17, w, 34, 17, "#ffffff", 0.07, col, 0.65, 1.3))
        s.append(T(x, y + 4.5, label, 11.5, p["c"], 700, "middle", mono=True, ls=1.1))
        s.append('</g>')
    return "".join(s)


def m_sharpen(p, rng):
    s = []
    # fuzzy "bigger" beam left
    for i, dy in enumerate([-54, -36, -18, 0, 18, 36, 54]):
        s.append(path(f"M50 {330 + dy} C 180 {330 + dy * 0.9}, 290 {330 + dy * 0.3}, 424 330", p["c"], 0.14, 12, extra='filter="url(#soft)"'))
    s.append(T(62, 214, "BIGGER", 13, p["dim"], 600, mono=True, ls=2.4))
    s.append(T(62, 470, "MORE WORDS", 11, p["dim"], 600, mono=True, ls=1.8, op=0.7))
    # blade
    s.append(f'<polygon points="424,330 650,150 724,330 650,510" fill="{p["a"]}" fill-opacity=".16" stroke="{p["a"]}" stroke-width="2.2"/>')
    s.append(f'<polygon points="424,330 650,150 618,330" fill="#ffffff" fill-opacity=".14"/>')
    s.append(ln(618, 330, 724, 330, "#ffffff", 0.45, 1.5))
    s.append(sparkle(424, 330, 20, p["c"], 0.95))
    s.append(sparkle(650, 150, 10, p["warm"], 0.9))
    s.append(T(520, 548, "DEEPER", 15, p["a"], 800, mono=True, ls=3.2))
    # four plates
    plates = [("01", "MISSING STEPS", p["a"]), ("02", "RAW MATERIAL", p["b"]), ("03", "TOOLS & METHODS", p["warm"]), ("04", "OBJECTIVE PROOF", p["green"])]
    for i, (no, label, col) in enumerate(plates):
        y = 140 + i * 86
        s.append(path(f"M724 330 C 800 {330 - i * 30}, 800 {y + 32}, 872 {y + 32}", col, 0.55, 1.7, extra='stroke-dasharray="2 6"'))
        s.append(glass(872, y, 268, 64, 16, 0.08, 0.24, 1.2))
        s.append(circle(902, y + 32, 15, col, "none", 0, 0, 0.2))
        s.append(T(902, y + 36.5, no, 11, col, 800, "middle", mono=True))
        s.append(T(928, y + 36.5, label, 12.5, p["c"], 700, mono=True, ls=1.1, op=0.92))
    return "".join(s)


def m_to_spec(p, rng):
    s = []
    # ghost pages
    s.append('<g transform="rotate(5 600 330)">' + glass(392, 132, 440, 430, 20, 0.035, 0.15) + '</g>')
    s.append('<g transform="rotate(-3 600 330)">')
    s.append(glass(372, 112, 464, 448, 22, 0.1, 0.42, 1.5))
    s.append(ln(372, 168, 836, 168, "#ffffff", 0.22, 1.2))
    s.append(circle(398, 142, 5, p["red"], "none", 0, 0, 0.8))
    s.append(circle(416, 142, 5, p["warm"], "none", 0, 0, 0.8))
    s.append(circle(434, 142, 5, p["green"], "none", 0, 0, 0.8))
    s.append(T(456, 147, "SPEC.MD", 12.5, p["c"], 700, mono=True, ls=1.8, op=0.85))
    s.append(T(398, 208, "PROBLEM STATEMENT", 11, p["a"], 700, mono=True, ls=1.6))
    s.append(ln(398, 224, 770, 224, "#ffffff", 0.65, 9))
    s.append(ln(398, 244, 700, 244, "#ffffff", 0.3, 7))
    s.append(ln(398, 262, 736, 262, "#ffffff", 0.22, 7))
    # two story boxes
    for i, (label, col) in enumerate([("USER STORIES", p["b"]), ("EDGE CASES", p["warm"])]):
        x = 398 + i * 214
        s.append(rr(x, 292, 198, 116, 12, "#ffffff", 0.05, col, 0.35, 1.1))
        s.append(T(x + 14, 316, label, 10, col, 700, mono=True, ls=1.4))
        for j in range(3):
            s.append(ln(x + 14, 338 + j * 20, x + 160 - j * 26, 338 + j * 20, "#ffffff", 0.36, 5))
    # acceptance criteria
    s.append(T(398, 444, "ACCEPTANCE CRITERIA", 11, p["green"], 700, mono=True, ls=1.6))
    for i in range(3):
        y = 466 + i * 26
        s.append(check(408, y, 8, p["green"]))
        s.append(ln(426, y, 720 - i * 44, y, "#ffffff", 0.4, 6))
    s.append('</g>')
    # dimension marks
    s.append(path("M322 108 V560 M312 112 L332 112 M312 556 L332 556", p["dim"], 0.55, 1.4))
    s.append(T(306, 332, "ONE SOURCE OF TRUTH", 11, p["dim"], 600, "middle", mono=True, ls=1.6, extra='transform="rotate(-90 306 332)"'))
    # callouts
    for label, x, y, col in [("SYNTHESIZE", 900, 190, p["a"]), ("NO INTERVIEW", 900, 320, p["b"]), ("PUBLISH", 900, 450, p["green"])]:
        s.append(circle(x - 22, y - 4, 4, col, "none", 0, 0, 0.9))
        s.append(T(x - 8, y, label, 11.5, p["c"], 600, mono=True, ls=1.6, op=0.8))
    s.append(sparkle(902, 540, 10, p["warm"], 0.8))
    return "".join(s)


def m_to_tickets(p, rng):
    s = []
    xs = [128, 310, 492, 674, 856]
    tops = [250, 178, 218, 158, 236]
    labels = ["01", "02", "03", "04", "05"]
    names = ["AUTH LOOP", "LANG DETECT", "READ ALOUD", "OFFLINE RULES", "RESUME STATE"]
    cols = [p["a"], p["b"], p["warm"], p["green"], p["a"]]
    # tracer beam
    s.append(f'<rect x="486" y="118" width="12" height="430" fill="{p["b"]}" opacity=".22" filter="url(#soft)"/>')
    s.append(path("M110 520 H1090", "#ffffff", 0.15, 1, extra='stroke-dasharray="3 8"'))
    for i, x in enumerate(xs):
        y = tops[i]
        s.append(glass(x, y, 138, 286, 18, 0.06 + (0.05 if i == 2 else 0), 0.36 if i == 2 else 0.22, 1.5 if i == 2 else 1.1))
        s.append(rr(x + 14, y + 14, 36, 24, 8, cols[i], 0.22, cols[i], 0.75, 1))
        s.append(T(x + 32, y + 31, labels[i], 11, cols[i], 800, "middle", mono=True))
        s.append(T(x + 16, y + 72, names[i], 11, p["c"], 700, mono=True, ls=1.1, op=0.9))
        s.append(ln(x + 14, y + 88, x + 104, y + 88, "#ffffff", 0.2, 1))
        for j in range(4):
            s.append(ln(x + 14, y + 110 + j * 20, x + 118 - (j % 2) * 30, y + 110 + j * 20, "#ffffff", 0.3 - j * 0.03, 5))
        s.append(ln(x + 14, y + 210, x + 122, y + 210, "#ffffff", 0.16, 1))
        for j in range(3):
            s.append(circle(x + 22 + j * 22, y + 238, 7, "#ffffff", cols[j % len(cols)], 0.55, 1.4, 0.05))
        s.append(circle(x + 100, y + 262, 12, cols[i], "none", 0, 0, 0.16))
        s.append(check(x + 100, y + 262, 8, cols[i]))
    # dependency edges
    deps = [(0, 1, 300, 470), (1, 2, 330, 520), (1, 3, 420, 470), (2, 4, 520, 430), (3, 4, 430, 560)]
    for a, b, y1, y2 in deps:
        x1 = xs[a] + 69; x2 = xs[b] + 69
        s.append(path(f"M{x1} {y1} C {x1} {y1 + 55}, {x2} {y2 - 55}, {x2} {y2}", p["c"], 0.36, 1.8, extra='stroke-dasharray="3 6"'))
    s.append(glass(398, 560, 404, 32, 16, 0.08, 0.24))
    s.append(T(600, 580.5, "VERTICAL SLICES · DECLARED BLOCKERS", 11, p["c"], 600, "middle", mono=True, ls=1.4, op=0.85))
    s.append(sparkle(1030, 190, 12, p["warm"], 0.8))
    s.append(sparkle(112, 330, 7, p["c"], 0.6))
    return "".join(s)


def m_create_verification(p, rng):
    s = []
    # outer target rings
    for r, op in ((250, 0.16), (320, 0.1), (390, 0.06)):
        s.append(circle(600, 330, r, "none", p["b"], op, 1.4, extra='stroke-dasharray="4 10"'))
    # browser frame
    s.append(glass(250, 146, 700, 392, 24, 0.09, 0.42, 1.6))
    s.append(ln(250, 196, 950, 196, "#ffffff", 0.2, 1.2))
    s.append(circle(280, 172, 5, p["red"], "none", 0, 0, 0.8))
    s.append(circle(298, 172, 5, p["warm"], "none", 0, 0, 0.8))
    s.append(circle(316, 172, 5, p["green"], "none", 0, 0, 0.8))
    s.append(rr(344, 158, 360, 28, 14, "#ffffff", 0.06, "#ffffff", 0.16))
    s.append(T(524, 177, "localhost:3000 / verify", 11, p["dim"], 500, "middle", mono=True))
    # inside app
    s.append(rr(282, 222, 142, 286, 14, "#ffffff", 0.045, "#ffffff", 0.12))
    for i in range(5):
        s.append(rr(298, 242 + i * 42, 110 - (i % 2) * 24, 14, 7, p["a"] if i == 1 else "#ffffff", 0.42 if i == 1 else 0.16))
    s.append(rr(450, 222, 468, 286, 14, "#ffffff", 0.035, "#ffffff", 0.1))
    s.append(ln(476, 260, 720, 260, "#ffffff", 0.55, 12))
    s.append(ln(476, 286, 620, 286, "#ffffff", 0.24, 8))
    s.append(rr(476, 322, 132, 92, 12, p["a"], 0.16, p["a"], 0.38))
    s.append(rr(628, 322, 132, 92, 12, p["b"], 0.12, p["b"], 0.32))
    s.append(rr(780, 322, 112, 92, 12, "#ffffff", 0.04, "#ffffff", 0.14))
    # click button + cursor
    bx, by = 738, 432
    s.append(rr(bx, by, 168, 48, 24, p["b"], 0.9, p["b"], 1, 1.2))
    s.append(T(bx + 84, by + 30, "RUN CHECK", 13, "#04101c", 800, "middle", mono=True, ls=1.4))
    for r, op in ((36, 0.5), (62, 0.22)):
        s.append(circle(bx + 84, by + 24, r, "none", p["b"], op, 1.6))
    s.append(path(f"M{bx+70} {by+16} l14 42 l9 -15 l17 -3 Z", "#ffffff", 0.95, 1.5, "#ffffff", 0.95))
    # evidence badges
    s.append(glass(858, 250, 178, 62, 16, 0.1, 0.3))
    s.append(check(884, 281, 13, p["green"]))
    s.append(T(906, 278, "EVIDENCE", 11.5, p["c"], 700, mono=True, ls=1.4))
    s.append(T(906, 296, "captured ✓", 11, p["dim"], 500, mono=True))
    # corner brackets
    for (cx, cy, sx, sy) in ((232, 128, 1, 1), (968, 128, -1, 1), (232, 556, 1, -1), (968, 556, -1, -1)):
        s.append(path(f"M{cx + 26*sx} {cy} H{cx} V{cy + 26*sy}", p["c"], 0.55, 2))
    # pipeline chips
    for i, label in enumerate(["LAUNCH", "DRIVE", "ASSERT", "EVIDENCE"]):
        x = 332 + i * 140
        s.append(glass(x, 572, 118, 34, 17, 0.07, 0.22))
        s.append(circle(x + 18, 589, 4, p["b"], "none", 0, 0, 0.9))
        s.append(T(x + 30, 593, label, 10.5, p["c"], 600, mono=True, ls=1.2, op=0.82))
    s.append(sparkle(1042, 190, 9, p["warm"], 0.8))
    return "".join(s)


def m_tdd(p, rng):
    s = []
    red, green = "#ff6b6b", "#34d399"
    # loop arcs
    s.append(path("M418 250 C 520 128, 680 128, 782 250", "#ffffff", 0.4, 2.2, extra='stroke-dasharray="3 8"'))
    s.append(path("M770 236 L788 256 L762 262", "#ffffff", 0.65, 2.4))
    s.append(path("M782 410 C 680 532, 520 532, 418 410", p["a"], 0.5, 2.2, extra='stroke-dasharray="3 8"'))
    s.append(path("M430 424 L412 404 L438 398", p["a"], 0.7, 2.4))
    s.append(T(600, 138, "RED  →  GREEN", 12.5, p["dim"], 600, "middle", mono=True, ls=2.4))
    s.append(T(600, 548, "REFACTOR", 12.5, p["a"], 600, "middle", mono=True, ls=2.4))
    # circles
    s.append(circle(330, 330, 132, red, "none", 0, 0, 0.12, extra='filter="url(#soft2)"'))
    s.append(circle(870, 330, 132, green, "none", 0, 0, 0.12, extra='filter="url(#soft2)"'))
    s.append(circle(330, 330, 112, red, red, 0.9, 2.2, 0.1))
    s.append(circle(870, 330, 112, green, green, 0.9, 2.2, 0.1))
    s.append(cross(330, 312, 22, red))
    s.append(T(330, 378, "FAIL", 20, p["c"], 800, "middle", mono=True, ls=3))
    s.append(check(870, 312, 22, green))
    s.append(T(870, 378, "PASS", 20, p["c"], 800, "middle", mono=True, ls=3))
    # center test card
    s.append(glass(486, 262, 228, 136, 20, 0.1, 0.36, 1.5))
    s.append(T(506, 292, "test / behavior", 11, p["dim"], 600, mono=True, ls=1.2))
    s.append(T(506, 322, "expect(bug)", 14, p["c"], 600, mono=True))
    s.append(T(506, 348, "  .toFail()", 14, red, 600, mono=True))
    s.append(T(506, 376, "  .then(pass)", 14, green, 600, mono=True))
    # small progress bars
    for i, (col, w) in enumerate([(red, 34), (p["warm"], 58), (green, 86)]):
        s.append(rr(486 + i * 82, 540 - 0, 70, 8, 4, col, 0.45 + i * 0.2))
    s.append(sparkle(600, 232, 10, p["warm"], 0.85))
    return "".join(s)


def m_handoff(p, rng):
    s = []
    # orbits
    for rx, ry, op in ((360, 200, 0.2), (440, 250, 0.12)):
        s.append(f'<ellipse cx="600" cy="330" rx="{rx}" ry="{ry}" fill="none" stroke="{p["a"]}" stroke-opacity="{op}" stroke-width="1.3" stroke-dasharray="3 9"/>')
    # big transfer arc
    s.append(path("M330 250 C 450 110, 750 110, 870 250", p["b"], 0.32, 9, extra='filter="url(#soft)"'))
    s.append(path("M330 250 C 450 110, 750 110, 870 250", p["b"], 0.92, 2.6, extra='stroke-dasharray="2 9"'))
    s.append(path("M852 236 L874 252 L848 262", p["b"], 0.95, 2.6))
    # left/right agent orbs
    s.append(node(240, 338, 54, p["a"], "#ffffff", 68))
    s.append(circle(240, 338, 54, p["a"], p["a"], 0.75, 1.6, 0.2))
    s.append(T(240, 334, "AGENT", 12, p["c"], 800, "middle", mono=True, ls=2.4))
    s.append(T(240, 352, "A", 12, p["c"], 800, "middle", mono=True, ls=2.4))
    s.append(node(960, 338, 54, p["green"], "#ffffff", 68))
    s.append(circle(960, 338, 54, p["green"], p["green"], 0.75, 1.6, 0.2))
    s.append(T(960, 334, "AGENT", 12, p["c"], 800, "middle", mono=True, ls=2.4))
    s.append(T(960, 352, "B", 12, p["c"], 800, "middle", mono=True, ls=2.4))
    # handoff doc card
    s.append('<g transform="rotate(6 600 338)">')
    s.append(glass(474, 208, 252, 260, 20, 0.11, 0.45, 1.5))
    s.append(T(498, 244, "HANDOFF.MD", 12, p["b"], 700, mono=True, ls=1.8))
    s.append(ln(498, 262, 702, 262, "#ffffff", 0.2, 1))
    s.append(ln(498, 286, 662, 286, "#ffffff", 0.65, 9))
    for i in range(4):
        s.append(ln(498, 314 + i * 24, 690 - (i % 2) * 36, 314 + i * 24, "#ffffff", 0.32, 6))
    s.append(rr(498, 416, 108, 26, 13, p["a"], 0.2, p["a"], 0.5))
    s.append(T(552, 433, "SUGGESTED", 9.5, p["c"], 700, "middle", mono=True, ls=1.2))
    s.append('</g>')
    # small nodes on transfer
    for x, y in ((470, 164), (600, 132), (730, 164)):
        s.append(node(x, y, 5, p["b"], "#ffffff", 18))
    s.append(glass(520, 520, 160, 30, 15, 0.07, 0.22))
    s.append(T(600, 539, "FRESH CONTEXT", 10.5, p["dim"], 600, "middle", mono=True, ls=1.4))
    return "".join(s)


def m_bro(p, rng):
    s = []
    # left dense bubble
    s.append(glass(110, 180, 430, 250, 44, 0.07, 0.24, 1.4))
    s.append(path("M196 426 L172 478 L252 434 Z", "#ffffff", 0.22, 1.2, "#ffffff", 0.06))
    s.append(T(146, 214, "BEFORE · JARGON", 11.5, p["dim"], 700, mono=True, ls=1.8))
    # chaotic symbols inside
    glyphs = ["{ }", "=>", "TTS", "DOM", "ML", "en→zh", "()", "//", "x-id", "async", "0x2F", "Δ", "[]", "SSE", "ctx"]
    for i in range(28):
        gx = 144 + (i % 5) * 74 + rng.randint(-6, 6)
        gy = 252 + (i // 5) * 31 + rng.randint(-4, 4)
        s.append(T(gx, gy, glyphs[(i * 3) % len(glyphs)], 10.5, p["c"] if i % 4 else p["warm"], 500, mono=True, op=0.34 + (i % 3) * 0.1))
    s.append(path("M118 214 L536 400", p["red"], 0.38, 2, extra='stroke-dasharray="5 7"'))
    # beam
    s.append(path("M552 306 H668", p["warm"], 0.3, 12, extra='filter="url(#soft)"'))
    s.append(path("M552 306 H668", p["warm"], 0.95, 2.6, extra='stroke-dasharray="2 8"'))
    s.append(path("M654 294 L672 306 L654 318", p["warm"], 0.95, 2.6))
    s.append(sparkle(610, 306, 14, p["warm"], 0.95))
    # right simple bubble
    s.append(glass(676, 224, 418, 188, 44, 0.1, 0.48, 1.6))
    s.append(path("M1004 412 L1034 462 L956 418 Z", "#ffffff", 0.42, 1.3, "#ffffff", 0.09))
    s.append(T(710, 256, "AFTER · PLAIN WORDS", 11.5, p["warm"], 700, mono=True, ls=1.8))
    s.append(ln(712, 296, 1010, 296, p["c"], 0.86, 11))
    s.append(ln(712, 328, 936, 328, p["c"], 0.6, 11))
    s.append(ln(712, 360, 852, 360, p["c"], 0.36, 11))
    s.append(check(1030, 370, 15, p["green"]))
    s.append(glass(444, 500, 312, 32, 16, 0.07, 0.22))
    s.append(T(600, 520.5, "SAME FACTS · ZERO JARGON", 10.5, p["dim"], 600, "middle", mono=True, ls=1.4))
    return "".join(s)


def m_correct(p, rng):
    s = []
    layers = [
        ("01", "ARCHITECTURE", 900, p["a"], 0.9),
        ("02", "TYPE SYSTEM", 750, p["b"], 0.78),
        ("03", "AUTOMATED CHECKS", 610, p["warm"], 0.64),
        ("04", "AUTOMATED TESTS", 486, "#c084fc", 0.5),
        ("05", "DOCS & RULES", 372, p["dim"], 0.32),
    ]
    y = 132
    for i, (no, label, w, col, op) in enumerate(layers):
        x = 600 - w / 2
        if i == 0:
            s.append(rr(x, y, w, 58, 16, col, 0.2, col, 0.9, 2, extra='filter="url(#soft)"'))
        s.append(rr(x, y, w, 58, 16, "#ffffff", 0.05 + (0.06 if i == 0 else 0), col, 0.45 + op * 0.5, 1.5))
        s.append(rr(x + 14, y + 14, 34, 30, 9, col, 0.26, col, 0.8, 1))
        s.append(T(x + 31, y + 35, no, 11.5, col, 800, "middle", mono=True))
        s.append(T(x + 60, y + 36, label, 15 if i == 0 else 13.5, p["c"], 700, mono=True, ls=1.8 if i == 0 else 1.4, op=0.62 + op * 0.38))
        if i < 4:
            w2 = layers[i + 1][2]
            s.append(path(f"M{x} {y + 60} L{600 - w2 / 2} {y + 72 + 0.1} M{x + w} {y + 60} L{600 + w2 / 2} {y + 72}", "#ffffff", 0.18, 1.2))
        y += 72
    # leverage arrow right
    s.append(path("M1042 496 V150", p["warm"], 0.8, 2.2))
    s.append(path("M1028 170 L1042 144 L1056 170", p["warm"], 0.9, 2.4))
    s.append(T(1078, 326, "HIGHEST LEVERAGE", 10.5, p["warm"], 700, "middle", mono=True, ls=1.8, extra='transform="rotate(-90 1078 326)"'))
    s.append(T(150, 106, "FIVE LAYERS · TOP HEAVY", 11, p["dim"], 600, mono=True, ls=1.8))
    s.append(T(122, 516, "DON'T ASK NICELY. MAKE IT IMPOSSIBLE.", 10.5, p["dim"], 600, mono=True, ls=1.2, op=0.8))
    s.append(sparkle(980, 502, 9, p["warm"], 0.85))
    return "".join(s)


def m_no_prose(p, rng):
    s = []
    # prose block
    s.append(T(118, 146, "AGENTS.MD · 1,147 LINES", 11.5, p["dim"], 700, mono=True, ls=1.8))
    s.append(glass(110, 166, 350, 318, 20, 0.055, 0.2, 1.3))
    widths = [280, 250, 300, 210, 270, 234, 296, 180, 262, 244, 286, 200]
    for i, w in enumerate(widths):
        yy = 198 + i * 23
        op = 0.34 if i % 3 else 0.22
        s.append(ln(136, yy, 136 + w, yy, "#ffffff", op, 6))
    s.append(path("M118 182 L462 474", p["green"], 0.55, 2, extra='stroke-dasharray="5 7"'))
    # eraser beam / translation zone
    s.append(path("M500 330 H646", p["green"], 0.3, 12, extra='filter="url(#soft)"'))
    s.append(path("M500 330 H646", p["green"], 0.9, 2.4, extra='stroke-dasharray="2 8"'))
    s.append(path("M632 318 L650 330 L632 342", p["green"], 0.95, 2.4))
    # enforce tiles
    tiles = [("< type >", "TYPES", p["a"]), ("lint / ci", "CHECKS", p["b"]), ("test()", "TESTS", p["warm"]), ("assert", "PROOF", p["green"])]
    for i, (code, label, col) in enumerate(tiles):
        y = 150 + i * 86
        s.append(path(f"M650 330 C 720 {330 - i * 16}, 730 {y + 30}, 790 {y + 30}", col, 0.55, 1.6, extra='stroke-dasharray="2 6"'))
        s.append(glass(790, y, 270, 62, 16, 0.075, 0.26, 1.3))
        s.append(rr(804, y + 12, 112, 38, 11, col, 0.16, col, 0.55, 1.2))
        s.append(T(860, y + 37, code, 13, p["c"], 600, "middle", mono=True))
        s.append(T(932, y + 36, label, 11, col, 700, mono=True, ls=1.6))
    # gate at bottom
    s.append(glass(344, 520, 512, 34, 17, 0.07, 0.24))
    s.append(T(600, 541, "KEEP ONLY WHAT PROVES ITS VALUE", 10.5, p["dim"], 600, "middle", mono=True, ls=1.4))
    s.append(sparkle(1078, 178, 10, p["warm"], 0.85))
    return "".join(s)


def m_retro(p, rng):
    s = []
    cx, cy, R = 470, 336, 176
    # loop arcs
    s.append(circle(cx, cy, R, "none", p["a"], 0.18, 18, extra='filter="url(#soft)"'))
    s.append(path(f"M{cx + R} {cy} A{R} {R} 0 1 1 {cx} {cy - R}", p["a"], 0.95, 2.8))
    s.append(path(f"M{cx} {cy - R - 14} L{cx - 18} {cy - R + 12} L{cx + 14} {cy - R + 10}", p["a"], 0.95, 2.6))
    s.append(circle(cx, cy, R - 34, "none", "#ffffff", 0.12, 1.2, extra='stroke-dasharray="3 9"'))
    # ring nodes
    nodes = [(cx, cy - R, "NAVIGATION", p["b"]), (cx + R, cy, "CHECKS", p["warm"]), (cx, cy + R, "CONTEXT", p["green"]), (cx - R, cy, "ENVIRONMENT", p["a"])]
    for x, y, label, col in nodes:
        s.append(node(x, y, 8, col, "#ffffff", 28))
        s.append(glass(x - 56, y + (16 if y <= cy else -42), 112, 26, 13, 0.08, 0.24))
        s.append(T(x, y + (34 if y <= cy else -24), label, 9.5, p["c"], 700, "middle", mono=True, ls=1.1))
    # timeline inside loop
    s.append(glass(338, 250, 264, 168, 18, 0.07, 0.25, 1.3))
    s.append(T(356, 280, "SESSION LOG", 10.5, p["dim"], 600, mono=True, ls=1.6))
    s.append(ln(356, 366, 584, 366, "#ffffff", 0.28, 1.2))
    for i in range(7):
        s.append(ln(366 + i * 34, 360, 366 + i * 34, 372, "#ffffff", 0.35, 1.4))
    for i, (col, w) in enumerate([(p["red"], 52), (p["warm"], 78), (p["green"], 104)]):
        s.append(rr(360, 308 + i * 16, w, 7, 3.5, col, 0.6 + i * 0.1))
    s.append(path("M356 398 C 400 392, 424 380, 460 372 S 540 344, 588 300", p["b"], 0.95, 2.2))
    s.append(node(588, 300, 5, p["b"], "#ffffff", 16))
    # environment patch card
    s.append(glass(746, 168, 350, 250, 22, 0.08, 0.34, 1.4))
    s.append(T(772, 204, "ENVIRONMENT PATCH", 12, p["c"], 700, mono=True, ls=1.6))
    s.append(ln(772, 220, 1070, 220, "#ffffff", 0.16, 1))
    items = ["Add a navigation pointer", "Turn the fix into a lint rule", "Shrink the steering file", "Close the context leak"]
    for i, label in enumerate(items):
        y = 252 + i * 36
        s.append(check(786, y - 4, 8, p["green"]))
        s.append(T(804, y, label, 12, p["c"], 500, op=0.8))
    s.append(T(746, 462, "EVERY CORRECTION → A BETTER ENVIRONMENT", 10.5, p["dim"], 600, mono=True, ls=1.2, op=0.85))
    s.append(sparkle(668, 178, 9, p["warm"], 0.8))
    return "".join(s)


def m_architecture(p, rng):
    s = []
    # left shallow tangle
    s.append(T(112, 148, "BEFORE · SHALLOW", 11.5, p["dim"], 700, mono=True, ls=1.8))
    boxes = []
    for i in range(3):
        for j in range(3):
            x = 106 + i * 98 + rng.randint(-6, 6); y = 192 + j * 96 + rng.randint(-6, 6)
            boxes.append((x, y, 70, 52))
    # tangled lines
    for _ in range(22):
        a = rng.choice(boxes); b = rng.choice(boxes)
        s.append(path(f"M{a[0]+35} {a[1]+26} C {rng.randint(90, 390)} {rng.randint(170, 500)}, {rng.randint(90, 390)} {rng.randint(170, 500)}, {b[0]+35} {b[1]+26}", p["red"] if rng.random() < 0.35 else p["c"], 0.22, 1.2))
    for x, y, w, h in boxes:
        s.append(rr(x, y, w, h, 12, "#ffffff", 0.07, p["red"] if (x + y) % 3 == 0 else "#ffffff", 0.3, 1.2))
        s.append(ln(x + 14, y + 20, x + w - 20, y + 20, "#ffffff", 0.35, 4))
        s.append(ln(x + 14, y + 32, x + w - 32, y + 32, "#ffffff", 0.22, 4))
    # arrow
    s.append(path("M462 330 H592", p["a"], 0.3, 12, extra='filter="url(#soft)"'))
    s.append(path("M462 330 H592", p["a"], 0.95, 2.6, extra='stroke-dasharray="2 8"'))
    s.append(path("M576 316 L596 330 L576 344", p["a"], 0.95, 2.6))
    s.append(T(526, 300, "DEEPEN", 11, p["a"], 700, "middle", mono=True, ls=2))
    # right deep modules
    s.append(T(642, 148, "AFTER · DEEP MODULES", 11.5, p["b"], 700, mono=True, ls=1.8))
    for i in range(3):
        x = 638 + i * 166
        s.append(glass(x, 190, 130, 250, 18, 0.07 + i * 0.015, 0.36, 1.4))
        s.append(rr(x, 190, 130, 46, 18, p["a"] if i == 1 else p["b"], 0.18, p["a"] if i == 1 else p["b"], 0.6, 1.2))
        s.append(T(x + 18, 218, f"0{i+1}", 13, p["c"], 800, mono=True))
        s.append(T(x + 46, 218, ["CORE", "SEAM", "ADAPTER"][i], 11, p["c"], 700, mono=True, ls=1.2, op=0.86))
        for j in range(4):
            s.append(ln(x + 16, 264 + j * 22, x + 112 - (j % 2) * 26, 264 + j * 22, "#ffffff", 0.26, 5))
        s.append(ln(x + 16, 414, x + 114, 414, "#ffffff", 0.15, 1))
        s.append(T(x + 16, 432, "hidden internals", 9.5, p["dim"], 500, mono=True))
    # clean links
    s.append(path("M768 314 C 800 360, 800 360, 804 314", p["c"], 0.5, 1.8))
    s.append(path("M934 314 C 966 360, 966 360, 970 314", p["c"], 0.5, 1.8))
    # report card
    s.append('<g transform="rotate(5 990 482)">')
    s.append(glass(850, 452, 250, 112, 16, 0.1, 0.36, 1.4))
    s.append(T(868, 480, "REPORT.HTML", 10.5, p["warm"], 700, mono=True, ls=1.4))
    for i, h in enumerate([28, 44, 20, 56, 38]):
        s.append(rr(872 + i * 24, 542 - h, 14, h, 4, p["a"] if i == 3 else p["b"], 0.75))
    s.append('</g>')
    s.append(glass(328, 520, 300, 30, 15, 0.07, 0.22))
    s.append(T(478, 539, "LOCALITY · LEVERAGE · SEAM", 10.5, p["dim"], 600, "middle", mono=True, ls=1.4))
    return "".join(s)


# ===========================================================================
# Atlas pick motifs
# ===========================================================================
def m_ui_cards(p, rng, variant=0):
    s = []
    configs = [(160, 190, -7), (430, 142, 0), (720, 196, 7)] if variant == 0 else [(150, 220, 5), (410, 150, -4), (710, 176, 6)]
    for i, (x, y, rot) in enumerate(configs):
        s.append(f'<g transform="rotate({rot} {x + 190} {y + 130})">')
        s.append(glass(x, y, 380, 268, 24, 0.09 + (0.04 if i == 1 else 0), 0.42 if i == 1 else 0.24, 1.5 if i == 1 else 1.2))
        s.append(ln(x, y + 42, x + 380, y + 42, "#ffffff", 0.18, 1))
        for d in range(3):
            s.append(circle(x + 24 + d * 17, y + 21, 4.5, [p["red"], p["warm"], p["green"]][d], "none", 0, 0, 0.85))
        if i == 1:
            s.append(rr(x + 26, y + 64, 178, 92, 14, p["a"], 0.2, p["a"], 0.42))
            s.append(ln(x + 44, y + 92, x + 158, y + 92, p["c"], 0.72, 10))
            s.append(ln(x + 44, y + 114, x + 128, y + 114, "#ffffff", 0.35, 8))
            s.append(rr(x + 222, y + 64, 130, 92, 14, "#ffffff", 0.05, "#ffffff", 0.16))
            s.append(circle(x + 256, y + 96, 15, p["warm"], "none", 0, 0, 0.85))
            s.append(ln(x + 280, y + 92, x + 330, y + 92, "#ffffff", 0.4, 6))
            s.append(ln(x + 280, y + 108, x + 316, y + 108, "#ffffff", 0.25, 6))
            s.append(rr(x + 26, y + 174, 326, 64, 14, "#ffffff", 0.045, "#ffffff", 0.14))
            s.append(rr(x + 44, y + 196, 76, 22, 11, p["b"], 0.8, p["b"], 0, 1))
            for d in range(4):
                s.append(circle(x + 150 + d * 26, y + 207, 8, [p["a"], p["b"], p["warm"], p["green"]][d], "none", 0, 0, 0.8))
        else:
            s.append(rr(x + 26, y + 64, 150, 104, 14, "#ffffff", 0.05, "#ffffff", 0.14))
            s.append(ln(x + 42, y + 90, x + 146, y + 90, "#ffffff", 0.5, 8))
            s.append(ln(x + 42, y + 110, x + 132, y + 110, "#ffffff", 0.26, 6))
            s.append(ln(x + 42, y + 128, x + 154, y + 128, "#ffffff", 0.18, 6))
            s.append(rr(x + 196, y + 64, 158, 104, 14, p["a"], 0.16, p["a"], 0.35))
            s.append(rr(x + 26, y + 186, 326, 52, 12, "#ffffff", 0.04, "#ffffff", 0.12))
            s.append(ln(x + 44, y + 212, x + 220, y + 212, "#ffffff", 0.3, 7))
            s.append(rr(x + 278, y + 198, 54, 28, 14, p["green"], 0.85, p["green"], 0, 1))
            s.append(circle(x + 318, y + 212, 9, "#ffffff", "none", 0, 0, 0.95))
        s.append('</g>')
    s.append(sparkle(1040, 188, 12, p["warm"], 0.9))
    s.append(sparkle(122, 420, 8, p["c"], 0.7))
    return "".join(s)


def m_eye(p, rng):
    s = []
    cx, cy = 600, 318
    # halftone dots backdrop
    for i in range(13):
        for j in range(8):
            x = 300 + i * 50; y = 148 + j * 50
            d = math.hypot(x - cx, (y - cy) * 1.4)
            if 130 < d < 360 and rng.random() < 0.55:
                s.append(circle(x, y, 2.2, p["a"], "none", 0, 0, 0.22))
    # eye shape
    s.append(path(f"M230 {cy} Q600 {cy-300} 970 {cy} Q600 {cy+300} 230 {cy} Z", p["c"], 0.55, 2.2, p["a"], 0.08))
    s.append(path(f"M276 {cy} Q600 {cy-232} 924 {cy} Q600 {cy+232} 276 {cy} Z", "none", p["c"], 0.3, 1.2))
    s.append(circle(cx, cy, 148, "#ffffff", p["a"], 0.5, 1.6, 0.06))
    for r, op in ((112, 0.5), (82, 0.75), (54, 0.95)):
        s.append(circle(cx, cy, r, p["a"], p["b"], op, 2, 0.12 + (148 - r) * 0.0008))
    s.append(circle(cx, cy, 30, "#05070f", "none", 0, 0, 0.9))
    s.append(circle(cx - 20, cy - 22, 11, "#ffffff", "none", 0, 0, 0.9))
    # rays
    for a in (-40, -15, 12, 38):
        rad = math.radians(a)
        s.append(ln(cx + math.sin(rad) * 168, cy - math.cos(rad) * 168, cx + math.sin(rad) * 206, cy - math.cos(rad) * 206, p["warm"], 0.8, 2.4))
    # typographic tiles
    tiles = [("TYPE SCALE", 128, 172), ("CONTRAST", 946, 176), ("WHITESPACE", 130, 486), ("RHYTHM", 936, 490), ("TASTE", 860, 588)]
    for label, x, y in tiles:
        w = 26 + len(label) * 8.6
        s.append(rr(x, y - 17, w, 34, 17, "#ffffff", 0.06, "#ffffff", 0.2, 1.2))
        s.append(T(x + w / 2, y + 4.5, label, 11, p["c"], 700, "middle", mono=True, ls=1.2))
    s.append(sparkle(940, 126, 9, p["warm"], 0.9))
    return "".join(s)


def m_devices(p, rng, variant=0):
    s = []
    # desktop window
    s.append(glass(360, 142, 660, 388, 24, 0.085, 0.4, 1.5))
    s.append(ln(360, 190, 1020, 190, "#ffffff", 0.18, 1))
    s.append(rr(384, 154, 180, 24, 12, "#ffffff", 0.06, "#ffffff", 0.14))
    s.append(ln(440, 252, 700, 252, "#ffffff", 0.55, 13))
    s.append(ln(440, 280, 610, 280, "#ffffff", 0.25, 9))
    s.append(rr(440, 312, 190, 160, 16, p["a"], 0.16, p["a"], 0.4))
    s.append(rr(650, 312, 146, 76, 14, p["b"], 0.14, p["b"], 0.36))
    s.append(rr(650, 400, 146, 72, 14, p["warm"], 0.12, p["warm"], 0.32))
    s.append(rr(816, 312, 160, 160, 16, "#ffffff", 0.045, "#ffffff", 0.14))
    for d in range(3):
        s.append(ln(836, 346 + d * 34, 952 - d * 22, 346 + d * 34, "#ffffff", 0.28, 6))
    # phone
    s.append('<g transform="rotate(-5 246 366)">')
    s.append(glass(160, 174, 188, 388, 34, 0.1, 0.44, 1.6))
    s.append(rr(214, 190, 80, 12, 6, "#ffffff", 0.14))
    s.append(rr(182, 228, 144, 110, 16, p["a"], 0.18, p["a"], 0.42))
    s.append(ln(200, 262, 292, 262, p["c"], 0.65, 9))
    s.append(ln(200, 282, 264, 282, "#ffffff", 0.32, 7))
    for d in range(2):
        s.append(rr(182, 356 + d * 66, 144, 52, 14, "#ffffff", 0.05, "#ffffff", 0.14))
        s.append(circle(206, 382 + d * 66, 10, p["b"] if d == 0 else p["warm"], "none", 0, 0, 0.85))
        s.append(ln(226, 378 + d * 66, 302, 378 + d * 66, "#ffffff", 0.32, 5))
        s.append(ln(226, 392 + d * 66, 280, 392 + d * 66, "#ffffff", 0.18, 5))
    s.append(rr(198, 512, 112, 30, 15, p["b"], 0.86))
    s.append('</g>')
    # ruler ticks / guidelines
    s.append(path("M1050 130 V600", p["warm"], 0.5, 1.4))
    for i in range(12):
        s.append(ln(1050, 142 + i * 40, 1066 + (10 if i % 3 == 0 else 0), 142 + i * 40, p["warm"], 0.55, 1.4))
    for i in range(3):
        s.append(check(700 + i * 38, 574, 8, p["green"]))
    s.append(T(1088, 146, "GRID · SPACE · TYPE", 10, p["dim"], 600, mono=True, ls=1.4, op=0.8, extra='transform="rotate(90 1088 146)"'))
    return "".join(s)


def m_film(p, rng, variant=0):
    s = []
    if variant == 0:
        # horizontal timeline + film frames
        s.append(glass(110, 168, 980, 170, 20, 0.06, 0.24, 1.3))
        for t in range(4):
            x = 142 + t * 62
            s.append(rr(x, 238, 48, 72, 6, "#ffffff", 0.04, "#ffffff", 0.12))
            for k in range(3):
                s.append(ln(x + 10, 252 + k * 20, x + 38, 252 + k * 20, "#ffffff", 0.3, 4))
        for i in range(4):
            x = 418 + i * 160
            s.append(glass(x, 196, 140, 112, 14, 0.08, 0.3, 1.3))
            s.append(rr(x + 12, 208, 116, 62, 9, [p["a"], p["b"], p["warm"], p["green"]][i], 0.28, [p["a"], p["b"], p["warm"], p["green"]][i], 0.5))
            s.append(ln(x + 14, 288, x + 96, 288, "#ffffff", 0.35, 5))
        # tracks below
        for j in range(3):
            y = 392 + j * 52
            s.append(glass(110, y - 20, 980, 40, 12, 0.045, 0.14))
            for k in range(1 + j):
                x = 190 + k * 190 + rng.randint(-30, 40)
                s.append(rr(x, y - 9, 96 + k * 20, 18, 9, [p["a"], p["b"], p["warm"]][j], 0.55 + 0.1 * k, [p["a"], p["b"], p["warm"]][j], 0.6))
        s.append(ln(766, 160, 766, 520, p["warm"], 0.9, 2.4))
        s.append(path("M756 162 L766 144 L776 162 Z", p["warm"], 0.9, 2, p["warm"], 0.9))
        s.append(T(766, 546, "FRAME 042", 10.5, p["warm"], 700, "middle", mono=True, ls=1.6))
    elif variant == 1:
        # waveform + stacked frames
        for i, (x, y, rot, col) in enumerate([(160, 180, -6, p["a"]), (420, 148, 0, p["b"]), (688, 188, 6, p["warm"])]):
            s.append(f'<g transform="rotate({rot} {x+180} {y+110})">')
            s.append(glass(x, y, 360, 220, 20, 0.09, 0.36, 1.4))
            s.append(rr(x + 18, y + 18, 324, 144, 12, col, 0.18, col, 0.45))
            s.append(ln(x + 40, y + 74, x + 208, y + 74, p["c"], 0.7, 10))
            s.append(ln(x + 40, y + 98, x + 168, y + 98, "#ffffff", 0.32, 7))
            s.append(rr(x + 18, y + 178, 324, 26, 8, "#ffffff", 0.05))
            s.append('</g>')
        # waveform
        d = "M80 560"
        for i in range(1, 70):
            x = 80 + i * 15
            h = math.sin(i * 0.7) * 22 * math.sin(i * 0.13) + rng.uniform(-9, 9)
            d += f" L{x:.1f} {560 + h:.1f}"
        s.append(path(d, p["green"], 0.85, 2.4))
        s.append(T(1084, 590, "HTML → VIDEO", 11, p["dim"], 600, "end", mono=True, ls=1.6))
    else:
        # motion easing trails
        for i in range(5):
            x0 = 140 + (i % 2) * 40; y0 = 200 + i * 62
            s.append(path(f"M{x0} {y0} C 520 {y0}, 580 {y0 + 80}, 1020 {y0 + 40}", [p["a"], p["b"], p["warm"], p["green"], p["c"]][i], 0.5 - i * 0.06, 2))
            s.append(circle(1020, y0 + 40, 12 - i * 1.4, [p["a"], p["b"], p["warm"], p["green"], p["c"]][i], "none", 0, 0, 0.85))
            s.append(circle(x0, y0, 5, "#ffffff", "none", 0, 0, 0.8))
        # big spring curve card
        s.append(glass(250, 428, 700, 108, 20, 0.075, 0.3, 1.4))
        s.append(path("M290 508 C 390 508, 420 452, 520 470 S 660 502, 910 460", p["b"], 0.95, 2.6))
        s.append(circle(910, 460, 8, p["b"], "none", 0, 0, 0.9))
        s.append(T(290, 458, "EASING · 0.22, 1, 0.36, 1", 10.5, p["dim"], 600, mono=True, ls=1.5))
    return "".join(s)


def m_bezier(p, rng):
    s = []
    s.append(path("M-10 500 H1210 M-10 180 H1210 M180 90 V620 M1020 90 V620", "#ffffff", 0.08, 1, extra='stroke-dasharray="3 9"'))
    d = "M200 486 C 340 172, 610 556, 990 226"
    s.append(path(d, p["a"], 0.28, 12, extra='filter="url(#soft)"'))
    s.append(path(d, p["b"], 0.98, 3))
    # handles
    s.append(ln(200, 486, 340, 172, p["warm"], 0.7, 1.5, extra='stroke-dasharray="4 6"'))
    s.append(ln(990, 226, 610, 556, p["warm"], 0.7, 1.5, extra='stroke-dasharray="4 6"'))
    for x, y, col in ((200, 486, p["b"]), (990, 226, p["b"]), (340, 172, p["warm"]), (610, 556, p["warm"])):
        s.append(rr(x - 9, y - 9, 18, 18, 5, p["bg1"], 0.9, col, 1, 2.4))
        s.append(rr(x - 9, y - 9, 18, 18, 5, "none", 0, col, 1, 2.4))
    # companion shapes
    s.append(circle(890, 438, 54, p["b"], p["b"], 0.8, 1.8, 0.12))
    s.append(rr(760, 170, 120, 84, 16, p["warm"], 0.14, p["warm"], 0.55, 1.5, extra='transform="rotate(9 820 212)"'))
    s.append(path("M340 320 l40 -68 l40 68 Z", p["green"], 0.8, 2))
    s.append(sparkle(600, 200, 12, p["c"], 0.85))
    s.append(T(124, 138, "PEN · VECTOR · SYSTEM", 11, p["dim"], 600, mono=True, ls=1.8))
    return "".join(s)


def m_components(p, rng):
    s = []
    s.append(T(120, 132, "PRIMITIVES / TOKENS / STATES", 11, p["dim"], 600, mono=True, ls=1.8))
    tiles = [
        (130, 166, 290, 190, "card"), (444, 166, 290, 190, "toggle"), (758, 166, 316, 190, "slider"),
        (130, 380, 452, 180, "input"), (606, 380, 468, 180, "chart"),
    ]
    for i, (x, y, w, h, kind) in enumerate(tiles):
        s.append(glass(x, y, w, h, 20, 0.065, 0.26, 1.3))
        if kind == "card":
            s.append(rr(x + 18, y + 18, w - 36, 86, 12, p["a"], 0.2, p["a"], 0.45))
            s.append(ln(x + 22, y + 132, x + 170, y + 132, "#ffffff", 0.5, 8))
            s.append(ln(x + 22, y + 152, x + 124, y + 152, "#ffffff", 0.25, 6))
        elif kind == "toggle":
            s.append(T(x + 22, y + 42, "state", 11, p["dim"], 600, mono=True, ls=1.2))
            s.append(rr(x + 22, y + 64, 82, 40, 20, p["b"], 0.85))
            s.append(circle(x + 84, y + 84, 14, "#ffffff", "none", 0, 0, 0.95))
            s.append(rr(x + 124, y + 64, 82, 40, 20, "#ffffff", 0.08, "#ffffff", 0.22))
            s.append(circle(x + 144, y + 84, 14, "#ffffff", "none", 0, 0, 0.65))
            for d in range(3):
                s.append(rr(x + 22 + d * 32, y + 128, 18, 18, 6, [p["a"], p["b"], p["warm"]][d], 0.8))
        elif kind == "slider":
            s.append(T(x + 22, y + 42, "scale", 11, p["dim"], 600, mono=True, ls=1.2))
            s.append(ln(x + 24, y + 84, x + w - 24, y + 84, "#ffffff", 0.2, 6))
            s.append(ln(x + 24, y + 84, x + 190, y + 84, p["b"], 0.9, 6))
            s.append(circle(190, y + 84, 15, p["b"], "none", 0, 0, 0.9))
            for d in range(4):
                s.append(circle(x + 38 + d * 62, y + 128, 9, "#ffffff", [p["a"], p["b"], p["warm"], p["green"]][d], 0.8, 1.6, 0.3))
        elif kind == "input":
            s.append(T(x + 22, y + 40, "field", 11, p["dim"], 600, mono=True, ls=1.2))
            s.append(rr(x + 22, y + 58, w - 44, 46, 13, "#ffffff", 0.06, p["a"], 0.6, 1.4))
            s.append(ln(x + 42, y + 82, x + 190, y + 82, "#ffffff", 0.5, 8))
            s.append(rr(x + 22, y + 122, 106, 32, 16, p["a"], 0.85))
        else:
            for d, hh in enumerate([46, 70, 34, 88, 62, 100, 54]):
                s.append(rr(x + 26 + d * 58, y + h - 26 - hh, 34, hh, 8, p["b"] if d != 5 else p["warm"], 0.72))
            s.append(ln(x + 26, y + h - 24, x + w - 26, y + h - 24, "#ffffff", 0.18, 1))
    return "".join(s)


def m_flowfield(p, rng):
    s = []
    cx, cy = 600, 330
    for r, op in ((280, 0.16), (215, 0.22), (150, 0.3)):
        s.append(circle(cx, cy, r, "none", p["a"], op, 1.3, extra='stroke-dasharray="2 8"'))
    cols = [p["a"], p["b"], p["warm"], p["green"], p["c"], "#c084fc"]
    for k in range(64):
        x = rng.uniform(90, 1110); y = rng.uniform(120, 560)
        d = f"M{x:.1f} {y:.1f}"
        dx = x; dy = y
        for step in range(10):
            ang = math.sin(dx * 0.007 + k) * 2.2 + math.cos(dy * 0.006) * 1.4
            dx += math.cos(ang) * 16; dy += math.sin(ang) * 16
            d += f" L{dx:.1f} {dy:.1f}"
        s.append(path(d, cols[k % len(cols)], rng.uniform(0.25, 0.8), rng.choice([1.2, 1.6, 2.2])))
    # central seed
    s.append(circle(cx, cy, 82, "#05070f", p["b"], 0.8, 1.8, 0.65))
    for i in range(18):
        a = i * math.pi * 2 / 18
        s.append(circle(cx + math.cos(a) * 58, cy + math.sin(a) * 58, 3.2 if i % 3 else 5.2, p["b"] if i % 3 else p["warm"], "none", 0, 0, 0.9))
    s.append(circle(cx, cy, 22, p["b"], "none", 0, 0, 0.9))
    s.append(T(600, 584, "SEED 0x5A17 · GENERATIVE SERIES", 11, p["dim"], 600, "middle", mono=True, ls=1.8))
    return "".join(s)


def m_swatches(p, rng, variant=0):
    s = []
    cols = [p["a"], p["b"], p["warm"], p["green"], "#c084fc", p["c"], p["red"]]
    if variant == 0:
        # fanned cards
        for i in range(6):
            ang = -26 + i * 10.4
            x = 210 + i * 124
            s.append(f'<g transform="rotate({ang} {x + 80} 470)">')
            s.append(glass(x, 190, 168, 300, 20, 0.09, 0.34, 1.4))
            s.append(rr(x + 16, 206, 136, 190, 14, cols[i], 0.82, "#ffffff", 0.2, 1))
            s.append(circle(x + 84, 386, 26, "#ffffff", "none", 0, 0, 0.22))
            s.append(T(x + 18, 434, f"0{i+1}", 11, cols[i], 800, mono=True, ls=1.4))
            s.append(ln(x + 18, 452, x + 110, 452, "#ffffff", 0.35, 6))
            s.append('</g>')
        s.append(sparkle(1012, 172, 12, p["warm"], 0.9))
    elif variant == 1:
        # brand monogram + specimen
        s.append(glass(130, 160, 430, 360, 24, 0.085, 0.34, 1.5))
        s.append(circle(345, 340, 112, p["a"], p["a"], 0.8, 2, 0.18))
        s.append(T(345, 392, "A", 150, p["c"], 800, "middle"))
        s.append(T(160, 196, "BRAND MARK / 01", 11, p["dim"], 600, mono=True, ls=1.6))
        for i in range(4):
            s.append(circle(620 + i * 46, 190, 14, cols[i], "none", 0, 0, 0.9))
        s.append(T(614, 276, "Aa", 92, p["c"], 700))
        s.append(T(760, 236, "Display / 64", 12, p["dim"], 600, mono=True, ls=1.4))
        s.append(ln(616, 320, 1054, 320, "#ffffff", 0.25, 1))
        s.append(ln(616, 356, 980, 356, "#ffffff", 0.45, 12))
        s.append(ln(616, 392, 900, 392, "#ffffff", 0.26, 8))
        s.append(ln(616, 420, 940, 420, "#ffffff", 0.18, 8))
        for i, (x, y) in enumerate(((620, 476), (790, 476), (960, 476))):
            s.append(glass(x, y, 150, 54, 14, 0.06, 0.22))
            s.append(circle(x + 26, y + 27, 10, cols[i], "none", 0, 0, 0.9))
            s.append(T(x + 44, y + 31, ["TOKEN", "VOICE", "MOTION"][i], 10, p["c"], 600, mono=True, ls=1.2))
    else:
        # canvas design brush strokes + frame
        s.append(glass(150, 140, 560, 420, 24, 0.085, 0.34, 1.5))
        s.append(path("M196 468 C 250 250, 410 190, 470 330 S 600 470, 668 264", p["warm"], 0.9, 30, extra='opacity=".65"'))
        s.append(path("M204 502 C 330 350, 470 470, 668 352", p["a"], 0.85, 22))
        s.append(path("M236 226 C 320 170, 430 220, 510 176", p["b"], 0.8, 12))
        s.append(circle(570, 240, 46, p["b"], "none", 0, 0, 0.22))
        s.append(circle(570, 240, 46, "none", p["c"], 0.7, 1.6))
        # palette / swatch panel right
        s.append(glass(756, 174, 300, 300, 22, 0.075, 0.28, 1.4))
        for i in range(4):
            for j in range(3):
                s.append(circle(806 + i * 62, 232 + j * 70, 22, cols[(i + j * 2) % len(cols)], "none", 0, 0, 0.85))
        s.append(T(786, 438, "POSTER · PRINT · PDF", 10.5, p["dim"], 600, mono=True, ls=1.4))
    return "".join(s)


def m_spring(p, rng):
    s = []
    # graph card
    s.append(glass(140, 158, 520, 360, 24, 0.08, 0.34, 1.5))
    s.append(T(168, 196, "SPRING / 220 · 26 · 1", 11, p["dim"], 600, mono=True, ls=1.4))
    for i in range(6):
        s.append(ln(172, 240 + i * 42, 628, 240 + i * 42, "#ffffff", 0.08, 1))
    s.append(path("M180 470 C 300 470, 320 254, 440 270 S 520 462, 620 316", p["b"], 0.95, 3))
    for x, y in ((180, 470), (440, 270), (620, 316)):
        s.append(circle(x, y, 7, p["b"], "none", 0, 0, 0.95))
    # UI card
    s.append(glass(706, 180, 340, 208, 22, 0.09, 0.4, 1.5))
    s.append(ln(732, 222, 900, 222, "#ffffff", 0.55, 11))
    s.append(ln(732, 248, 840, 248, "#ffffff", 0.24, 8))
    s.append(rr(732, 282, 84, 40, 20, p["a"], 0.88))
    s.append(circle(796, 302, 14, "#ffffff", "none", 0, 0, 0.95))
    s.append(rr(830, 282, 150, 40, 20, "#ffffff", 0.08, "#ffffff", 0.22))
    s.append(circle(856, 302, 14, "#ffffff", "none", 0, 0, 0.7))
    s.append(rr(732, 340, 260, 10, 5, "#ffffff", 0.14))
    for i in range(5):
        s.append(circle(742 + i * 22, 360 + (i % 2) * 4, 6, [p["a"], p["b"], p["warm"], p["green"], p["c"]][i], "none", 0, 0, 0.75))
    # motion trail balls
    for i in range(4):
        s.append(circle(250 + i * 74, 560 - i * 12, 16 - i * 3, p["b"], "none", 0, 0, 0.85 - i * 0.18))
    s.append(glass(700, 430, 300, 86, 18, 0.06, 0.22))
    s.append(T(724, 464, "FAST 140ms", 11, p["a"], 700, mono=True, ls=1.4))
    s.append(T(724, 490, "EASE OUT · NO BOUNCE", 10.5, p["dim"], 600, mono=True, ls=1.1))
    s.append(sparkle(1060, 186, 9, p["warm"], 0.85))
    return "".join(s)


def m_tree_gauge(p, rng):
    s = []
    # component tree
    nodes = [(220, 170), (130, 300), (310, 300), (130, 440), (310, 440), (480, 300)]
    for a, b in [(0, 1), (0, 2), (1, 3), (2, 4), (2, 5)]:
        s.append(path(f"M{nodes[a][0]} {nodes[a][1]} C {nodes[a][0]} {(nodes[a][1]+nodes[b][1])/2}, {nodes[b][0]} {(nodes[a][1]+nodes[b][1])/2}, {nodes[b][0]} {nodes[b][1]}", p["a"], 0.55, 1.8))
    for i, (x, y) in enumerate(nodes):
        s.append(glass(x - 72, y - 24, 144, 48, 14, 0.08, 0.32, 1.3))
        s.append(rr(x - 56, y - 10, 20, 20, 6, [p["a"], p["b"], p["warm"], p["green"], p["c"], p["a"]][i], 0.8))
        s.append(ln(x - 28, y, x + 52, y, "#ffffff", 0.35, 6))
    # gauge / score card
    s.append(glass(632, 152, 444, 384, 24, 0.08, 0.34, 1.5))
    s.append(T(660, 190, "IMPACT / RULES", 11, p["dim"], 600, mono=True, ls=1.6))
    s.append(circle(854, 330, 96, "none", "#ffffff", 0.14, 14))
    s.append(path("M854 234 A96 96 0 1 1 768 372", p["b"], 0.95, 14))
    s.append(T(854, 344, "324", 44, p["c"], 800, "middle"))
    s.append(T(854, 366, "ms saved", 11, p["dim"], 600, "middle", mono=True, ls=1.2))
    for i, (w, col) in enumerate([(130, p["green"]), (94, p["b"]), (64, p["warm"])]):
        s.append(rr(660, 456 + i * 24, w, 10, 5, col, 0.8))
    s.append(sparkle(1038, 196, 9, p["warm"], 0.85))
    return "".join(s)


def m_browser_agent(p, rng):
    s = []
    for r, op in ((310, 0.15), (250, 0.2), (190, 0.26)):
        s.append(circle(600, 330, r, "none", p["a"], op, 1.4, extra='stroke-dasharray="3 10"'))
    s.append(glass(230, 156, 680, 356, 26, 0.09, 0.42, 1.6))
    s.append(ln(230, 204, 910, 204, "#ffffff", 0.2, 1.2))
    s.append(circle(260, 180, 5, p["red"], "none", 0, 0, 0.85))
    s.append(circle(278, 180, 5, p["warm"], "none", 0, 0, 0.85))
    s.append(circle(296, 180, 5, p["green"], "none", 0, 0, 0.85))
    s.append(rr(326, 166, 380, 28, 14, "#ffffff", 0.06, "#ffffff", 0.16))
    s.append(T(516, 185, "agent-browser · session 0x3f", 11, p["dim"], 500, "middle", mono=True))
    # page blocks
    s.append(rr(262, 232, 172, 246, 14, "#ffffff", 0.045, "#ffffff", 0.12))
    for i in range(5):
        s.append(rr(280, 252 + i * 42, 132 - (i % 2) * 28, 14, 7, p["a"] if i == 0 else "#ffffff", 0.4 if i == 0 else 0.14))
    s.append(rr(458, 232, 420, 108, 14, p["b"], 0.14, p["b"], 0.36))
    s.append(ln(482, 268, 700, 268, p["c"], 0.68, 11))
    s.append(ln(482, 294, 620, 294, "#ffffff", 0.32, 8))
    s.append(rr(458, 360, 198, 118, 14, "#ffffff", 0.05, "#ffffff", 0.14))
    s.append(rr(678, 360, 200, 118, 14, p["warm"], 0.12, p["warm"], 0.32))
    # pointer
    px, py = 618, 402
    s.append(circle(px, py, 26, "none", p["b"], 0.7, 2))
    s.append(circle(px, py, 56, "none", p["b"], 0.25, 1.4))
    s.append(path(f"M{px-8} {py-14} l16 46 l10 -17 l19 -3 Z", "#ffffff", 0.95, 1.5, "#ffffff", 0.95))
    # nodes
    for x, y, col in ((142, 250, p["a"]), (1066, 262, p["b"]), (1024, 512, p["warm"]), (168, 500, p["green"])):
        s.append(path(f"M600 330 L{x} {y}", col, 0.28, 1.4, extra='stroke-dasharray="2 8"'))
        s.append(node(x, y, 8, col, "#ffffff", 24))
    s.append(T(600, 570, "NAVIGATE · CLICK · EXTRACT · KEEP SESSION", 11, p["dim"], 600, "middle", mono=True, ls=1.4))
    return "".join(s)


def m_blocks(p, rng, variant=0):
    s = []
    # grid floor
    for i in range(6):
        s.append(ln(120, 560 - i * 22, 1080, 560 - i * 22, p["a"], 0.1 + i * 0.02, 1))
    if variant == 0:
        # assembling isometric cube
        cubes = [(600, 250, 118, p["a"], 0.32, "SKILL"), (420, 356, 96, p["b"], 0.24, "SCRIPT"), (780, 352, 96, p["warm"], 0.22, "REF"), (600, 430, 130, p["green"], 0.16, "TEST"), (270, 290, 72, "#ffffff", 0.1, "?"), (936, 268, 72, "#ffffff", 0.1, "?")]
        for x, y, sz, col, op, label in cubes:
            s.append(f'<g transform="rotate(30 {x} {y})">')
            s.append(rr(x - sz, y - sz * 0.62, sz * 2, sz * 1.24, 18, col, op, col, 0.7, 1.5))
            s.append(rr(x - sz + 14, y - sz * 0.62 + 14, sz * 2 - 28, 30, 8, "#ffffff", 0.08))
            s.append(T(x, y + 8, label, 14, p["c"], 800, "middle", mono=True, ls=1.6))
            s.append('</g>')
    else:
        # modular site builder
        s.append(glass(340, 160, 520, 330, 22, 0.085, 0.38, 1.5))
        s.append(ln(340, 208, 860, 208, "#ffffff", 0.18, 1))
        s.append(rr(366, 232, 220, 104, 14, p["a"], 0.2, p["a"], 0.45))
        s.append(rr(604, 232, 230, 104, 14, p["b"], 0.15, p["b"], 0.36))
        s.append(rr(366, 352, 140, 112, 14, p["warm"], 0.14, p["warm"], 0.34))
        s.append(rr(522, 352, 312, 112, 14, "#ffffff", 0.05, "#ffffff", 0.14))
        for i, (x, y, col, label) in enumerate(((260, 300, p["green"], "ui/"), (944, 250, p["warm"], "html"), (942, 470, p["c"], "css"), (250, 480, p["b"], "js"))):
            s.append(f'<g transform="rotate({(i-1.5)*7} {x} {y})">')
            s.append(rr(x - 58, y - 28, 116, 56, 14, col, 0.14, col, 0.6, 1.4))
            s.append(T(x, y + 5, label, 14, p["c"], 700, "middle", mono=True))
            s.append('</g>')
            s.append(path(f"M{x + (110 if x < 600 else -110)} {y} H{380 if x < 600 else 820}", col, 0.35, 1.5, extra='stroke-dasharray="3 6"'))
    s.append(sparkle(1010, 170, 12, p["warm"], 0.85))
    s.append(sparkle(160, 200, 8, p["c"], 0.6))
    return "".join(s)


def m_bridge(p, rng):
    s = []
    # left & right server stacks
    for side, x, col in ((0, 150, p["a"]), (1, 820, p["b"])):
        for i in range(3):
            s.append(glass(x, 178 + i * 76, 230, 60, 14, 0.07, 0.28, 1.3))
            s.append(circle(x + 26, 208 + i * 76, 6, col, "none", 0, 0, 0.9))
            s.append(ln(x + 44, 208 + i * 76, x + 184 - i * 22, 208 + i * 76, "#ffffff", 0.35, 6))
    s.append(T(150, 146, "CLIENT / TOOLS", 11, p["dim"], 600, mono=True, ls=1.6))
    s.append(T(820, 146, "MCP SERVER", 11, p["dim"], 600, mono=True, ls=1.6))
    # glowing bridge arc
    s.append(path("M380 330 C 470 180, 730 180, 820 330", p["a"], 0.3, 16, extra='filter="url(#soft)"'))
    s.append(path("M380 330 C 470 180, 730 180, 820 330", p["warm"], 0.95, 2.8, extra='stroke-dasharray="2 9"'))
    s.append(path("M380 330 C 470 480, 730 480, 820 330", p["b"], 0.6, 2.2, extra='stroke-dasharray="2 9"'))
    # plug / bridge hub
    s.append(glass(512, 282, 176, 96, 22, 0.11, 0.48, 1.6))
    s.append(rr(540, 302, 34, 56, 10, p["warm"], 0.9))
    s.append(rr(574, 318, 28, 24, 6, p["warm"], 0.9))
    s.append(circle(628, 330, 18, p["warm"], "none", 0, 0, 0.25))
    s.append(T(628, 335, "MCP", 10.5, p["c"], 800, "middle", mono=True, ls=1))
    # packets
    for t in (0.25, 0.5, 0.72):
        for (x, y, col) in ((380 + (820 - 380) * t, 330 - 150 * math.sin(math.pi * t) + 0, p["a"]), (380 + (820 - 380) * t, 330 + 150 * math.sin(math.pi * t), p["b"])):
            s.append(circle(x, y, 5, "#ffffff", col, 0.9, 2, 0.9))
    s.append(glass(400, 522, 400, 34, 17, 0.07, 0.24))
    s.append(T(600, 543, "RESOURCES · PROMPTS · TOOLS", 10.5, p["dim"], 600, "middle", mono=True, ls=1.4))
    s.append(sparkle(600, 214, 10, p["warm"], 0.9))
    return "".join(s)


def m_radar(p, rng):
    s = []
    cx, cy = 560, 330
    for r, op in ((270, 0.12), (200, 0.2), (130, 0.3), (66, 0.5)):
        s.append(circle(cx, cy, r, "none", p["a"], op, 1.4))
    s.append(ln(cx - 290, cy, cx + 290, cy, p["a"], 0.22, 1))
    s.append(ln(cx, cy - 270, cx, cy + 270, p["a"], 0.22, 1))
    # sweep wedge
    s.append(f'<path d="M{cx} {cy} L{cx + 190} {cy - 190} A270 270 0 0 1 {cx + 270} {cy} Z" fill="{p["a"]}" opacity=".12"/>')
    # nodes
    pts = []
    for _ in range(16):
        ang = rng.uniform(0, math.tau); rr_ = rng.uniform(50, 250)
        x = cx + math.cos(ang) * rr_; y = cy + math.sin(ang) * rr_
        pts.append((x, y))
        s.append(circle(x, y, rng.choice([3, 4.5, 6.5, 8]), [p["b"], p["warm"], p["green"], p["c"]][rng.randrange(4)], "none", 0, 0, rng.uniform(0.65, 0.95)))
    for a, b in [(pts[0], pts[4]), (pts[4], pts[9]), (pts[9], pts[13])]:
        s.append(path(f"M{a[0]:.1f} {a[1]:.1f} L{b[0]:.1f} {b[1]:.1f}", p["c"], 0.22, 1.2, extra='stroke-dasharray="2 6"'))
    # magnifier right
    s.append(circle(952, 326, 86, "#ffffff", p["b"], 0.75, 2.4, 0.06))
    s.append(circle(952, 326, 54, p["b"], "none", 0, 0, 0.22))
    s.append(sparkle(952, 326, 22, p["warm"], 0.95))
    s.append(path("M1016 392 L1072 448", p["c"], 0.85, 7))
    s.append(glass(880, 520, 230, 32, 16, 0.07, 0.22))
    s.append(T(995, 540.5, "FIND · COMPARE · INSTALL", 10, p["dim"], 600, "middle", mono=True, ls=1.2))
    s.append(T(118, 152, "SKILL RADAR", 12, p["dim"], 600, mono=True, ls=2))
    return "".join(s)


def m_ranking(p, rng):
    s = []
    # serp cards
    for i in range(3):
        y = 160 + i * 112
        s.append(glass(130, y, 430, 92, 16, 0.08 if i == 0 else 0.05, 0.4 if i == 0 else 0.2, 1.5 if i == 0 else 1.2))
        s.append(rr(148, y + 18, 26, 26, 8, [p["a"], p["b"], p["warm"]][i], 0.22, [p["a"], p["b"], p["warm"]][i], 0.6, 1.1))
        s.append(T(163, y + 36, str(i + 1), 11, [p["a"], p["b"], p["warm"]][i], 800, "middle", mono=True))
        s.append(ln(188, y + 30, 486 - i * 50, y + 30, p["c"] if i == 0 else "#ffffff", 0.68 if i == 0 else 0.32, 8))
        s.append(ln(148, y + 56, 486 - i * 80, y + 56, "#ffffff", 0.24, 5))
        s.append(ln(148, y + 72, 420 - i * 60, y + 72, "#ffffff", 0.16, 5))
    # rising chart
    s.append(glass(640, 160, 440, 368, 24, 0.08, 0.34, 1.5))
    s.append(T(668, 198, "ORGANIC GROWTH / 90D", 11, p["dim"], 600, mono=True, ls=1.5))
    bars = [46, 64, 58, 88, 108, 132, 160, 196]
    for i, h in enumerate(bars):
        s.append(rr(676 + i * 46, 470 - h, 26, h, 7, p["a"] if i > 4 else p["b"], 0.35 + i * 0.06))
    s.append(path("M676 436 C 800 410, 880 330, 1026 270", p["warm"], 0.95, 3))
    s.append(path("M1006 262 L1028 268 L1014 288", p["warm"], 0.95, 2.6))
    s.append(circle(1026, 270, 8, p["warm"], "none", 0, 0, 0.9))
    s.append(glass(180, 558, 336, 32, 16, 0.07, 0.22))
    s.append(T(348, 578.5, "TECHNICAL · CONTENT · AI SEARCH", 10, p["dim"], 600, "middle", mono=True, ls=1.2))
    s.append(sparkle(1040, 180, 10, p["warm"], 0.9))
    return "".join(s)


def m_copy(p, rng):
    s = []
    # giant quote marks
    s.append(T(126, 360, "“", 240, p["a"], 800, op=0.55))
    s.append(T(940, 470, "”", 240, p["b"], 800, op=0.45))
    # headline bars
    s.append(ln(252, 228, 850, 228, p["c"], 0.9, 26))
    s.append(ln(252, 292, 760, 292, p["c"], 0.9, 26))
    s.append(rr(252, 336, 300, 44, 10, p["warm"], 0.22, p["warm"], 0.4))
    s.append(ln(272, 358, 500, 358, p["warm"], 0.95, 22))
    s.append(ln(252, 420, 690, 420, "#ffffff", 0.3, 12))
    s.append(ln(252, 452, 600, 452, "#ffffff", 0.2, 12))
    # underline highlight
    s.append(path("M250 486 C 420 468, 620 470, 792 486", p["warm"], 0.9, 5))
    # CTA pill + formula tags
    s.append(rr(252, 514, 178, 46, 23, p["a"], 0.9))
    s.append(T(341, 543, "CALL TO ACTION", 11, p["c"], 800, "middle", mono=True, ls=1.2))
    for i, tag in enumerate(["AIDA", "PAS", "FAB"]):
        s.append(rr(464 + i * 92, 522, 78, 30, 15, "#ffffff", 0.06, p["c"], 0.25, 1.2))
        s.append(T(503 + i * 92, 541.5, tag, 10.5, p["c"], 700, "middle", mono=True, ls=1.2))
    s.append(sparkle(918, 208, 11, p["warm"], 0.9))
    return "".join(s)


def m_constellation_doc(p, rng):
    s = []
    # constellation left
    pts = [(150, 220), (250, 160), (330, 270), (220, 360), (110, 400), (330, 440), (420, 330), (390, 190), (180, 500)]
    links = [(0, 1), (1, 2), (2, 3), (3, 0), (3, 4), (3, 6), (6, 2), (2, 7), (6, 5), (4, 8), (8, 5)]
    for a, b in links:
        s.append(path(f"M{pts[a][0]} {pts[a][1]} L{pts[b][0]} {pts[b][1]}", p["a"], 0.4, 1.5))
    for i, (x, y) in enumerate(pts):
        s.append(node(x, y, 6 if i % 3 else 8, [p["b"], p["a"], p["warm"], p["green"]][i % 4], "#ffffff", 20))
    for i, (x, y) in enumerate(((470, 190), (500, 420), (470, 520))):
        s.append(path(f"M{pts[[2, 5, 8][i]][0]} {pts[[2, 5, 8][i]][1]} C 430 330, 450 {y}, {x} {y}", p["c"], 0.22, 1.4, extra='stroke-dasharray="2 6"'))
    # report sheet right
    s.append(glass(590, 150, 480, 420, 22, 0.09, 0.4, 1.5))
    s.append(T(620, 190, "RESEARCH REPORT", 11, p["b"], 700, mono=True, ls=1.6))
    s.append(ln(620, 212, 1030, 212, "#ffffff", 0.18, 1))
    s.append(ln(620, 252, 900, 252, p["c"], 0.75, 12))
    s.append(ln(620, 280, 820, 280, "#ffffff", 0.3, 8))
    for i in range(4):
        y = 330 + i * 44
        s.append(rr(620, y - 18, 28, 28, 8, [p["a"], p["b"], p["warm"], p["green"]][i], 0.22, [p["a"], p["b"], p["warm"], p["green"]][i], 0.6, 1))
        s.append(T(634, y + 1, str(i + 1), 10.5, p["c"], 800, "middle", mono=True))
        s.append(ln(662, y, 1000 - i * 28, y, "#ffffff", 0.34, 6))
        s.append(ln(662, y + 14, 900 - i * 34, y + 14, "#ffffff", 0.18, 5))
    s.append(glass(620, 512, 190, 32, 16, 0.06, 0.22))
    s.append(T(715, 532, "SOURCE-TRACED", 10, p["green"], 700, "middle", mono=True, ls=1.3))
    s.append(sparkle(1080, 160, 10, p["warm"], 0.85))
    return "".join(s)


def m_docs(p, rng):
    s = []
    for i, (x, y, rot, col) in enumerate([(260, 150, -8, p["a"]), (380, 136, 0, p["c"]), (500, 150, 7, p["b"])]):
        s.append(f'<g transform="rotate({rot} {x+170} {y+210})">')
        s.append(glass(x, y, 340, 420, 20, 0.1 if i == 1 else 0.06, 0.42 if i == 1 else 0.22, 1.5 if i == 1 else 1.2))
        s.append(ln(x + 26, y + 38, x + 140, y + 38, col, 0.9, 8))
        s.append(ln(x + 26, y + 62, x + 300, y + 62, "#ffffff", 0.18, 1))
        for j in range(6):
            s.append(ln(x + 26, y + 92 + j * 26, x + 304 - (j % 3) * 34, y + 92 + j * 26, "#ffffff", 0.28 - (j // 3) * 0.08, 6))
        s.append(rr(x + 26, y + 282, 130, 72, 12, col, 0.14, col, 0.4))
        s.append(ln(x + 44, y + 310, x + 122, y + 310, "#ffffff", 0.4, 6))
        s.append('</g>')
    s.append(rr(760, 238, 270, 240, 20, "#ffffff", 0.07, p["warm"], 0.45, 1.4))
    s.append(T(786, 276, "DOCX / TRACKED", 11, p["warm"], 700, mono=True, ls=1.5))
    s.append(ln(786, 302, 1004, 302, "#ffffff", 0.3, 7))
    s.append(rr(786, 328, 190, 22, 8, p["red"], 0.16, p["red"], 0.45))
    s.append(rr(786, 360, 120, 22, 8, p["green"], 0.16, p["green"], 0.45))
    s.append(ln(786, 410, 960, 410, "#ffffff", 0.22, 6))
    s.append(ln(786, 436, 900, 436, "#ffffff", 0.16, 6))
    s.append(T(786, 462, "review · edit · ship", 10.5, p["dim"], 500, mono=True, ls=1))
    s.append(sparkle(139, 174, 10, p["warm"], 0.85))
    return "".join(s)


def m_slides(p, rng):
    s = []
    for i, (x, y, rot, col) in enumerate([(180, 176, -8, p["a"]), (360, 142, 0, p["b"]), (540, 186, 8, p["warm"])]):
        s.append(f'<g transform="rotate({rot} {x+210} {y+130})">')
        s.append(glass(x, y, 420, 260, 20, 0.1 if i == 1 else 0.06, 0.42 if i == 1 else 0.24, 1.5 if i == 1 else 1.2))
        s.append(rr(x + 24, y + 24, 372, 164, 12, col, 0.18, col, 0.4))
        s.append(ln(x + 48, y + 66, x + 232, y + 66, p["c"], 0.72, 11))
        s.append(ln(x + 48, y + 94, x + 176, y + 94, "#ffffff", 0.35, 8))
        for j, hh in enumerate([34, 58, 44, 76]):
            s.append(rr(x + 270 + j * 26, y + 162 - hh, 14, hh, 4, col, 0.85))
        s.append(ln(x + 24, y + 220, x + 200, y + 220, "#ffffff", 0.35, 7))
        s.append(ln(x + 24, y + 238, x + 150, y + 238, "#ffffff", 0.2, 6))
        s.append('</g>')
    s.append(glass(880, 474, 196, 92, 18, 0.08, 0.3, 1.4))
    s.append(T(904, 508, "16:9", 22, p["c"], 800, mono=True))
    s.append(T(904, 536, "LAYOUT · CHART · STORY", 10, p["dim"], 600, mono=True, ls=1.2))
    s.append(sparkle(1040, 184, 11, p["warm"], 0.9))
    return "".join(s)


def m_palette_fan(p, rng):
    return m_swatches(p, rng, 2)


PICKS = [
    # slug, title, kicker, palette, motif key
    ("frontend-design", "Frontend Design", "DISTINCTIVE INTERFACES · L2", "cobalt", "ui_cards0"),
    ("taste-skill", "Taste Skill", "ANTI-SLOP DESIGN TASTE · L3", "violet", "eye"),
    ("ui-ux-pro-max", "UI/UX Pro Max", "DESIGN INTELLIGENCE · L1", "indigo", "devices"),
    ("remotion-best-practices", "Remotion Best Practices", "REACT VIDEO PIPELINES · L2", "magenta", "film0"),
    ("hyperframes", "HyperFrames", "HTML → MOTION · L3", "teal", "film1"),
    ("figma", "Figma", "DESIGN CONTEXT → CODE · L3", "violet", "bezier"),
    ("shadcn", "shadcn/ui", "COMPOSABLE PRIMITIVES · L2", "cobalt", "components"),
    ("canvas-design", "Canvas Design", "POSTERS & PRINT ART · L2", "coral", "canvas"),
    ("algorithmic-art", "Algorithmic Art", "SEEDED GENERATIVE SYSTEMS · L2", "emerald", "flowfield"),
    ("theme-factory", "Theme Factory", "COHESIVE VISUAL THEMES · L2", "amber", "swatches0"),
    ("brand-guidelines", "Brand Guidelines", "IDENTITY SYSTEMS · L1", "violet", "brand"),
    ("emil-design-eng", "Emil Design Engineering", "MICRO-INTERACTION CRAFT · L2", "indigo", "spring"),
    ("impeccable", "Impeccable", "POLISH UNTIL IT FEELS RIGHT · L2", "cobalt", "ui_cards1"),
    ("animate", "Animate", "MOTION DECISION ORDER · L2", "magenta", "film2"),
    ("web-design-guidelines", "Web Design Guidelines", "UI REVIEW CHECKLIST · L1", "ice", "devices_b"),
    ("web-artifacts-builder", "Web Artifacts Builder", "MULTI-COMPONENT APPS · L2", "emerald", "blocks1"),
    ("vercel-react-best-practices", "React Best Practices", "70 PERFORMANCE RULES · L1", "indigo", "tree_gauge"),
    ("agent-browser", "Agent Browser", "PERSISTENT BROWSER SESSIONS · L3", "cobalt", "browser_agent"),
    ("skill-creator", "Skill Creator", "EVALUATE & ITERATE SKILLS · L2", "magenta", "blocks0"),
    ("mcp-builder", "MCP Builder", "TOOLS FOR AGENTS · L2", "teal", "bridge"),
    ("find-skills", "Find Skills", "SKILL DISCOVERY CLI · L3", "indigo", "radar"),
    ("claude-seo", "Claude SEO", "GROWTH ENGINE · L4", "amber", "ranking"),
    ("copywriting", "Copywriting", "WORDS THAT CONVERT · L2", "coral", "copy"),
    ("deep-research", "Deep Research", "SOURCE-TRACED REPORTS · L3", "indigo", "constellation_doc"),
    ("docx", "DOCX", "WORD DOCUMENTS, EDITED · L3", "cobalt", "docs"),
    ("pptx", "PPTX", "SLIDES & STORY · L3", "amber", "slides"),
]

CORE = [
    # slug, display title, kicker, palette, motif key, order label
    ("in-your-own-words", "in your own words", "STEP 01 · RESTATE BEFORE YOU BUILD", "cobalt", "in_your_own_words"),
    ("grilling", "grilling", "STEP 01 · ASK UNTIL THE PATH IS CLEAR", "indigo", "grilling"),
    ("reframe", "reframe", "STEP 01 · BORROW THE EXPERT WORDS", "violet", "reframe"),
    ("sharpen", "sharpen", "STEP 01 · DEEPER, NOT BIGGER", "amber", "sharpen"),
    ("to-spec", "to-spec", "STEP 02 · SYNTHESIZE A SOURCE OF TRUTH", "cobalt", "to_spec"),
    ("to-tickets", "to-tickets", "STEP 02 · SLICE VERTICALLY, DECLARE BLOCKERS", "emerald", "to_tickets"),
    ("create-verification-skill", "create-verification-skill", "STEP 03 · PROVE IT WORKS BEFORE YOU BUILD IT", "teal", "create_verification"),
    ("tdd", "tdd", "STEP 03 · RED → GREEN → REFACTOR", "indigo", "tdd"),
    ("handoff", "handoff", "STEP 04 · PASS THE BATON CLEANLY", "indigo", "handoff"),
    ("bro", "bro", "STEP 04 · SAY IT LIKE A HUMAN", "coral", "bro"),
    ("correct", "correct", "STEP 05 · MAKE THE MISTAKE IMPOSSIBLE", "violet", "correct"),
    ("no-prose", "no-prose", "STEP 05 · ENFORCE IT, DON'T NARRATE IT", "emerald", "no_prose"),
    ("retro", "retro", "STEP 05 · UPGRADE THE ENVIRONMENT", "teal", "retro"),
    ("improve-codebase-architecture", "architecture", "STEP 05 · DEEPEN THE MODULES", "cobalt", "architecture"),
]

MOTIFS = {
    "in_your_own_words": m_in_your_own_words, "grilling": m_grilling, "reframe": m_reframe, "sharpen": m_sharpen,
    "to_spec": m_to_spec, "to_tickets": m_to_tickets, "create_verification": m_create_verification, "tdd": m_tdd,
    "handoff": m_handoff, "bro": m_bro, "correct": m_correct, "no_prose": m_no_prose, "retro": m_retro,
    "architecture": m_architecture,
    "ui_cards0": lambda p, r: m_ui_cards(p, r, 0), "ui_cards1": lambda p, r: m_ui_cards(p, r, 1),
    "eye": m_eye, "devices": lambda p, r: m_devices(p, r, 0), "devices_b": lambda p, r: m_devices(p, r, 1),
    "film0": lambda p, r: m_film(p, r, 0), "film1": lambda p, r: m_film(p, r, 1), "film2": lambda p, r: m_film(p, r, 2),
    "bezier": m_bezier, "components": m_components, "canvas": lambda p, r: m_swatches(p, r, 2),
    "flowfield": m_flowfield, "swatches0": lambda p, r: m_swatches(p, r, 0), "brand": lambda p, r: m_swatches(p, r, 1),
    "spring": m_spring, "tree_gauge": m_tree_gauge, "browser_agent": m_browser_agent,
    "blocks0": lambda p, r: m_blocks(p, r, 0), "blocks1": lambda p, r: m_blocks(p, r, 1),
    "bridge": m_bridge, "radar": m_radar, "ranking": m_ranking, "copy": m_copy,
    "constellation_doc": m_constellation_doc, "docs": m_docs, "slides": m_slides,
}


def abstract_art(p, rng, variant):
    """Compact abstract motifs for the full repo index (82 extra skills)."""
    s = []
    cols = [p["a"], p["b"], p["warm"], p["green"], p["c"], "#c084fc"]
    if variant == 0:  # orbit
        for r, op in ((150, 0.5), (98, 0.65), (48, 0.8)):
            s.append(circle(840, 310, r, "none", cols[variant % len(cols)], op, 1.8, extra='stroke-dasharray="3 9"'))
        s.append(circle(840, 310, 34, cols[0], cols[1], 0.9, 2, 0.25))
        for i in range(5):
            a = i * 1.26 + 0.4
            s.append(circle(840 + math.cos(a) * 150, 310 + math.sin(a) * 150, 8, cols[(i + 1) % len(cols)], "none", 0, 0, 0.9))
    elif variant == 1:  # stacked beams
        for i in range(5):
            x = 680 + i * 58
            s.append(path(f"M{x} 520 L{x + 90} 116", cols[i % len(cols)], 0.55, 10, extra='opacity=".55"'))
            s.append(path(f"M{x} 520 L{x + 90} 116", cols[i % len(cols)], 0.9, 2))
    elif variant == 2:  # big ring + bars
        s.append(circle(840, 310, 130, cols[1], cols[1], 0.7, 2, 0.1))
        s.append(circle(840, 310, 74, "none", cols[0], 0.8, 2, extra='stroke-dasharray="4 8"'))
        for i, h in enumerate([60, 110, 80, 150, 96]):
            s.append(rr(700 + i * 56, 500 - h, 28, h, 7, cols[(i + 2) % len(cols)], 0.7))
    elif variant == 3:  # node network
        pts = [(700, 180), (880, 150), (1010, 260), (930, 420), (740, 440), (650, 310), (840, 300)]
        for i in range(len(pts) - 1):
            s.append(path(f"M{pts[i][0]} {pts[i][1]} L{pts[i + 1][0]} {pts[i + 1][1]}", cols[i % len(cols)], 0.55, 1.8))
        s.append(path("M700 180 L930 420 M650 310 L1010 260 M880 150 L740 440", "#ffffff", 0.22, 1.2, extra='stroke-dasharray="2 6"'))
        for i, (x, y) in enumerate(pts):
            s.append(node(x, y, 8 if i == 6 else 6, cols[i % len(cols)], "#ffffff", 20))
    elif variant == 4:  # prism + rays
        pts = "840,140 1040,310 840,500 640,310"
        s.append(f'<polygon points="{pts}" fill="{cols[2]}" fill-opacity=".14" stroke="{cols[0]}" stroke-width="2"/>')
        for i, y in enumerate((200, 270, 340, 410)):
            s.append(path(f"M600 310 L1120 {y}", cols[i % len(cols)], 0.7, 2.4))
        s.append(sparkle(840, 310, 16, p["c"], 0.9))
    else:  # flowing waves
        for i in range(5):
            y = 190 + i * 62
            d = f"M620 {y} C 760 {y - 70}, 900 {y + 76}, 1140 {y - 10}"
            s.append(path(d, cols[i % len(cols)], 0.65, 4 - i * 0.4))
        s.append(circle(940, 372, 52, "none", cols[2], 0.8, 2, extra='stroke-dasharray="3 8"'))
    # small crosshair marks
    s.append(ln(620, 132, 620, 156, "#ffffff", 0.35, 1.2))
    s.append(ln(608, 144, 632, 144, "#ffffff", 0.35, 1.2))
    return "".join(s)


def title_size(s, base=60, min_size=34):
    n = len(str(s))
    if n <= 16:
        return base
    if n <= 24:
        return int(base * 0.84)
    if n <= 34:
        return int(base * 0.68)
    return max(min_size, int(base * 0.56))


def wrap_svg(p, seed, art, kind_label, top_right, title, kicker, art_clip=None):
    fs = title_size(title)
    s = [f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">']
    s.append(defs(p, seed))
    s.append(backdrop(p, seed))
    art = art.replace(' filter="url(#soft)"', '').replace(' filter="url(#soft2)"', '')
    s.append(f'<g>{art}</g>')
    # top meta
    s.append(T(64, 62, "SKILL GALLERY", 14, p["c"], 700, mono=True, ls=3.4, op=0.78))
    s.append(T(1136, 62, top_right, 12.5, p["dim"], 600, "end", mono=True, ls=1.8, op=0.85))
    s.append(ln(64, 84, 1136, 84, "#ffffff", 0.14, 1))
    # bottom typography
    s.append(T(64, 690, title, fs, p["c"], 800, ls=-1.2))
    s.append(T(68, 728, kicker, 14.5, p["a"], 700, mono=True, ls=2.6, op=0.95))
    s.append(T(1136, 728, kind_label, 11.5, p["dim"], 600, "end", mono=True, ls=1.8, op=0.75))
    s.append(ln(64, 754, 1136, 754, "#ffffff", 0.14, 1))
    s.append(T(64, 778, "ORIGINAL GENERATIVE COVER · 2026", 10, p["dim"], 500, mono=True, ls=1.6, op=0.55))
    s.append(T(1136, 778, "CURATED AI SKILLS", 10, p["dim"], 500, "end", mono=True, ls=1.6, op=0.55))
    # fine procedural speckle instead of an expensive full-canvas turbulence filter
    s.append(f'<rect width="{W}" height="{H}" fill="url(#dots)" opacity=".045"/>')
    s.append('</svg>')
    return "\n".join(s)


def main():
    manifest = []
    # Core 14
    for idx, (slug, title, kicker, pal_name, motif) in enumerate(CORE, start=1):
        p = PAL[pal_name]
        rng = random.Random(idx * 101 + 7)
        art = MOTIFS[motif](p, rng)
        svg = wrap_svg(p, idx, art, "METHOD SERIES", f"NO. {idx:02d} / 14", title, kicker)
        (OUT / f"{slug}.svg").write_text(svg, encoding="utf-8")
        manifest.append({"slug": slug, "file": f"{slug}.svg", "title": title, "kicker": kicker, "kind": "core"})
    # Picks 26
    for idx, (slug, title, kicker, pal_name, motif) in enumerate(PICKS, start=1):
        p = PAL[pal_name]
        rng = random.Random(idx * 331 + 19)
        art = MOTIFS[motif](p, rng)
        svg = wrap_svg(p, idx + 20, art, "ATLAS PICKS", f"NO. {idx:02d} / {len(PICKS):02d} · L{2 if 'L2' in kicker else ('L3' if 'L3' in kicker else ('L4' if 'L4' in kicker else '1'))}", title, kicker)
        (OUT / f"{slug}.svg").write_text(svg, encoding="utf-8")
        manifest.append({"slug": slug, "file": f"{slug}.svg", "title": title, "kicker": kicker, "kind": "pick"})
    # Extra repo skills 82
    extras = json.loads((ROOT / "scripts" / "repo_extra.json").read_text(encoding="utf-8"))
    pal_names = list(PAL.keys())
    for idx, item in enumerate(extras, start=1):
        slug = item["slug"]
        # pick palette in a controlled, deterministic way
        p = PAL[pal_names[(idx * 3 + len(slug)) % len(pal_names)]]
        rng = random.Random(idx * 733 + len(slug) * 17)
        variant = (idx + len(slug)) % 6
        art = abstract_art(p, rng, variant)
        title = item["name"]
        origin_label = "MATT POCOCK / SKILLS" if item["origin"] == "matt" else "PSTACK / POTETO"
        svg = wrap_svg(p, idx + 60, art, "REPO INDEX", f"NO. {idx:02d} / {len(extras):02d}", title, origin_label, )
        (OUT / f"{slug}.svg").write_text(svg, encoding="utf-8")
        manifest.append({"slug": slug, "file": f"{slug}.svg", "title": title, "kicker": origin_label, "kind": "extra"})

    (ROOT / "public" / "covers-manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"generated {len(manifest)} svg covers -> {OUT}")


if __name__ == "__main__":
    main()

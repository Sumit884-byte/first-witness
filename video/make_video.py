"""First Witness — 90 s demo video. White throughout; the middle act is the real app.

    python video/make_video.py --preview <dir>     # stills
    python video/make_video.py                     # -> first-witness-demo.mp4
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import matplotlib.image as mpimg  # noqa: E402
import numpy as np  # noqa: E402
from narrated_video import (S, Scene, appear, count, heading, icon, main, panel,  # noqa: E402
                            pill, ptxt, stat_tile, theme, txt)

WIN = sorted((HERE / "win").glob("w*.jpg"))
_cache: dict = {}


def win_frame(f: float):
    """the screencast frame for progress f, cached one at a time"""
    if not WIN:
        return None
    idx = int(min(len(WIN) - 1, max(0, round(f * (len(WIN) - 1)))))
    if idx not in _cache:
        _cache.clear()
        _cache[idx] = mpimg.imread(str(WIN[idx]))
    return _cache[idx]


FIG_W, FIG_H = 1920.0, 1080.0
TOP, BOT = 0.90, 0.175          # keep clear of the caption band and the top pill


def _win_rect(img):
    """largest rect between BOT and TOP that keeps the window's own aspect"""
    ih, iw = img.shape[0], img.shape[1]
    h = TOP - BOT
    w = (h * FIG_H) * (iw / ih) / FIG_W
    if w > 0.80:                 # don't let it run to the edges
        w = 0.80
        h = (w * FIG_W) / (iw / ih) / FIG_H
    return ((1 - w) / 2, BOT + (TOP - BOT - h) / 2, w, h)


def screencast(fig, f, caption_pill=None, k=None):
    """the app window, centred, with a soft shadow behind it"""
    img = win_frame(f)
    if img is None:
        return
    x, y, w, h = _win_rect(img)
    pad = 0.006
    panel(fig, (x - pad, y - pad, w + 2 * pad, h + 2 * pad), radius=0.03, fc=theme.SURFACE, shadow=True)
    ax = fig.add_axes([x, y, w, h])
    ax.imshow(img, interpolation="bilinear", aspect="auto")
    ax.axis("off")
    if caption_pill:
        pill(fig, 0.5, 0.945, caption_pill, theme.BLUE, "clock", 19, k=k, ha="center")


# ------------------------------------------------------------------ scenes
def sc_hook(fig, i, f):
    heading(fig, "Acute stroke", "The window closes at home, not at the hospital")
    stat_tile(fig, (0.06, 0.26, 0.42, 0.48), f"{count(0, 56.9):.1f}%",
              "of 683 stroke patients reached\nhospital more than 4.5 hours\nafter symptoms began",
              "Indian J Med Res 2026 · 13 hospitals, West Bengal", theme.RED, "clock", k=0)
    stat_tile(fig, (0.52, 0.26, 0.42, 0.48), f"{count(1, 0):.0f}",
              "studies, of 48 reviewed, that\nasked the person who was\nactually in the room",
              "Healthcare 2026 · COM-B scoping review, ~257,000 people", theme.NAVY, "search", k=2)


def sc_title(fig, i, f):
    icon(fig, 0.5, 0.74, "heart-pulse", 46, theme.RED, k=0)
    txt(fig, 0.5, 0.56, "First Witness", 96, "extrabold", theme.INK, ha="center", k=0, delay=0.05)
    txt(fig, 0.5, 0.465, "A timed trainer for the relative who decides what happens first",
        29, "medium", theme.MUTED, ha="center", k=0, delay=0.15)
    pill(fig, 0.5, 0.30, "Educational simulation — not medical advice", theme.AMBER, "warning",
         18, k=0, delay=0.45, ha="center")


def sc_demo(fig, i, f):
    caps = {0: "8:10 pm — onset", 1: "the clock only moves forward",
            2: "+22 min — called family first", 3: "the evidence, inline",
            4: "say \u201cpossible stroke\u201d on the call", 5: "where the minutes went",
            6: "each minute attributed, with its DOI", 7: "print it, keep it by the phone"}
    screencast(fig, f, caps.get(i), k=i)


def sc_honest(fig, i, f):
    heading(fig, "Scientific accuracy", "What is measured, and what is modelled")
    p1 = panel(fig, (0.05, 0.30, 0.42, 0.46), k=0, accent=theme.GREEN)
    if p1 is not None:
        ptxt(p1, 0.06, 0.86, "MEASURED", 15, "bold", theme.GREEN)
        for j, s in enumerate(["Every odds ratio, CI and sample size", "quoted from the paper beside it.",
                               "", "aOR 11.01 — golden hour unknown",
                               "aOR 6.52 — another clinic first", "aOR 3.05 — no ambulance"]):
            ptxt(p1, 0.06, 0.70 - j * 0.115, s, 19 if j < 2 else 18,
                 "medium" if j < 2 else "mono", theme.INK if j < 2 else theme.MUTED)
    p2 = panel(fig, (0.53, 0.30, 0.42, 0.46), k=1, accent=theme.AMBER)
    if p2 is not None:
        ptxt(p2, 0.06, 0.86, "MODELLED", 15, "bold", theme.AMBER)
        for j, s in enumerate(["The minute costs are a teaching", "device, ordered to track those",
                               "ratios — and the app says so.", "",
                               "perfect run      54 min", "plausible wrong run   5 h 06"]):
            ptxt(p2, 0.06, 0.70 - j * 0.115, s, 19 if j < 3 else 18,
                 "medium" if j < 3 else "mono", theme.INK if j < 3 else theme.MUTED)


def sc_close(fig, i, f):
    txt(fig, 0.5, 0.62, "First Witness", 72, "extrabold", theme.INK, ha="center", k=0)
    txt(fig, 0.5, 0.52, "sumit884-byte.github.io/first-witness", 30, "mono", theme.BLUE, ha="center",
        k=0, delay=0.15)
    txt(fig, 0.5, 0.44, "github.com/Sumit884-byte/first-witness", 26, "mono", theme.MUTED, ha="center",
        k=0, delay=0.25)
    pill(fig, 0.5, 0.26, "Built for NeuroQuest 2026", theme.NAVY, "brain", 19, k=0, delay=0.4, ha="center")
    if appear(0, delay=0.55) > 0:
        txt(fig, 0.5, 0.15, "In India call 108 for an ambulance, or 112 for any emergency.",
            20, "medium", theme.RED, ha="center", k=0, delay=0.55)


SCENES = [
    Scene("hook", [
        S("Across thirteen hospitals in West Bengal, fifty-seven percent of stroke patients"),
        S("reached hospital more than four and a half hours after symptoms began. Too late to treat."),
        S("And a review of forty-eight studies found that not one had asked the person who was actually in the room.",
          "And a review of forty-eight studies found that not one had asked the person who was actually in the room."),
    ], sc_hook),

    Scene("title", [
        S("First Witness is a timed trainer for that person — the relative who decides what happens first."),
    ], sc_title),

    Scene("demo", [
        S("It is ten past eight in the evening. Your father's face has gone slack and his speech is slurred."),
        S("You choose what to do, and the clock only moves forward."),
        S("Call your brother first, and you have just spent twenty-two minutes."),
        S("Every choice answers back with the evidence behind it, so the cost is never a bare number."),
        S("Call an ambulance and say the words possible stroke, and the hospital starts preparing before you arrive."),
        S("At the end you do not get a score. You get an account of where every minute went,"),
        S("each one attributed to a published delay factor, with the paper and the D O I beside it."),
        S("It ends with a card you can print and keep where the phone is."),
    ], sc_demo, anim=True),

    Scene("honest", [
        S("The odds ratios are measured, and quoted from the papers."),
        S("The minute costs are a model, ordered to track those ratios — and the app tells you which is which."),
        S("That separation is on its own tab, because a learner who cannot tell the two apart has learned the wrong thing."),
    ], sc_honest),

    Scene("close", [
        S("Fifty-four minutes if you get it right. Five hours if you do what most households do."),
        S("The code and the live demo are on GitHub."),
    ], sc_close),
]

if __name__ == "__main__":
    main(SCENES, out=str(HERE.parent / "first-witness-demo.mp4"), target_s=90)

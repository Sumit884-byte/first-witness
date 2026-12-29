"""First Witness — ~2:55 demo video. White throughout; the demo acts are the real app.

    python video/make_video.py --preview <dir>     # stills
    python video/make_video.py                     # -> first-witness-demo.mp4
"""
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))

import matplotlib.image as mpimg  # noqa: E402
from narrated_video import (S, Scene, appear, code_box, count, heading, icon, main, panel,  # noqa: E402
                            pill, ptxt, stat_tile, theme, txt)

WIN = sorted((HERE / "win").glob("w*.jpg"))
MARKS = json.loads((HERE / "marks.json").read_text()) if (HERE / "marks.json").exists() else {}
_cache: dict = {}

FIG_W, FIG_H = 1920.0, 1080.0
TOP, BOT = 0.90, 0.175


def seg(name, nxt):
    """frame range of a captured segment"""
    lo = MARKS.get(name, 0)
    hi = MARKS.get(nxt, len(WIN))
    return lo, max(lo + 1, hi)


def win_frame(f, rng):
    if not WIN:
        return None
    lo, hi = rng
    idx = int(min(hi - 1, max(lo, lo + round(f * (hi - lo - 1)))))
    if idx not in _cache:
        _cache.clear()
        _cache[idx] = mpimg.imread(str(WIN[idx]))
    return _cache[idx]


def _win_rect(img):
    ih, iw = img.shape[0], img.shape[1]
    h = TOP - BOT
    w = (h * FIG_H) * (iw / ih) / FIG_W
    if w > 0.80:
        w = 0.80
        h = (w * FIG_W) / (iw / ih) / FIG_H
    return ((1 - w) / 2, BOT + (TOP - BOT - h) / 2, w, h)


def screencast(fig, f, rng, caption_pill=None, k=None):
    img = win_frame(f, rng)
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


# ------------------------------------------------------------------ drawn scenes
def sc_hook(fig, i, f):
    heading(fig, "Acute stroke", "The window closes at home, not at the hospital")
    stat_tile(fig, (0.06, 0.26, 0.42, 0.48), f"{count(0, 56.9):.1f}%",
              "of 683 stroke patients reached\nhospital more than 4.5 hours\nafter symptoms began",
              "Indian J Med Res 2026 · 13 hospitals, West Bengal", theme.RED, "clock", k=0)
    if appear(2) > 0:
        stat_tile(fig, (0.52, 0.26, 0.42, 0.48), "at home",
                  "is where the decisions that\ncost those hours were made —\nby a relative, not a clinician",
                  "Adjusted odds ratios, same study", theme.NAVY, "hospital", k=2)


def sc_gap(fig, i, f):
    heading(fig, "The gap", "Nobody has asked the person in the room")
    p = panel(fig, (0.06, 0.24, 0.88, 0.50), k=0)
    if p is not None:
        ptxt(p, 0.5, 0.78, "48 studies   ·   ~257,000 people   ·   20+ countries", 30, "semibold",
             theme.INK, ha="center")
        ptxt(p, 0.5, 0.50, "0", 86, "extrabold", theme.RED, ha="center")
        ptxt(p, 0.5, 0.26, "recruited an actual first witness", 28, "medium", theme.MUTED, ha="center")
        ptxt(p, 0.5, 0.10, "Healthcare 2026 · COM-B scoping review · doi:10.3390/healthcare14132000",
             15, "regular", theme.MUTED, ha="center")


def sc_title(fig, i, f):
    icon(fig, 0.5, 0.74, "heart-pulse", 46, theme.RED, k=0)
    txt(fig, 0.5, 0.56, "First Witness", 96, "extrabold", theme.INK, ha="center", k=0, delay=0.05)
    txt(fig, 0.5, 0.465, "A timed trainer for the relative who decides what happens first",
        29, "medium", theme.MUTED, ha="center", k=0, delay=0.15)
    pill(fig, 0.5, 0.30, "Educational simulation — not medical advice", theme.AMBER, "warning",
         18, k=0, delay=0.45, ha="center")


def sc_honest(fig, i, f):
    heading(fig, "Scientific accuracy", "What is measured, and what is modelled")
    p1 = panel(fig, (0.05, 0.28, 0.42, 0.48), k=0, accent=theme.GREEN)
    if p1 is not None:
        ptxt(p1, 0.06, 0.87, "MEASURED", 15, "bold", theme.GREEN)
        for j, s in enumerate(["Every odds ratio, CI and sample", "size quoted from its paper.", "",
                               "aOR 11.01  golden hour unknown",
                               "aOR  6.52  another clinic first", "aOR  3.05  no ambulance"]):
            ptxt(p1, 0.06, 0.71 - j * 0.112, s, 19 if j < 2 else 18,
                 "medium" if j < 2 else "mono", theme.INK if j < 2 else theme.MUTED)
    p2 = panel(fig, (0.53, 0.28, 0.42, 0.48), k=1, accent=theme.AMBER)
    if p2 is not None:
        ptxt(p2, 0.06, 0.87, "MODELLED", 15, "bold", theme.AMBER)
        for j, s in enumerate(["The minute costs are a teaching", "device, ordered to track those",
                               "ratios — and the app says so.", "",
                               "perfect run            54 min", "plausible wrong run   5 h 06"]):
            ptxt(p2, 0.06, 0.71 - j * 0.112, s, 19 if j < 3 else 18,
                 "medium" if j < 3 else "mono", theme.INK if j < 3 else theme.MUTED)


def sc_build(fig, i, f):
    heading(fig, "How it is built", "Four files, and one structural rule")
    code_box(fig, ["evidence.js   every source and published effect size",
                   "scenario.js   scenes - each option names a FACTOR KEY",
                   "app.js        clock, ledger, views",
                   "index.html    the page and the printable card",
                   "",
                   "$ python3 -m http.server     # no build step"],
             rect=(0.08, 0.30, 0.58, 0.44), size=19, k=0)
    if appear(1) > 0:
        p = panel(fig, (0.70, 0.30, 0.25, 0.44), k=1, accent=theme.GREEN)
        if p is not None:
            ptxt(p, 0.08, 0.84, "WHY", 15, "bold", theme.GREEN)
            for j, s in enumerate(["Scenes carry no", "citations — factors do.", "",
                                   "So a scene cannot", "claim an effect that", "no paper backs."]):
                ptxt(p, 0.08, 0.66 - j * 0.105, s, 18, "medium",
                     theme.MUTED if j < 3 else theme.INK)


def sc_limits(fig, i, f):
    heading(fig, "Limits", "What it is not, and what comes next")
    p1 = panel(fig, (0.05, 0.30, 0.42, 0.46), k=0, accent=theme.RED)
    if p1 is not None:
        ptxt(p1, 0.06, 0.86, "IT CANNOT", 15, "bold", theme.RED)
        for j, s in enumerate(["diagnose anyone",
                               "tell you whether a real person",
                               "is having a stroke",
                               "replace a call to 108 or 112"]):
            ptxt(p1, 0.06, 0.68 - j * 0.14, s, 20, "medium", theme.INK)
    p2 = panel(fig, (0.53, 0.30, 0.42, 0.46), k=1, accent=theme.BLUE)
    if p2 is not None:
        ptxt(p2, 0.06, 0.86, "NEXT", 15, "bold", theme.BLUE)
        for j, s in enumerate(["Hindi and Marathi — the card is",
                               "useless in English to the homes",
                               "that need it most",
                               "A wake-up stroke variant (aOR 2.06)"]):
            ptxt(p2, 0.06, 0.68 - j * 0.14, s, 20, "medium", theme.INK)


def sc_close(fig, i, f):
    txt(fig, 0.5, 0.64, "First Witness", 72, "extrabold", theme.INK, ha="center", k=0)
    txt(fig, 0.5, 0.54, "sumit884-byte.github.io/first-witness", 30, "mono", theme.BLUE, ha="center",
        k=0, delay=0.15)
    txt(fig, 0.5, 0.46, "github.com/Sumit884-byte/first-witness", 26, "mono", theme.MUTED, ha="center",
        k=0, delay=0.25)
    pill(fig, 0.5, 0.29, "Built for NeuroQuest 2026", theme.NAVY, "brain", 19, k=0, delay=0.4, ha="center")
    if appear(1) > 0:
        txt(fig, 0.5, 0.16, "In India call 108 for an ambulance, or 112 for any emergency.",
            21, "medium", theme.RED, ha="center", k=1)


# ------------------------------------------------------------------ footage scenes
def sc_open(fig, i, f):
    screencast(fig, f, seg("intro", "decide"), {0: "the scene, before anything happens"}.get(i), k=i)


def sc_decide(fig, i, f):
    screencast(fig, f, seg("decide", "ambulance"),
               {0: "8:10 pm — onset", 1: "four options, no good instincts",
                2: "+22 min — called family first", 3: "the clock never pauses"}.get(i), k=i)


def sc_right(fig, i, f):
    screencast(fig, f, seg("ambulance", "destination"),
               {0: "the evidence, inline", 1: "say \u201cpossible stroke\u201d on the call",
                2: "last known well — the decisive fact"}.get(i), k=i)


def sc_ledger(fig, i, f):
    screencast(fig, f, seg("destination", "evidence"),
               {0: "the wrong hospital costs the window", 1: "no score — an account",
                2: "fixed travel vs. your decisions", 3: "argue with it, don't trust it"}.get(i), k=i)


def sc_evid(fig, i, f):
    screencast(fig, f, seg("evidence", "card"),
               {0: "every factor opens onto its paper", 1: "odds ratios, quoted",
                2: "six papers, all open access"}.get(i), k=i)


def sc_card(fig, i, f):
    screencast(fig, f, seg("card", "end"),
               {0: "print it, keep it by the phone", 1: "fill the blanks tonight"}.get(i), k=i)


SCENES = [
    Scene("hook", [
        S("Across thirteen hospitals in West Bengal, fifty-seven percent of stroke patients"),
        S("reached hospital more than four and a half hours after symptoms began. Too late to treat."),
        S("The decisions that cost those hours were not clinical. They were made at home, by a relative."),
    ], sc_hook),

    Scene("gap", [
        S("A review of forty-eight studies, covering about two hundred and fifty-seven thousand people, "
          "asked what shapes that first response."),
        S("Not one had recruited an actual first witness. The person who decides has never been studied directly."),
    ], sc_gap),

    Scene("title", [
        S("First Witness is a timed trainer for that person, and its clock only ever moves forward."),
    ], sc_title),

    Scene("open", [
        S("It opens on an ordinary evening, with the three numbers that make the case."),
    ], sc_open, anim=True),

    Scene("decide", [
        S("It is ten past eight. Your father's face has gone slack and his speech is slurred."),
        S("You get four options, and no good instinct to fall back on."),
        S("Call your brother first — the most natural thing in the world — and you have spent twenty-two minutes."),
        S("Nothing resets, and the clock does not pause while you think it over."),
    ], sc_decide, anim=True),

    Scene("right", [
        S("Every choice answers back with the evidence behind it, so a cost is never a bare number."),
        S("Call an ambulance and say the words possible stroke, and the hospital starts preparing before you arrive."),
        S("Write down when he was last completely normal. That one fact decides whether treatment is possible at all."),
    ], sc_right, anim=True),

    Scene("ledger", [
        S("Pick the nearest hospital over the one with a scanner, and you arrive somewhere that cannot treat him."),
        S("At the end there is no score. There is an account of where every minute went."),
        S("Dispatch and travel you could not change. The rest came from decisions, each one attributable."),
        S("Every line names the factor behind it, so you can argue with the number instead of trusting it."),
    ], sc_ledger, anim=True),

    Scene("evid", [
        S("Each factor opens onto its source — the paper, the journal, the D O I and the P M I D."),
        S("Adjusted odds ratio eleven for not knowing the golden hour. Six point five for a detour through another clinic."),
        S("Six papers underpin it, every one of them open access, so you can check the claim yourself."),
    ], sc_evid, anim=True),

    Scene("card", [
        S("It ends with a card you can print and keep where the phone is."),
        S("F A S T, the numbers to call, the sentence to say, and blanks to fill in tonight rather than at ten past eight."),
    ], sc_card, anim=True),

    Scene("honest", [
        S("The odds ratios are measured, quoted from the papers beside them."),
        S("The minute costs are a model, ordered so they track those ratios — and the app says so on its own tab."),
        S("Even the windows on the clock — sixty minutes, three hours, four and a half — are published thresholds, not design choices."),
    ], sc_honest),

    Scene("build", [
        S("Underneath it is four files of plain JavaScript. No framework, no backend, no build step."),
        S("Scenes name a factor key, never a source. A scene cannot claim an effect that no paper backs."),
    ], sc_build),

    Scene("limits", [
        S("It cannot diagnose anyone, and the scenario is one household in one city."),
        S("Next is Hindi and Marathi, because in English the card is useless to the homes that need it most."),
    ], sc_limits),

    Scene("close", [
        S("Fifty-four minutes if you get it right. Five hours if you do what most households do."),
        S("The code and the live demo are on GitHub. Built for NeuroQuest."),
    ], sc_close),
]

if __name__ == "__main__":
    main(SCENES, out=str(HERE.parent / "first-witness-demo.mp4"), target_s=175)

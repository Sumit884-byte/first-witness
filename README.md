# First Witness

**A timed stroke-recognition trainer for the person who is standing in the room.**

Submitted to NeuroQuest — Exploring the Science of the Mind (2026).

---

## The problem

Across 13 hospitals in West Bengal, **389 of 683 stroke patients (56.9%) reached hospital more than 4.5 hours after their symptoms began** — past the window for clot-busting treatment.<sup>1</sup> The factors that put them there were not clinical. They were decisions made in a living room by a relative:

| What happened at home | Adjusted odds of arriving >4.5 h late |
|---|---|
| Nobody knew stroke has a golden hour | **11.01** (95% CI 4.29–28.26) |
| Patient was alone at onset | **11.33** (95% CI 4.65–27.59) |
| The family went to another clinic or doctor first | **6.52** (95% CI 4.21–10.12) |
| They travelled by public transport, not ambulance | **3.05** (95% CI 1.42–6.55) |
| Symptoms began at night | **1.81** (95% CI 1.16–2.82) |

A scoping review of 48 studies covering roughly 257,000 people found something sharper still: **not one of them recruited actual first witnesses.**<sup>3</sup> The people who make the decision that decides the outcome have never been studied directly. Stroke education is aimed at patients and at the general public; the moment it needs to change belongs to a frightened relative with a phone in their hand.

Public stroke education teaches FAST, and FAST is good. What it does not do is show you the *cost* of the thing you will actually do instead.

## What this is

A five-decision scenario played against a clock that only moves forward. Your father has a stroke at 8:10 in the evening. You decide what to do first, who to call, what to do while waiting, which hospital, and what to say at the desk.

At the end you get an **itemised ledger**: how many minutes each choice cost, and which published delay factor it belongs to, with the paper and DOI beside it. Not a score out of ten — an account of where the time went.

It ends with a printable emergency card: FAST, the two numbers to call, the sentence to say on the phone, what to do and what never to do, and blanks for the things you should fill in tonight rather than at 8:10 pm — which nearby hospital has a CT scanner, your address as you would read it aloud, the medicines in the house.

## Screenshots

**The scenario.** A decision, its cost, and the evidence behind it — shown the moment you choose.

![The scenario mid-decision](screenshots/1-scenario.png)

**The ledger.** Not a score: an account. Every minute attributed to a published delay factor, with the paper and DOI beside it.

![The delay ledger](screenshots/2-ledger.png)

**The evidence tab.** What is measured and what is modelled, stated side by side, followed by every factor and its published effect.

![The evidence tab](screenshots/3-evidence.png)

**The emergency card.** The takeaway, built to be printed and put where the phone is.

![The printable emergency card](screenshots/4-emergency-card.png)

## What makes it different

Every other approach to this problem teaches **recognition**. This one measures **delay**, which is the part that actually kills people, and attributes each minute to a factor with a published effect size. The design target is the gap the COM-B review names: capability, opportunity and motivation all fail at once in that room, and a trainer that only teaches capability leaves the other two untouched.

## Scientific accuracy

The project separates, explicitly and in the interface itself (Evidence tab), what is measured from what is modelled:

- **Measured.** Every odds ratio, confidence interval and percentage is quoted from the paper named next to it. The 4.5-hour cut-off is the definition of prehospital delay used in the eastern India study. The clinical advice follows the FAST / FAST BEE literature.
- **Modelled.** The minute cost charged for each choice is a teaching device. No study reports that calling your brother costs 22 minutes. Minutes were assigned so their *ordering and rough magnitude* track the published odds ratios — the two strongest factors carry the largest costs — and so that a perfect run lands at 54 minutes, just inside the golden hour. Travel times assume an urban Indian household 12 km from a district hospital. They are not a routing engine.

This distinction is on the Evidence tab in the app, not buried in a README, because a learner who cannot tell the two apart has learned the wrong thing.

**This is educational material. It does not diagnose, and nothing in it should ever delay a real call to 108 or 112.**

## References

1. Indian Journal of Medical Research. *Factors associated with prehospital delay in stroke: A multicentre study from eastern India.* Indian J Med Res, Sep 2026. 683 patients, 13 hospitals, West Bengal, Mar–May 2024. [doi:10.25259/ijmr_285_2026](https://doi.org/10.25259/ijmr_285_2026) · PMID 42690856
2. Journal of the Association of Physicians of India. *A Study on Prehospital Factors Determining the Timely Arrival for Thrombolysis among Patients Presenting with Acute Ischemic Stroke at a Tertiary Care Center in South India.* J Assoc Physicians India, Jul 2026. [doi:10.59556/japi.74.1582](https://doi.org/10.59556/japi.74.1582) · PMID 42543956
3. Healthcare (Basel). *Behavioral Determinants Potentially Relevant to First-Witness Responses in Prehospital Stroke Care: A COM-B-Based Scoping Review.* Healthcare, Jul 2026. 48 studies, ~257,000 participants. [doi:10.3390/healthcare14132000](https://doi.org/10.3390/healthcare14132000) · PMID 42451010
4. CNS Neuroscience & Therapeutics. *FAST BEE (Keeping FAST First): A Public Stroke Education Design to Drive EMS Activation.* CNS Neurosci Ther, Jul 2026. [doi:10.1002/cns.71003](https://doi.org/10.1002/cns.71003) · PMID 42366849
5. International Journal of Public Health. *Incentivizing accredited social health activists to reduce prehospital delay in stroke.* Int J Public Health, Nov 2026. 60% vs 30.6% arrived within 3 h. [doi:10.3389/ijph.2026.1609669](https://doi.org/10.3389/ijph.2026.1609669) · PMID 43177906
6. BMC Neurology. *Evaluating the timeliness of care: delayed presentation and its predictors among patients with ischemic stroke at a tertiary care hospital in Northern Ethiopia.* BMC Neurol, Sep 2026. 71% presented after 4.5 h; median 12 h. [doi:10.1186/s12883-026-05419-x](https://doi.org/10.1186/s12883-026-05419-x) · PMID 43229051

## Running it

No build step, no dependencies, no backend. It is three files of vanilla JavaScript using ES modules, so it needs to be served rather than opened from disk:

```bash
python3 -m http.server 8777
```

Then open `http://127.0.0.1:8777/`.

```
index.html        the page, the scenario view, the evidence view, the printable card
css/app.css       all styling, including the print stylesheet for the card
js/evidence.js    every source, every published effect size, and the calibration note
js/scenario.js    the scene: five decisions, their costs, and which factor each maps to
js/app.js         clock, scene engine, ledger, views
```

`evidence.js` is deliberately separate from `scenario.js`: the scenario names factor keys, and the factor table owns the citation. A scene cannot claim an effect that no source backs, because scenes do not carry sources — factors do.

## AI disclosure

Claude (Anthropic) was used throughout: to search Europe PMC and retrieve the source abstracts, to survey the competing projects in the field, and to write the code and prose in this repository. All six cited papers were retrieved from Europe PMC and their reported figures read from the abstracts directly rather than recalled — the odds ratios, confidence intervals, sample sizes and DOIs above are transcribed from those records. The separation of measured from modelled values exists because an AI-assisted build of this kind can otherwise produce plausible numbers with no provenance, which for a scientific-accuracy criterion is the failure mode that matters.

## Licence

MIT.

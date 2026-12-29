/* evidence.js — every number this trainer uses, with its source.
   Nothing in the delay model is invented at runtime: each option in scenario.js
   names a key from DELAY_FACTORS, and each key names a source in SOURCES. */

export const SOURCES = {
  ijmr2026: {
    tag: 'IJMR 2026',
    authors: 'Indian Journal of Medical Research',
    title: 'Factors associated with prehospital delay in stroke: A multicentre study from eastern India',
    detail: '683 patients, 13 hospitals, West Bengal, Mar–May 2024',
    journal: 'Indian J Med Res, Sep 2026',
    doi: '10.25259/ijmr_285_2026',
    pmid: '42690856',
    url: 'https://doi.org/10.25259/ijmr_285_2026'
  },
  japi2026: {
    tag: 'JAPI 2026',
    authors: 'Journal of the Association of Physicians of India',
    title: 'A Study on Prehospital Factors Determining the Timely Arrival for Thrombolysis among Patients Presenting with Acute Ischemic Stroke at a Tertiary Care Center in South India',
    detail: '212 participants, Government Stanley Medical College, Chennai',
    journal: 'J Assoc Physicians India, Jul 2026',
    doi: '10.59556/japi.74.1582',
    pmid: '42543956',
    url: 'https://doi.org/10.59556/japi.74.1582'
  },
  comb2026: {
    tag: 'COM-B review 2026',
    authors: 'Healthcare (Basel)',
    title: 'Behavioral Determinants Potentially Relevant to First-Witness Responses in Prehospital Stroke Care: A COM-B-Based Scoping Review',
    detail: '48 studies, ~257,000 participants, >20 countries, 2019–2024',
    journal: 'Healthcare (Basel), Jul 2026',
    doi: '10.3390/healthcare14132000',
    pmid: '42451010',
    url: 'https://doi.org/10.3390/healthcare14132000'
  },
  fastbee2026: {
    tag: 'FAST BEE 2026',
    authors: 'CNS Neuroscience & Therapeutics',
    title: 'FAST BEE (Keeping FAST First): A Public Stroke Education Design to Drive EMS Activation',
    detail: 'Why FAST is kept first and why the call to EMS is repeated inside the mnemonic',
    journal: 'CNS Neurosci Ther, Jul 2026',
    doi: '10.1002/cns.71003',
    pmid: '42366849',
    url: 'https://doi.org/10.1002/cns.71003'
  },
  asha2026: {
    tag: 'ASHA trial 2026',
    authors: 'International Journal of Public Health',
    title: 'Incentivizing accredited social health activists to reduce prehospital delay in stroke',
    detail: 'Quasi-experimental pilot, Diamond Harbour, West Bengal, Dec 2024 – May 2025: 60% vs 30.6% arrived within 3 h',
    journal: 'Int J Public Health, Nov 2026',
    doi: '10.3389/ijph.2026.1609669',
    pmid: '43177906',
    url: 'https://doi.org/10.3389/ijph.2026.1609669'
  },
  gondar2026: {
    tag: 'Gondar 2026',
    authors: 'BMC Neurology',
    title: 'Evaluating the timeliness of care: delayed presentation and its predictors among patients with ischemic stroke at a tertiary care hospital in Northern Ethiopia',
    detail: '200 patients; 71% presented after 4.5 h; median 12 h',
    journal: 'BMC Neurol, Sep 2026',
    doi: '10.1186/s12883-026-05419-x',
    pmid: '43229051',
    url: 'https://doi.org/10.1186/s12883-026-05419-x'
  }
};

/* Each factor carries the published effect (an adjusted odds ratio for arriving
   later than 4.5 h, or a reported frequency) and the minute cost this trainer
   charges for it. The ORs are data. The minutes are a teaching model — see
   calibration() below for exactly how they were set and what they are not. */
export const DELAY_FACTORS = {
  notRecognised: {
    label: 'Signs not recognised as a stroke',
    effect: 'aOR 11.01 (95% CI 4.29–28.26) for arriving >4.5 h when the “golden hour of stroke” is not known',
    source: 'ijmr2026',
    extra: 'Unawareness of the benefits of timely arrival was the single most common delay factor reported (48.7%).',
    extraSource: 'japi2026'
  },
  waitAndSee: {
    label: 'Waited to see if it would pass',
    effect: 'Weak urgency perception and delayed decision-making are among the most frequently coded barriers; physical opportunity (24.6%) and psychological capability (19.4%) dominate the COM-B map',
    source: 'comb2026'
  },
  calledRelatives: {
    label: 'Called family before calling for help',
    effect: 'Seeking lay advice first sits in the reflective-motivation domain of first-witness delay (22/134 codings, 16.4%)',
    source: 'comb2026'
  },
  otherFacility: {
    label: 'Went to another clinic or doctor first',
    effect: 'aOR 6.52 (95% CI 4.21–10.12) for arriving >4.5 h after visiting another treatment facility',
    source: 'ijmr2026'
  },
  familyDoctor: {
    label: 'Phoned the family doctor first',
    effect: 'Same referral detour as above: aOR 6.52 (95% CI 4.21–10.12)',
    source: 'ijmr2026'
  },
  publicTransport: {
    label: 'Travelled by public or private transport, not ambulance',
    effect: 'aOR 3.05 (95% CI 1.42–6.55) for public transport; non-vehicle transport was also a predictor of delay in Gondar',
    source: 'ijmr2026',
    extraSource: 'gondar2026'
  },
  wrongHospital: {
    label: 'Taken to a hospital that cannot thrombolyse',
    effect: 'Arriving in time is not enough: of 60 patients who arrived within the window, 13 still did not receive thrombolysis',
    source: 'japi2026'
  },
  nightOnset: {
    label: 'Symptoms began at night',
    effect: 'aOR 1.81 (95% CI 1.16–2.82) for arriving >4.5 h with night-time onset',
    source: 'ijmr2026'
  },
  distance: {
    label: 'More than 15 km from the hospital',
    effect: 'aOR 2.55 (95% CI 1.56–4.16) for arriving >4.5 h beyond 15 km',
    source: 'ijmr2026'
  },
  alone: {
    label: 'No one with the patient at onset',
    effect: 'aOR 11.33 (95% CI 4.65–27.59) for arriving >4.5 h when alone at symptom onset',
    source: 'ijmr2026'
  },
  oralIntake: {
    label: 'Given food, water or medicine by mouth',
    effect: 'Not a delay factor in these studies — a swallowing-safety hazard. Charged no minutes here; flagged instead.',
    source: 'comb2026'
  }
};

/* Clinical time windows. */
export const WINDOWS = [
  { mins: 60,  name: 'Golden hour',            note: 'Earliest treatment, best expected outcome.' },
  { mins: 180, name: '3-hour window',          note: 'The ASHA-escort trial measured arrival within 3 h as its primary target.', source: 'asha2026' },
  { mins: 270, name: '4.5-hour thrombolysis window', note: 'Arrival beyond 4.5 h from onset is the definition of prehospital delay used in the eastern India study.', source: 'ijmr2026' }
];

export function calibration() {
  return {
    whatIsReal: [
      'Every adjusted odds ratio, confidence interval and percentage shown in this trainer is quoted from the paper named beside it.',
      'The 4.5-hour cut-off is the definition of prehospital delay used by the eastern India multicentre study (56.9% of 683 patients arrived later than this).',
      'The clinical advice — recognise, call an ambulance, note the onset time, do not give anything by mouth, go to a stroke-ready hospital — follows the FAST/FAST BEE literature.'
    ],
    whatIsModelled: [
      'The minute cost charged for each choice is a teaching model, not a measured quantity. No published study reports "calling your brother costs 22 minutes".',
      'Minutes were assigned so that the ordering and rough magnitude of the costs track the published odds ratios: the heaviest costs belong to the two strongest modifiable factors in the eastern India data — not recognising the emergency (aOR 11.01) and detouring through another clinic or doctor (aOR 6.52) — and lighter ones to weaker factors such as travelling by private transport (aOR 3.05).',
      'The range was set so that both ends of the published reality are reachable: a perfect run arrives at 54 minutes, inside the golden hour, and a run of consistently plausible wrong choices arrives at 5 hours 6 minutes, past the 4.5-hour window that 56.9% of patients in that study fell outside.',
      'Dispatch and travel are fixed at 45 minutes (11 for the ambulance to reach the house, 34 for loading and the run). A perfect set of decisions adds 9 minutes on top, so the fastest possible run reaches the door at 54 minutes — just inside the golden hour. Every other run is read against that floor.',
      'Travel times assume an urban Indian household about 12 km from a district hospital. They are not a routing engine and not specific to any city.'
    ],
    notClinical: 'This is an educational simulation. It does not diagnose, it cannot tell you whether a real person is having a stroke, and nothing in it should delay a real call to 108 or 112.'
  };
}

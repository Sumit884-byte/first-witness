/* scenario.js — the scene. One household, one evening, five decisions.
   Each option: mins (added to the clock), factor (key in DELAY_FACTORS, or null
   when the choice costs nothing), verdict, and what the learner is told after. */

export const SCENARIO = {
  id: 'evening-living-room',
  patient: 'your father, 61',
  place: 'the living room, about 12 km from the district hospital',
  onset: { h: 20, m: 10 },           // 8:10 pm — night onset is itself a delay factor
  baselineTravel: 34,                 // ambulance dispatch + loading + run, minutes
  ambulanceDispatch: 11,
  opening:
    'It is 8:10 in the evening. Your father, 61, is watching the news. ' +
    'Mid-sentence he stops. The right side of his mouth has gone slack and the ' +
    'tea in his right hand tips onto the arm of the chair. He looks at you and ' +
    'says something you cannot make out.',

  scenes: [
    {
      id: 'first-move',
      clockNote: 'Nothing has happened yet. The damage has started.',
      prompt: 'What do you do first?',
      body:
        'He is awake and looking at you. He has not fallen. In a minute or two he ' +
        'may seem a little better, which is the most dangerous thing about this moment.',
      options: [
        {
          id: 'fast',
          text: 'Ask him to smile, raise both arms, and repeat one sentence',
          mins: 2,
          factor: null,
          verdict: 'good',
          feedback:
            'This is FAST — Face, Arm, Speech, Time. Thirty seconds of checking is ' +
            'what turns "something is wrong" into "this is a stroke, call now". ' +
            'The mnemonic keeps FAST first precisely so the common signs are the ' +
            'ones recalled under pressure.',
          cite: 'fastbee2026'
        },
        {
          id: 'water',
          text: 'Get him a glass of water and help him sit back',
          mins: 14,
          factor: 'oralIntake',
          verdict: 'bad',
          feedback:
            'A stroke can take away the swallow reflex before anything else is obvious. ' +
            'Water can go into the lungs. It also reframes the moment as a fainting ' +
            'spell, which is how the next twenty minutes get lost.',
          cite: 'comb2026',
          hazard: 'Nothing by mouth — no water, no food, no tablets.'
        },
        {
          id: 'relatives',
          text: 'Call your brother in Pune — he will know what to do',
          mins: 22,
          factor: 'calledRelatives',
          verdict: 'bad',
          feedback:
            'The instinct to consult family first is one of the best-documented ' +
            'first-witness behaviours, and one of the most expensive. Your brother ' +
            'is 700 km away and will tell you to call an ambulance.',
          cite: 'comb2026'
        },
        {
          id: 'wait',
          text: 'Wait a few minutes — he may be overtired',
          mins: 48,
          factor: 'waitAndSee',
          verdict: 'bad',
          feedback:
            'Waiting is the default when urgency is not felt, and symptoms that ' +
            'ease slightly reinforce it. Not knowing that stroke has a golden hour ' +
            'carried an adjusted odds ratio of 11.01 for arriving beyond 4.5 hours.',
          cite: 'ijmr2026'
        }
      ]
    },

    {
      id: 'call',
      clockNote: 'He cannot hold his right arm up. His speech is slurred. It is a stroke until proven otherwise.',
      prompt: 'Who do you contact?',
      body:
        'You now know what you are looking at. Everything from here is about how ' +
        'fast he reaches a hospital that can actually treat him.',
      options: [
        {
          id: 'ambulance',
          text: 'Call 108 for an ambulance and say the words "possible stroke"',
          mins: 1,
          factor: null,
          verdict: 'good',
          feedback:
            'Saying "possible stroke" on the call is what starts the hospital ' +
            'preparing before you arrive. An ambulance is not just transport — it ' +
            'is pre-notification. The newer mnemonic repeats the call to emergency ' +
            'services inside itself for exactly this reason.',
          cite: 'fastbee2026'
        },
        {
          id: 'drive',
          text: 'Put him in the car and drive — it will be faster',
          mins: 19,
          factor: 'publicTransport',
          verdict: 'bad',
          feedback:
            'It often is faster to the door, and still worse overall: no ' +
            'pre-notification, no monitoring, and you will drive to the nearest ' +
            'hospital rather than the right one. Not arriving by ambulance carried ' +
            'an adjusted odds ratio of 3.05 for late arrival.',
          cite: 'ijmr2026'
        },
        {
          id: 'doctor',
          text: 'Phone the family doctor and ask what to do',
          mins: 55,
          factor: 'familyDoctor',
          verdict: 'bad',
          feedback:
            'The detour through another provider is the second strongest delay ' +
            'factor in the eastern India data — adjusted odds ratio 6.52 for ' +
            'arriving beyond 4.5 hours. He will tell you to go to hospital, 37 ' +
            'minutes from now.',
          cite: 'ijmr2026'
        },
        {
          id: 'clinic',
          text: 'Take him to the clinic at the end of the road',
          mins: 88,
          factor: 'otherFacility',
          verdict: 'bad',
          feedback:
            'The clinic has no CT scanner, so it cannot tell a clot from a bleed, ' +
            'so it cannot treat him. You will arrive at the real hospital having ' +
            'spent the window in a waiting room. aOR 6.52.',
          cite: 'ijmr2026'
        }
      ]
    },

    {
      id: 'while-waiting',
      clockNote: 'The ambulance is on its way. You have a few minutes and they are not idle minutes.',
      prompt: 'What do you do while you wait?',
      body:
        'The first question the doctor will ask is the one you can answer right ' +
        'now and will not be able to answer in an hour.',
      options: [
        {
          id: 'note-time',
          text: 'Write down the exact time he was last completely normal, and bag his medicines',
          mins: 0,
          factor: null,
          verdict: 'good',
          feedback:
            'Last-known-well time decides whether he is eligible for clot-busting ' +
            'treatment at all. "Sometime after dinner" is not an answer a doctor ' +
            'can thrombolyse on. Blood thinners in his medicine box change the ' +
            'decision too — bring the strips.',
          cite: 'japi2026'
        },
        {
          id: 'aspirin',
          text: 'Give him an aspirin from the cupboard',
          mins: 5,
          factor: 'oralIntake',
          verdict: 'bad',
          feedback:
            'About one stroke in five is a bleed, and nobody can tell which without ' +
            'a scan. Aspirin before the CT can make a haemorrhage worse, and he may ' +
            'not be able to swallow it safely.',
          cite: 'comb2026',
          hazard: 'No aspirin, no tablets, nothing by mouth before the scan.'
        },
        {
          id: 'walk',
          text: 'Walk him around to get the circulation going',
          mins: 9,
          factor: 'oralIntake',
          verdict: 'bad',
          feedback:
            'Circulation is not the problem; a blocked or burst vessel is. Walking ' +
            'risks a fall on a side he cannot feel. Lie him down on his side with ' +
            'his head slightly raised and leave him there.',
          cite: 'comb2026'
        },
        {
          id: 'pack',
          text: 'Pack an overnight bag and lock up the house properly',
          mins: 16,
          factor: 'waitAndSee',
          verdict: 'bad',
          feedback:
            'Entirely reasonable and entirely wrong tonight. Someone else can bring ' +
            'a bag in the morning. The ambulance will not wait and the clock does ' +
            'not pause for the house keys.',
          cite: 'comb2026'
        }
      ]
    },

    {
      id: 'destination',
      clockNote: 'The paramedic asks you where to go.',
      prompt: 'Which hospital?',
      body:
        'There is a nursing home four kilometres away, a general hospital nine ' +
        'kilometres away, and a hospital with a CT scanner and a stroke unit ' +
        'twelve kilometres away.',
      options: [
        {
          id: 'stroke-ready',
          text: 'The stroke-ready hospital, 12 km — it has a CT scanner and can thrombolyse',
          mins: 6,
          factor: null,
          verdict: 'good',
          feedback:
            'Six extra minutes on the road to reach a hospital that can actually ' +
            'treat him. Of 60 patients who did arrive inside the window in the ' +
            'Chennai study, 13 still went untreated — arriving in time at the ' +
            'wrong place is its own failure mode.',
          cite: 'japi2026'
        },
        {
          id: 'nearest',
          text: 'The nearest hospital, 4 km — get him seen by anyone, fast',
          mins: 41,
          factor: 'wrongHospital',
          verdict: 'bad',
          feedback:
            'You will arrive quickly and then be transferred, with the transfer ' +
            'arranged from a standing start. The minutes saved on the first leg ' +
            'are paid back several times on the second.',
          cite: 'japi2026'
        },
        {
          id: 'cardiologist',
          text: 'The hospital where his cardiologist practises — they have his file',
          mins: 27,
          factor: 'wrongHospital',
          verdict: 'bad',
          feedback:
            'His file is useful and his cardiologist is not who treats this. What ' +
            'matters tonight is a CT scanner and someone who can read it now. ' +
            'Records can follow; the window cannot.',
          cite: 'japi2026'
        }
      ]
    },

    {
      id: 'handover',
      clockNote: 'You are at the emergency department door.',
      prompt: 'What are the first words you say at the desk?',
      body:
        'There are eleven people ahead of you in the queue. What you say in the ' +
        'next five seconds decides whether you stay in it.',
      options: [
        {
          id: 'stroke-time',
          text: '"Possible stroke. Last normal at 8:10 pm. Face, arm and speech all affected."',
          mins: 0,
          factor: null,
          verdict: 'good',
          feedback:
            'Diagnosis, time, deficits. That sentence is a triage category, and it ' +
            'moves him out of the queue and into the scanner.',
          cite: 'fastbee2026'
        },
        {
          id: 'vague',
          text: '"My father is unwell, he had a dizzy spell this evening."',
          mins: 24,
          factor: 'notRecognised',
          verdict: 'bad',
          feedback:
            'Everything you knew in the living room has just been thrown away at ' +
            'the desk. "Unwell" is not a triage category. Vertigo as the presenting ' +
            'complaint carried an adjusted odds ratio of 2.3 for late arrival in ' +
            'its own right.',
          cite: 'ijmr2026'
        },
        {
          id: 'wait-turn',
          text: 'Take a token and wait to be called',
          mins: 68,
          factor: 'notRecognised',
          verdict: 'bad',
          feedback:
            'The last and quietest way to lose the window. Every minute of it is ' +
            'spent inside the hospital that could have treated him.',
          cite: 'ijmr2026'
        }
      ]
    }
  ],

  /* Context the learner does not choose, which still costs time —
     shown in the ledger so the modifiable and unmodifiable are separated. */
  fixedFactors: [
    { factor: 'nightOnset', mins: 0, note: 'Onset at 8:10 pm. Counted as context, not charged.' },
    { factor: 'distance',   mins: 0, note: '12 km to the stroke-ready hospital. Counted as context, not charged.' }
  ]
};

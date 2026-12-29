import { SOURCES, DELAY_FACTORS, WINDOWS, calibration } from './evidence.js';
import { SCENARIO } from './scenario.js';

/* ---------- state ---------- */
const S = {
  sceneIndex: 0,
  elapsed: 0,          // minutes since onset
  picks: [],           // { sceneId, option, mins, factor }
  hazards: [],
  finished: false
};

const $ = (sel) => document.querySelector(sel);
const el = (tag, cls, html) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (html !== undefined) n.innerHTML = html;
  return n;
};

/* ---------- clock ---------- */
function clockTime(minsAfterOnset) {
  const t = SCENARIO.onset.h * 60 + SCENARIO.onset.m + minsAfterOnset;
  const h24 = Math.floor(t / 60) % 24;
  const m = t % 60;
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  return `${h12}:${String(m).padStart(2, '0')} ${h24 < 12 ? 'am' : 'pm'}`;
}

function fmtDur(mins) {
  const h = Math.floor(mins / 60), m = mins % 60;
  return h ? `${h} h ${String(m).padStart(2, '0')} min` : `${m} min`;
}

function windowState(total) {
  let reached = null;
  for (const w of WINDOWS) if (total <= w.mins) { reached = w; break; }
  return reached;
}

function renderClock() {
  const total = S.elapsed;
  const limit = 270;
  const pct = Math.min(100, (total / limit) * 100);
  const w = windowState(total);
  $('#clock-time').textContent = clockTime(total);
  $('#clock-elapsed').textContent =
    total === 0 ? 'onset'
    : S.finished ? `+${fmtDur(total)} — at the hospital door`
    : `+${fmtDur(total)} since onset`;
  const bar = $('#clock-bar-fill');
  bar.style.width = pct + '%';
  bar.dataset.state = total <= 60 ? 'gold' : total <= 180 ? 'ok' : total <= 270 ? 'warn' : 'lost';
  $('#clock-window').textContent = w
    ? (total <= 60 ? 'inside the golden hour' : `inside the ${w.name.toLowerCase()}`)
    : 'past the 4.5-hour window';
  $('#clock-window').dataset.state = bar.dataset.state;
}

/* ---------- scene rendering ---------- */
function renderScene() {
  const stage = $('#stage');
  stage.innerHTML = '';
  const scene = SCENARIO.scenes[S.sceneIndex];

  const head = el('div', 'scene-head');
  head.appendChild(el('p', 'scene-step', `Decision ${S.sceneIndex + 1} of ${SCENARIO.scenes.length}`));
  head.appendChild(el('p', 'scene-note', scene.clockNote));
  stage.appendChild(head);

  stage.appendChild(el('p', 'scene-body', scene.body));
  stage.appendChild(el('h2', 'scene-prompt', scene.prompt));

  const list = el('div', 'options');
  const shuffled = scene.options.slice();
  for (const opt of shuffled) {
    const b = el('button', 'option');
    b.type = 'button';
    b.appendChild(el('span', 'option-text', opt.text));
    b.addEventListener('click', () => choose(scene, opt, b));
    list.appendChild(b);
  }
  stage.appendChild(list);
  renderClock();
}

function choose(scene, opt, btn) {
  if (btn.disabled) return;
  const all = btn.parentElement.querySelectorAll('.option');
  all.forEach((b) => { b.disabled = true; b.classList.add('settled'); });
  btn.classList.add('chosen', opt.verdict);

  S.elapsed += opt.mins;
  S.picks.push({ sceneId: scene.id, prompt: scene.prompt, option: opt, mins: opt.mins, factor: opt.factor });
  if (opt.hazard && !S.hazards.includes(opt.hazard)) S.hazards.push(opt.hazard);
  renderClock();

  const src = SOURCES[opt.cite];
  const fb = el('div', `feedback ${opt.verdict}`);
  fb.appendChild(el('p', 'feedback-cost',
    opt.mins === 0 ? 'No time lost.' : `<strong>+${opt.mins} min.</strong> The clock now reads ${clockTime(S.elapsed)}.`));
  if (opt.hazard) fb.appendChild(el('p', 'feedback-hazard', `⚠ ${opt.hazard}`));
  fb.appendChild(el('p', 'feedback-text', opt.feedback));
  if (src) {
    fb.appendChild(el('p', 'feedback-cite',
      `<a href="${src.url}" target="_blank" rel="noopener">${src.tag}</a> — ${src.title}. <span class="doi">doi:${src.doi}</span>`));
  }

  const next = el('button', 'next');
  next.type = 'button';
  next.textContent = S.sceneIndex + 1 < SCENARIO.scenes.length ? 'Continue →' : 'See where the time went →';
  next.addEventListener('click', () => {
    S.sceneIndex++;
    if (S.sceneIndex < SCENARIO.scenes.length) renderScene();
    else finish();
  });
  fb.appendChild(next);

  $('#stage').appendChild(fb);
  fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  next.focus();
}

/* ---------- the ledger ---------- */
function finish() {
  S.finished = true;
  const travel = SCENARIO.baselineTravel + SCENARIO.ambulanceDispatch;
  const lost = S.picks.reduce((a, p) => a + p.mins, 0);
  S.elapsed += travel;                 // the clock keeps running through the ride
  const total = S.elapsed;
  const best = SCENARIO.scenes.reduce(
    (a, sc) => a + Math.min(...sc.options.map((o) => o.mins)), 0) + travel;

  const stage = $('#stage');
  stage.innerHTML = '';

  const verdictState = total <= 60 ? 'gold' : total <= 180 ? 'ok' : total <= 270 ? 'warn' : 'lost';
  const head = el('section', `verdict ${verdictState}`);
  head.appendChild(el('p', 'verdict-kicker', 'Arrival at the emergency department'));
  head.appendChild(el('p', 'verdict-time', clockTime(total)));
  head.appendChild(el('p', 'verdict-delta', `${fmtDur(total)} from onset`));
  const w = windowState(total);
  head.appendChild(el('p', 'verdict-line',
    w
      ? (total <= 60
        ? 'Inside the golden hour. This is as good as this night gets.'
        : `Inside the ${w.name.toLowerCase()}. He is still a candidate for treatment.`)
      : 'Past 4.5 hours from onset. By the definition used in the eastern India study, this is a delayed arrival — and clot-busting treatment is now off the table.'));
  stage.appendChild(head);

  /* comparison strip */
  const cmp = el('section', 'compare');
  cmp.appendChild(el('h3', null, 'Your run against the floor and the ceiling'));
  const rows = [
    { label: 'Fastest possible run', mins: best, kind: 'best' },
    { label: 'Your run', mins: total, kind: 'you' },
    { label: 'Thrombolysis window closes', mins: 270, kind: 'limit' }
  ];
  const max = Math.max(...rows.map((r) => r.mins), 300);
  for (const r of rows) {
    const row = el('div', `cmp-row ${r.kind}`);
    row.appendChild(el('span', 'cmp-label', r.label));
    const track = el('span', 'cmp-track');
    const fill = el('span', 'cmp-fill');
    fill.style.width = (r.mins / max * 100) + '%';
    track.appendChild(fill);
    row.appendChild(track);
    row.appendChild(el('span', 'cmp-val', fmtDur(r.mins)));
    cmp.appendChild(row);
  }
  stage.appendChild(cmp);

  /* the ledger proper */
  const led = el('section', 'ledger');
  led.appendChild(el('h3', null, 'Where the minutes went'));
  led.appendChild(el('p', 'ledger-sub',
    `${fmtDur(travel)} of this was dispatch and travel, which you could not change. ` +
    `${fmtDur(lost)} came from decisions, each one attributable:`));

  const table = el('table', 'ledger-table');
  table.innerHTML = `<thead><tr>
      <th>Decision</th><th>What you chose</th><th class="num">Cost</th><th>Attributed to</th>
    </tr></thead>`;
  const tb = el('tbody');
  for (const p of S.picks) {
    const f = p.factor ? DELAY_FACTORS[p.factor] : null;
    const tr = el('tr', p.option.verdict);
    tr.appendChild(el('td', 'cell-scene', p.prompt));
    tr.appendChild(el('td', 'cell-choice', p.option.text));
    tr.appendChild(el('td', 'num', p.mins === 0 ? '—' : `+${p.mins}`));
    tr.appendChild(el('td', 'cell-factor', f ? f.label : '<span class="none">no avoidable delay</span>'));
    tb.appendChild(tr);
  }
  const tfoot = el('tr', 'total-row');
  tfoot.innerHTML = `<td colspan="2">Decision time</td><td class="num">+${lost}</td><td></td>`;
  tb.appendChild(tfoot);
  const trav = el('tr', 'total-row');
  trav.innerHTML = `<td colspan="2">Dispatch and travel (fixed)</td><td class="num">+${travel}</td><td></td>`;
  tb.appendChild(trav);
  table.appendChild(tb);
  led.appendChild(table);
  stage.appendChild(led);

  /* evidence behind each attributed factor */
  const used = [...new Set(S.picks.map((p) => p.factor).filter(Boolean))];
  if (used.length) {
    const ev = el('section', 'ledger-evidence');
    ev.appendChild(el('h3', null, 'What the evidence says about those choices'));
    for (const key of used) {
      const f = DELAY_FACTORS[key];
      const src = SOURCES[f.source];
      const card = el('div', 'ev-card');
      card.appendChild(el('p', 'ev-label', f.label));
      card.appendChild(el('p', 'ev-effect', f.effect));
      card.appendChild(el('p', 'ev-src',
        `<a href="${src.url}" target="_blank" rel="noopener">${src.title}</a> · ${src.journal} · doi:${src.doi}` +
        (src.pmid ? ` · PMID ${src.pmid}` : '')));
      if (f.extra) {
        const e2 = SOURCES[f.extraSource];
        card.appendChild(el('p', 'ev-extra', `${f.extra} <a href="${e2.url}" target="_blank" rel="noopener">${e2.tag}</a>`));
      }
      ev.appendChild(card);
    }
    stage.appendChild(ev);
  }

  if (S.hazards.length) {
    const hz = el('section', 'hazards');
    hz.appendChild(el('h3', null, 'Safety points you tripped'));
    const ul = el('ul');
    S.hazards.forEach((h) => ul.appendChild(el('li', null, h)));
    hz.appendChild(ul);
    stage.appendChild(hz);
  }

  const actions = el('div', 'end-actions');
  const again = el('button', 'next', 'Run it again');
  again.addEventListener('click', reset);
  const card = el('button', 'ghost', 'Open the emergency card →');
  card.addEventListener('click', () => showView('card'));
  actions.appendChild(again);
  actions.appendChild(card);
  stage.appendChild(actions);

  renderClock();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function reset() {
  S.sceneIndex = 0; S.elapsed = 0; S.picks = []; S.hazards = []; S.finished = false;
  renderScene();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

/* ---------- evidence view ---------- */
function renderEvidence() {
  const root = $('#view-evidence');
  if (root.dataset.built) return;
  root.dataset.built = '1';

  const cal = calibration();
  const intro = el('section', 'ev-intro');
  intro.appendChild(el('h2', null, 'What is measured and what is modelled'));
  intro.appendChild(el('p', 'warn-box', cal.notClinical));

  const g1 = el('div', 'split');
  const c1 = el('div', 'split-col');
  c1.appendChild(el('h3', null, 'Taken from the literature'));
  const u1 = el('ul'); cal.whatIsReal.forEach((t) => u1.appendChild(el('li', null, t)));
  c1.appendChild(u1);
  const c2 = el('div', 'split-col');
  c2.appendChild(el('h3', null, 'Built by us for teaching'));
  const u2 = el('ul'); cal.whatIsModelled.forEach((t) => u2.appendChild(el('li', null, t)));
  c2.appendChild(u2);
  g1.appendChild(c1); g1.appendChild(c2);
  intro.appendChild(g1);
  root.appendChild(intro);

  const fac = el('section', null);
  fac.appendChild(el('h2', null, 'Every delay factor used, and its published effect'));
  const t = el('table', 'factor-table');
  t.innerHTML = `<thead><tr><th>Factor</th><th>Published effect</th><th>Source</th></tr></thead>`;
  const tb = el('tbody');
  for (const [, f] of Object.entries(DELAY_FACTORS)) {
    const src = SOURCES[f.source];
    const tr = el('tr');
    tr.appendChild(el('td', 'f-label', f.label));
    tr.appendChild(el('td', 'f-effect', f.effect));
    tr.appendChild(el('td', 'f-src', `<a href="${src.url}" target="_blank" rel="noopener">${src.tag}</a>`));
    tb.appendChild(tr);
  }
  t.appendChild(tb);
  fac.appendChild(t);
  root.appendChild(fac);

  const refs = el('section', null);
  refs.appendChild(el('h2', null, 'References'));
  const ol = el('ol', 'refs');
  for (const [, s] of Object.entries(SOURCES)) {
    const li = el('li');
    li.innerHTML = `<span class="r-authors">${s.authors}.</span> <span class="r-title">${s.title}.</span> ` +
      `<span class="r-journal">${s.journal}.</span> <span class="r-detail">${s.detail}.</span> ` +
      `<a href="${s.url}" target="_blank" rel="noopener">doi:${s.doi}</a>` +
      (s.pmid ? ` · PMID ${s.pmid}` : '');
    ol.appendChild(li);
  }
  refs.appendChild(ol);
  root.appendChild(refs);

  const win = el('section', null);
  win.appendChild(el('h2', null, 'Time windows used'));
  const wl = el('div', 'windows');
  for (const w of WINDOWS) {
    const d = el('div', 'win-card');
    d.appendChild(el('p', 'win-mins', fmtDur(w.mins)));
    d.appendChild(el('p', 'win-name', w.name));
    d.appendChild(el('p', 'win-note', w.note));
    wl.appendChild(d);
  }
  win.appendChild(wl);
  root.appendChild(win);
}

/* ---------- views ---------- */
function showView(name) {
  document.querySelectorAll('.view').forEach((v) => v.hidden = v.dataset.view !== name);
  document.querySelectorAll('.tab').forEach((t) => t.setAttribute('aria-selected', String(t.dataset.go === name)));
  if (name === 'evidence') renderEvidence();
  $('#clockbar').hidden = name !== 'run';
  window.scrollTo({ top: 0 });
}

/* ---------- boot ---------- */
function boot() {
  $('#opening').textContent = SCENARIO.opening;
  document.querySelectorAll('.tab').forEach((t) =>
    t.addEventListener('click', () => showView(t.dataset.go)));
  $('#start').addEventListener('click', () => {
    $('#intro').hidden = true;
    $('#stage').hidden = false;
    renderScene();
  });
  $('#print-card').addEventListener('click', () => window.print());
  renderClock();
  showView('run');
}

document.addEventListener('DOMContentLoaded', boot);

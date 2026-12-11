/* Discrete Ops — Mimo-style Applied Discrete Mathematics study app */
(() => {
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const app = $('#app');
const KEY = 'discreteops.v1';
const today = () => new Date().toISOString().slice(0, 10);

// ───────── state ─────────
let S = { done: {}, checks: {}, xp: 0, streak: 0, lastDay: '', mistakes: [], best: {}, set: { autoRead: true, rate: 1, voice: '', unlockAll: false } };
try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s) S = Object.assign(S, s, { set: Object.assign(S.set, s.set || {}) }); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

// index all questions with ids
const ALL_LESSONS = [], QBANK = {};
COURSE.forEach(u => u.lessons.forEach(l => {
  l.unit = u; ALL_LESSONS.push(l);
  l.cards.forEach((c, i) => { c.id = l.id + '_' + i; c.lesson = l; if (c.t !== 'learn') QBANK[c.id] = c; });
}));
const allQs = () => Object.values(QBANK);

function bumpStreak() {
  const d = today(); if (S.lastDay === d) return;
  const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
  S.streak = S.lastDay === y ? S.streak + 1 : 1; S.lastDay = d;
}
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2200); }
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ───────── text to speech ─────────
const SAY = [
  [/<sup>([^<]*)<\/sup>/g, ' to the power of $1 '], [/<sub>([^<]*)<\/sub>/g, ' $1 '], [/<br\s*\/?>/g, '. '], [/<[^>]+>/g, ' '],
  [/&lt;/g, ' less than '], [/&gt;/g, ' greater than '], [/&amp;/g, ' and '],
  [/([A-Za-z0-9]+)²(?![⁰¹²³⁴⁵⁶⁷⁸⁹])/g, '$1 squared'], [/([A-Za-z0-9]+)³(?![⁰¹²³⁴⁵⁶⁷⁸⁹])/g, '$1 cubed'],
  [/⁻¹/g, ' inverse '], [/([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, m => ' to the power of ' + m.split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join('') + ' '],
  [/\|([^|\s][^|]*?)\|/g, ' the size of $1 '], [/ \| /g, ' divides '],
  [/¬/g, ' not '], [/∧/g, ' and '], [/∨/g, ' or '], [/⊕/g, ' x or '], [/↔/g, ' if and only if '], [/⟶/g, ' to '], [/→/g, ' implies '],
  [/≡/g, ' is equivalent to '], [/∀/g, ' for all '], [/∃/g, ' there exists '], [/∉/g, ' is not in '], [/∈/g, ' is in '], [/⊆/g, ' is a subset of '], [/⊇/g, ' contains '],
  [/∪/g, ' union '], [/∩/g, ' intersect '], [/∅/g, ' the empty set '], [/×/g, ' times '], [/·/g, ' times '], [/−/g, ' minus '], [/(\d)\s*–\s*(\d)/g, '$1 to $2'], [/–/g, ' '], [/=/g, ' equals '], [/\+/g, ' plus '], [/÷/g, ' divided by '],
  [/≤/g, ' less than or equal to '], [/≥/g, ' greater than or equal to '], [/≠/g, ' not equal to '], [/≈/g, ' about '], [/√/g, ' square root of '], [/φ/g, ' phi '],
  [/⌈/g, ' the ceiling of '], [/⌉/g, ' '], [/⌊/g, ' the floor of '], [/⌋/g, ' '], [/∘/g, ' composed with '], [/ℤ/g, ' Z '], [/log₂/g, ' log base 2 of '],
  [/A̅/g, ' A complement '], [/B̅/g, ' B complement '], [/x̄/g, ' not x '], [/\)̅/g, ') complement '], [/[₀-₉]/g, c => ' ' + (c.charCodeAt(0) - 8320)], [/ₙ/g, ' n '], [/ₘ/g, ' m '],
  [/\bmod\b/g, ' mod '], [/\bgcd\b/g, ' G C D of '], [/\blcm\b/g, ' L C M of '], [/\bXOR\b/g, ' x or '], [/\bACL\b/g, ' A C L '], [/\bRSA\b/g, ' R S A '], [/\bMFA\b/g, ' M F A '],
  [/\bOSPF\b/g, ' O S P F '], [/\bBFS\b/g, ' B F S '], [/\bDFS\b/g, ' D F S '], [/\bDAC\b/g, ' dack '], [/\bMAC\b/g, ' mack '], [/\bRBAC\b/g, ' R back '], [/\bABAC\b/g, ' A back '],
  [/(\d)!(?=[\s?.,)/]|$)/g, '$1 factorial'], [/\bn!/g, 'n factorial'], [/\//g, ' over '], [/[★⚡🔥]/g, ''], [/\s+/g, ' '],
];
function speechText(s) { let t = String(s); for (const [re, rep] of SAY) t = t.replace(re, rep); return t.trim(); }
window.__say = speechText;
let speaking = false;
window.onTtsState = on => { speaking = on; document.querySelectorAll('.spk[data-say]').forEach(b => b.classList.toggle('on', on && b === lastSpk)); };
let lastSpk = null;
function speak(raw, btn) {
  const text = speechText(raw); if (!text) return;
  lastSpk = btn || null;
  if (window.AndroidTTS) {
    try {
      if (!AndroidTTS.isReady()) { setTimeout(() => window.AndroidTTS.isReady() && speak(raw, btn), 700); return; }
      AndroidTTS.speak(text, S.set.rate, 1.0);
    } catch (e) {}
  } else if ('speechSynthesis' in window) {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.rate = S.set.rate; u.lang = 'en-US';
    u.onstart = () => onTtsState(true); u.onend = () => onTtsState(false);
    speechSynthesis.speak(u);
  }
}
function stopSpeak() { try { window.AndroidTTS ? AndroidTTS.stop() : speechSynthesis.cancel(); } catch (e) {} onTtsState(false); }
function applyVoice() { if (window.AndroidTTS && S.set.voice) try { AndroidTTS.setVoice(S.set.voice); } catch (e) {} }
setTimeout(applyVoice, 1200);
document.addEventListener('click', e => {
  const b = e.target.closest('.spk[data-say]'); if (!b) return;
  if (speaking && lastSpk === b) { stopSpeak(); return; }
  speak(b._say || '', b);
});
const spkBtn = (text, cls = '') => { const id = 'say' + Math.random().toString(36).slice(2); setTimeout(() => { const b = document.getElementById(id); if (b) b._say = text; }); return `<button class="spk ${cls}" id="${id}" data-say="1" aria-label="Read aloud">🔊</button>`; };

// ───────── routing ─────────
let tab = 'learn', view = null; // view: lesson player or sub-screen
document.querySelectorAll('#tabs button').forEach(b => b.onclick = () => { tab = b.dataset.tab; view = null; stopSpeak(); render(); });
function render() {
  document.body.classList.toggle('inlesson', !!(view && view.player));
  document.querySelectorAll('#tabs button').forEach(b => b.classList.toggle('on', b.dataset.tab === tab));
  if (view && view.player) return renderPlayer();
  if (view && view.sub) return view.sub();
  ({ learn: renderLearn, practice: renderPractice, tools: renderTools, settings: renderSettings })[tab]();
  window.scrollTo(0, 0);
}
window.handleBack = () => {
  if (view) { stopSpeak(); view = null; render(); return true; }
  if (tab !== 'learn') { tab = 'learn'; render(); return true; }
  return false;
};

// ───────── learn path ─────────
function isUnlocked(l) {
  if (S.set.unlockAll) return true;
  const i = ALL_LESSONS.indexOf(l);
  return i === 0 || !!S.done[ALL_LESSONS[i - 1].id];
}
function renderLearn() {
  const done = ALL_LESSONS.filter(l => S.done[l.id]).length, pct = Math.round(done / ALL_LESSONS.length * 100);
  const next = ALL_LESSONS.find(l => !S.done[l.id]);
  let h = `<div class="top"><div class="brand">Discrete Ops<small>Applied Discrete Mathematics</small></div>
    <div class="stats"><span class="pill">🔥 ${S.streak}</span><span class="pill">⚡ ${S.xp}</span></div></div>
    <div class="course"><h2>${next ? 'Up next: ' + esc(next.title) : 'Course complete! 🎉'}</h2><p>${done} of ${ALL_LESSONS.length} lessons · ${pct}%</p>
    <div class="bar"><i style="width:${pct}%"></i></div>
    ${next ? `<div style="margin-top:12px"><button class="btn ghost" id="cont" style="background:#fff;color:#1E3A8A">${done ? 'Continue' : 'Start learning'}</button></div>` : ''}</div>`;
  const offs = [0, 60, 80, 40, -40, -80, -60];
  COURSE.forEach((u, ui) => {
    const ud = u.lessons.filter(l => S.done[l.id]).length;
    h += `<div class="unit"><div class="unithead" style="background:${u.color}22;border:1px solid ${u.color}55"><span class="ico">${u.icon}</span><div><small style="color:${u.color};font-weight:800">UNIT ${ui + 1}</small><b>${esc(u.title)}</b><small>${ud} / ${u.lessons.length} lessons</small></div></div><div class="path">`;
    u.lessons.forEach((l, li) => {
      const ok = isUnlocked(l), d = S.done[l.id], cur = l === next;
      h += `<button class="node ${ok ? '' : 'locked'} ${cur ? 'current' : ''}" data-l="${l.id}" style="transform:translateX(${offs[li % offs.length]}px)">
        <span class="dot" style="background:${d ? u.color : (ok ? '#2B3A5E' : '')};color:#fff">${d ? '✓' : (ok ? '▶' : '🔒')}</span><span class="lbl">${esc(l.title)}</span></button>`;
    });
    const unitDone = ud === u.lessons.length || S.set.unlockAll, cd = S.checks[u.id];
    h += `<button class="node ${unitDone ? '' : 'locked'}" data-c="${u.id}"><span class="dot" style="background:${cd ? 'var(--gold)' : (unitDone ? '#3A2F12' : '')};color:#fff">${cd ? '🏆' : (unitDone ? '⭐' : '🔒')}</span><span class="lbl">Unit ${ui + 1} checkpoint${S.best[u.id] != null ? ' · best ' + S.best[u.id] + '%' : ''}</span></button></div></div>`;
  });
  app.innerHTML = h;
  const c = $('#cont'); if (c) c.onclick = () => startLesson(next);
  app.querySelectorAll('[data-l]').forEach(b => b.onclick = () => {
    const l = ALL_LESSONS.find(x => x.id === b.dataset.l);
    if (!isUnlocked(l)) return toast('Finish the lesson before this one to unlock it.');
    startLesson(l);
  });
  app.querySelectorAll('[data-c]').forEach(b => b.onclick = () => {
    const u = COURSE.find(x => x.id === b.dataset.c);
    if (!(u.lessons.every(l => S.done[l.id]) || S.set.unlockAll)) return toast('Finish every lesson in this unit first.');
    const qs = u.lessons.flatMap(l => l.cards.filter(c => c.t === 'mcq' || c.t === 'fill'));
    startPlayer({ title: u.title + ' checkpoint', cards: shuffle(qs).slice(0, 10), kind: 'check', unit: u });
  });
}

// ───────── player ─────────
function startLesson(l) { startPlayer({ title: l.title, cards: l.cards.slice(), kind: 'lesson', lesson: l }); }
function startPlayer(cfg) {
  if (!cfg.cards.length) return toast('Nothing to practice here yet.');
  view = { player: true, ...cfg, queue: cfg.cards.slice(), total: cfg.cards.length, pos: 0, done: 0, right: 0, answered: 0, wrongIds: new Set(), state: null };
  render();
}
function current() { return view.queue[view.pos]; }
function renderPlayer() {
  const P = view;
  if (P.pos >= P.queue.length) return renderResult();
  const c = current(), pct = Math.round(P.done / P.total * 100);
  P.state = { sel: null, checked: false, ok: null, match: null };
  let body = '', sayText = '';
  if (c.t === 'learn') {
    body = `<span class="tag">Learn</span><h2 class="ctitle">${c.h}</h2><div class="body">${c.b}</div>${c.ex ? `<div class="ex">${c.ex}</div>` : ''}`;
    sayText = c.h + '. ' + c.b + (c.ex ? '. Example: ' + c.ex : '');
  } else if (c.t === 'mcq') {
    const order = c.opts.length === 2 ? [0, 1] : (c._order = shuffle(c.opts.map((_, i) => i)));
    P.state.order = order;
    body = `<span class="tag">${P.kind === 'lesson' ? 'Quiz' : 'Question'}</span><p class="q">${c.q}</p><div class="opts">${order.map(i => `<button class="opt" data-i="${i}">${c.opts[i]}</button>`).join('')}</div>`;
    sayText = c.q + '. Options: ' + order.map(i => c.opts[i]).join('. ') + '.';
  } else if (c.t === 'fill') {
    const num = c.ans.every(a => /^[-\d.,/:]+$/.test(a));
    body = `<span class="tag">Type the answer</span><p class="q">${c.q}</p><input class="fill" id="fill" autocomplete="off" autocapitalize="off" spellcheck="false" ${num ? 'inputmode="decimal"' : ''} placeholder="Your answer">`;
    sayText = c.q;
  } else if (c.t === 'match') {
    const L = shuffle(c.pairs.map((p, i) => i)), R = shuffle(c.pairs.map((p, i) => i));
    P.state.match = { left: null, right: null, left_done: new Set(), err: 0 };
    body = `<span class="tag">Match</span><p class="q">${c.q}</p><div class="match"><div class="col">${L.map(i => `<button class="mt" data-side="l" data-i="${i}">${c.pairs[i][0]}</button>`).join('')}</div><div class="col">${R.map(i => `<button class="mt" data-side="r" data-i="${i}">${c.pairs[i][1]}</button>`).join('')}</div></div>`;
    sayText = c.q;
  }
  P.sayText = sayText;
  app.innerHTML = `<div class="lesson"><div class="lbar"><button class="x" id="quit">✕</button><div class="bar"><i style="width:${pct}%"></i></div>${spkBtn(sayText)}</div>
    <div class="cardwrap">${body}</div><div class="foot" id="foot"></div></div>`;
  $('#quit').onclick = () => { stopSpeak(); view = null; render(); };
  wireCard(c);
  renderFoot();
  window.scrollTo(0, 0);
  if (S.set.autoRead) setTimeout(() => { if (view && view.player && current() === c) speak(sayText, $('.lbar .spk')); }, 250);
  else stopSpeak();
}
function wireCard(c) {
  const st = view.state;
  if (c.t === 'mcq') app.querySelectorAll('.opt').forEach(b => b.onclick = () => {
    if (st.checked) return; st.sel = +b.dataset.i;
    app.querySelectorAll('.opt').forEach(x => x.classList.toggle('sel', x === b)); renderFoot();
  });
  if (c.t === 'fill') { const f = $('#fill'); f.oninput = () => { st.sel = f.value; renderFoot(true); }; f.onkeydown = e => { if (e.key === 'Enter' && f.value.trim()) check(); }; }
  if (c.t === 'match') app.querySelectorAll('.mt').forEach(b => b.onclick = () => {
    const m = st.match, side = b.dataset.side;
    app.querySelectorAll(`.mt[data-side="${side}"]`).forEach(x => x.classList.remove('sel', 'bad'));
    b.classList.add('sel'); m[side === 'l' ? 'left' : 'right'] = b;
    if (m.left && m.right) {
      const a = m.left, z = m.right;
      if (a.dataset.i === z.dataset.i) {
        a.classList.replace('sel', 'done'); z.classList.replace('sel', 'done'); m.left_done.add(a.dataset.i);
        if (m.left_done.size === c.pairs.length) { st.ok = m.err === 0; st.checked = true; finishAnswer(c); }
      } else { m.err++; a.classList.add('bad'); z.classList.add('bad'); setTimeout(() => { a.classList.remove('bad', 'sel'); z.classList.remove('bad', 'sel'); }, 400); }
      m.left = m.right = null;
    }
  });
}
function renderFoot(soft) {
  const c = current(), st = view.state, foot = $('#foot');
  if (st.checked && c.t !== 'learn') {
    const right = c.t === 'mcq' ? c.opts[c.a] : c.t === 'fill' ? c.ans[0] : '';
    const head = st.ok ? pick(['Nice!', 'Correct!', 'You got it!', 'Great job!']) : 'Not quite';
    const msg = (st.ok ? '' : (right ? 'Answer: ' + String(right).replace(/[.]$/, '') + '. ' : '')) + (c.why || (c.t === 'match' ? (st.ok ? 'All pairs matched on the first try.' : 'You matched them all. Review the pairs you missed.') : ''));
    foot.innerHTML = `<div class="sheet ${st.ok ? 'ok' : 'no'}"><h3>${st.ok ? '✅' : '❌'} ${head} ${spkBtn(head + '. ' + msg)}</h3><p>${msg}</p><button class="btn ${st.ok ? 'green' : 'red'}" id="next">Continue</button></div>`;
    $('#next').onclick = next;
    if (S.set.autoRead) speak(head + '. ' + msg, foot.querySelector('.spk'));
    return;
  }
  if (c.t === 'learn') { foot.innerHTML = `<button class="btn" id="next">Continue</button>`; $('#next').onclick = next; return; }
  if (c.t === 'match') { foot.innerHTML = `<p style="text-align:center;color:var(--muted);font-size:14px;margin:0">Tap one item on each side to match them</p>`; return; }
  const has = st.sel !== null && String(st.sel).trim() !== '';
  if (soft && foot.querySelector('#chk')) { foot.querySelector('#chk').disabled = !has; return; }
  foot.innerHTML = `<button class="btn" id="chk" ${has ? '' : 'disabled'}>Check</button>`;
  $('#chk').onclick = check;
}
const pick = a => a[Math.random() * a.length | 0];
const norm = s => String(s).toLowerCase().replace(/[\s,]/g, '').replace(/^\+/, '');
function check() {
  const c = current(), st = view.state;
  if (c.t === 'mcq') {
    st.ok = st.sel === c.a;
    app.querySelectorAll('.opt').forEach(b => { const i = +b.dataset.i; b.classList.remove('sel'); if (i === c.a) b.classList.add('right'); else if (i === st.sel) b.classList.add('wrong'); });
  } else if (c.t === 'fill') {
    const v = norm(st.sel); st.ok = c.ans.some(a => norm(a) === v || (!isNaN(+v) && !isNaN(+norm(a)) && v !== '' && +v === +norm(a)));
    const f = $('#fill'); f.disabled = true; f.style.borderColor = st.ok ? 'var(--green)' : 'var(--red)';
  }
  st.checked = true; finishAnswer(c);
}
function finishAnswer(c) {
  const P = view, st = P.state;
  P.answered++;
  if (st.ok) {
    P.right++;
    if (P.kind === 'review') S.mistakes = S.mistakes.filter(id => id !== c.id);
  } else {
    P.wrongIds.add(c.id);
    if (!S.mistakes.includes(c.id)) S.mistakes.push(c.id);
    if (P.kind === 'lesson' || P.kind === 'review') P.queue.push(c); // Mimo-style: try it again at the end
  }
  save(); renderFoot();
}
function next() {
  const P = view, c = current(), st = P.state;
  if (c.t === 'learn' || st.ok || !(P.kind === 'lesson' || P.kind === 'review')) P.done++;
  P.pos++; stopSpeak(); renderPlayer();
}
function renderResult() {
  const P = view;
  const qCount = P.cards.filter(c => c.t !== 'learn').length;
  const acc = qCount ? Math.round((qCount - P.wrongIds.size) / qCount * 100) : 100;
  let xp = 0, title = 'Lesson complete!', icon = '🎉';
  bumpStreak();
  if (P.kind === 'lesson') { xp = S.done[P.lesson.id] ? 5 : 15; S.done[P.lesson.id] = true; }
  else if (P.kind === 'check') { xp = 20; S.best[P.unit.id] = Math.max(S.best[P.unit.id] || 0, acc); if (acc >= 80) S.checks[P.unit.id] = true; title = acc >= 80 ? 'Checkpoint passed!' : 'Checkpoint done'; icon = acc >= 80 ? '🏆' : '💪'; }
  else if (P.kind === 'exam') { xp = 30; S.best.exam = Math.max(S.best.exam || 0, acc); title = 'Mock OA finished'; icon = acc >= 80 ? '🏆' : '📘'; }
  else { xp = 10; title = 'Practice complete!'; }
  S.xp += xp; save();
  const msg = P.kind === 'exam' || P.kind === 'check'
    ? (acc >= 80 ? 'Strong score. You are on track for the objective assessment.' : 'Keep going. Review your mistakes in Practice and try again.')
    : 'Keep your streak going!';
  app.innerHTML = `<div class="lesson"><div class="result"><div class="big">${icon}</div><h2>${title}</h2><p style="color:var(--muted)">${esc(P.title)}</p>
    <div class="kpis"><div class="kpi" style="border-color:var(--gold)"><small style="color:var(--gold)">XP</small><b>+${xp}</b></div>
    <div class="kpi" style="border-color:var(--green)"><small style="color:var(--green)">${P.kind === 'exam' || P.kind === 'check' ? 'Score' : 'Accuracy'}</small><b>${acc}%</b></div>
    <div class="kpi" style="border-color:#FF7A45"><small style="color:#FF7A45">Streak</small><b>🔥 ${S.streak}</b></div></div>
    <p style="color:var(--muted)">${msg}</p></div><div class="foot"><button class="btn" id="done">Continue</button></div></div>`;
  if (S.set.autoRead) speak(title + ' ' + (P.kind === 'exam' || P.kind === 'check' ? 'Your score is ' + acc + ' percent. ' : '') + msg);
  $('#done').onclick = () => { stopSpeak(); view = null; render(); };
}

// ───────── practice ─────────
function renderPractice() {
  const doneQs = allQs().filter(q => S.done[q.lesson.id]);
  const pool = doneQs.length >= 5 ? doneQs : allQs();
  app.innerHTML = `<h1 class="page">Practice</h1>
   <div class="panel"><h3>❌ Review mistakes</h3><p>${S.mistakes.length ? S.mistakes.length + ' question' + (S.mistakes.length > 1 ? 's' : '') + ' you missed. Answer one correctly to clear it.' : 'No mistakes to review. Nice work!'}</p><button class="btn" id="rev" ${S.mistakes.length ? '' : 'disabled'}>Review</button></div>
   <div class="panel"><h3>⚡ Quick quiz</h3><p>10 random questions from ${doneQs.length >= 5 ? 'lessons you finished' : 'the whole course'}.</p><button class="btn ghost" id="quick">Start</button></div>
   <div class="panel"><h3>📝 Mock objective assessment</h3><p>40 questions from all six units, no retries, scored at the end${S.best.exam != null ? ' · best ' + S.best.exam + '%' : ''}. Practice only; the real OA may differ.</p><button class="btn ghost" id="exam">Start mock OA</button></div>
   <div class="panel"><h3>📚 Practice by unit</h3><p>Pick a unit for 10 questions.</p>${COURSE.map(u => `<button class="btn ghost" style="margin-bottom:8px;text-align:left" data-u="${u.id}">${u.icon} ${esc(u.title)}</button>`).join('')}</div>`;
  $('#rev').onclick = () => startPlayer({ title: 'Review mistakes', cards: S.mistakes.map(id => QBANK[id]).filter(Boolean), kind: 'review' });
  $('#quick').onclick = () => startPlayer({ title: 'Quick quiz', cards: shuffle(pool.filter(q => q.t !== 'match')).slice(0, 10), kind: 'quiz' });
  $('#exam').onclick = () => {
    const per = {}; COURSE.forEach(u => per[u.id] = shuffle(allQs().filter(q => q.lesson.unit === u && q.t !== 'match')));
    const out = []; let i = 0; while (out.length < 40) { const u = COURSE[i++ % COURSE.length]; const q = per[u.id].pop(); if (q) out.push(q); if (i > 400) break; }
    startPlayer({ title: 'Mock objective assessment', cards: shuffle(out), kind: 'exam' });
  };
  app.querySelectorAll('[data-u]').forEach(b => b.onclick = () => { const u = COURSE.find(x => x.id === b.dataset.u); startPlayer({ title: u.title, cards: shuffle(allQs().filter(q => q.lesson.unit === u && q.t !== 'match')).slice(0, 10), kind: 'quiz' }); });
}

// ───────── tools ─────────
function renderTools() {
  app.innerHTML = `<h1 class="page">Tools</h1>
   ${[['tt', '🔣', 'Truth table builder', 'Type a logic expression and see every row.'],
      ['mod', '🔢', 'Modular calculator', 'mod, gcd, lcm, inverse, power mod, prime factors.'],
      ['pw', '🔑', 'Password strength', 'Keyspace and entropy from length and character set.'],
      ['cnt', '🎲', 'Counting calculator', 'n!, permutations, combinations, full mesh links.'],
      ['rsa', '🔐', 'Toy RSA', 'Walk through RSA with small primes.'],
      ['fx', '📋', 'Formula sheet', 'Every key formula in one place, with read-aloud.']].map(t => `<button class="panel" style="display:block;width:100%;text-align:left" data-t="${t[0]}"><h3>${t[1]} ${t[2]}</h3><p style="margin:0">${t[3]}</p></button>`).join('')}`;
  app.querySelectorAll('[data-t]').forEach(b => b.onclick = () => { view = { sub: TOOLS[b.dataset.t] }; render(); });
}
const back = `<button class="backlink" onclick="handleBack()">← Tools</button>`;
const TOOLS = {
  tt() {
    app.innerHTML = `${back}<h1 class="page">Truth table builder</h1><div class="panel"><label>Expression (variables are single letters)</label><input type="text" id="ex" value="(p → q) ↔ (¬q → ¬p)" autocapitalize="off" spellcheck="false">
     <div class="chips">${['¬', '∧', '∨', '⊕', '→', '↔', '(', ')', 'p', 'q', 'r'].map(s => `<button class="chip" data-s="${s}">${s}</button>`).join('')}<button class="chip" data-s="⌫">⌫</button></div>
     <p style="margin-top:10px;font-size:12px">You can also type ! & | ^ -> &lt;-> or the words not, and, or, xor.</p><div id="res"></div></div>`;
    const ex = $('#ex');
    app.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { if (b.dataset.s === '⌫') ex.value = ex.value.slice(0, -1); else ex.value += (/[a-z()]/.test(b.dataset.s) ? '' : ' ') + b.dataset.s + (/[a-z()]/.test(b.dataset.s) ? '' : ' '); upd(); });
    const upd = () => { try { $('#res').innerHTML = truthTable(ex.value); } catch (e) { $('#res').innerHTML = `<div class="out">⚠️ ${esc(e.message)}</div>`; } };
    ex.oninput = upd; upd();
  },
  mod() {
    app.innerHTML = `${back}<h1 class="page">Modular calculator</h1><div class="panel"><div class="three"><div><label>a</label><input type="number" id="a" value="7"></div><div><label>b or exponent</label><input type="number" id="b" value="13"></div><div><label>m (modulus)</label><input type="number" id="m" value="26"></div></div><div class="out" id="o"></div></div>`;
    const upd = () => {
      const a = BigInt(Math.trunc(+$('#a').value || 0)), b = BigInt(Math.trunc(+$('#b').value || 0)), m = BigInt(Math.trunc(+$('#m').value || 0));
      const L = [];
      if (m > 0n) {
        L.push(`a mod m = ${mod(a, m)}`, `a div m = ${(a - mod(a, m)) / m}`);
        const g = gcd(a, m); L.push(`gcd(a, m) = ${g}`);
        L.push(g === 1n ? `a⁻¹ mod m = ${inv(a, m)}  (check: ${a}·${inv(a, m)} mod ${m} = 1)` : `a⁻¹ mod m: none (gcd ≠ 1)`);
        if (b >= 0n) L.push(`a^b mod m = ${powmod(a, b, m)}`);
        L.push(`a ≡ b (mod m)? ${mod(a - b, m) === 0n ? 'yes' : 'no'}`);
      }
      L.push('', `gcd(a, b) = ${gcd(a, b)}`, `lcm(a, b) = ${a && b ? (a * b < 0n ? -a * b : a * b) / gcd(a, b) : 0n}`, '', 'Euclid steps for gcd(a, b):', ...euclidSteps(a, b), '', `Prime factors of a: ${factor(a)}`);
      $('#o').textContent = L.join('\n');
    };
    app.querySelectorAll('input').forEach(i => i.oninput = upd); upd();
  },
  pw() {
    app.innerHTML = `${back}<h1 class="page">Password strength</h1><div class="panel"><div class="two"><div><label>Length (n)</label><input type="number" id="n" value="12" min="1"></div><div><label>Guesses per second</label><input type="number" id="g" value="10000000000"></div></div>
      <label>Character set (c)</label><select id="c"><option value="10">Digits only (10)</option><option value="26">Lowercase (26)</option><option value="52">Upper + lower (52)</option><option value="62" selected>Letters + digits (62)</option><option value="95">All printable ASCII (95)</option></select>
      <label>…or test a password (stays on this device)</label><input type="text" id="p" placeholder="Type a sample password" autocapitalize="off" spellcheck="false"><div class="out" id="o"></div></div>`;
    const upd = () => {
      let n = Math.max(1, +$('#n').value || 1), c = +$('#c').value; const g = Math.max(1, +$('#g').value || 1), p = $('#p').value;
      if (p) { n = p.length; c = (/[a-z]/.test(p) ? 26 : 0) + (/[A-Z]/.test(p) ? 26 : 0) + (/\d/.test(p) ? 10 : 0) + (/[^A-Za-z0-9]/.test(p) ? 33 : 0); }
      const bits = n * Math.log2(c || 1), ks = Math.pow(c, n), secs = ks / g / 2;
      $('#o').textContent = [`n = ${n}, c = ${c}`, `Keyspace = ${c}^${n} ≈ ${sci(ks)}`, `Entropy = ${n} · log₂(${c}) ≈ ${bits.toFixed(1)} bits`, `Average crack time ≈ ${dur(secs)}`, `Worst case ≈ ${dur(secs * 2)}`, '', bits < 40 ? 'Weak: an attacker could brute-force this quickly.' : bits < 60 ? 'Moderate: add more length.' : bits < 80 ? 'Strong for most uses.' : 'Very strong.', '', `One more character → keyspace × ${c}`].join('\n');
    };
    app.querySelectorAll('input,select').forEach(i => i.oninput = upd); upd();
  },
  cnt() {
    app.innerHTML = `${back}<h1 class="page">Counting calculator</h1><div class="panel"><div class="two"><div><label>n</label><input type="number" id="n" value="10" min="0"></div><div><label>r</label><input type="number" id="r" value="3" min="0"></div></div><div class="out" id="o"></div></div>`;
    const upd = () => {
      const n = BigInt(Math.max(0, Math.trunc(+$('#n').value || 0))), r = BigInt(Math.max(0, Math.trunc(+$('#r').value || 0)));
      const f = k => { let x = 1n; for (let i = 2n; i <= k; i++) x *= i; return x; };
      const L = [`n! = ${n <= 170n ? f(n) : 'too large'}`];
      if (r <= n) L.push(`P(n, r) = n!/(n−r)! = ${f(n) / f(n - r)}`, `C(n, r) = n!/(r!(n−r)!) = ${f(n) / (f(r) * f(n - r))}`); else L.push('P and C need r ≤ n');
      L.push(`n^r (repetition allowed) = ${n ** r}`, `2^n (bit strings / subsets) = ${2n ** n}`, `Full mesh of n nodes = n(n−1)/2 = ${n * (n - 1n) / 2n} links`, `Pigeonhole: n items in r boxes → some box has ≥ ${r > 0n ? (n + r - 1n) / r : '—'}`);
      $('#o').textContent = L.join('\n');
    };
    app.querySelectorAll('input').forEach(i => i.oninput = upd); upd();
  },
  rsa() {
    app.innerHTML = `${back}<h1 class="page">Toy RSA</h1><div class="panel"><div class="two"><div><label>Prime p</label><input type="number" id="p" value="3"></div><div><label>Prime q</label><input type="number" id="q" value="11"></div><div><label>Public exponent e</label><input type="number" id="e" value="3"></div><div><label>Message M (number &lt; n)</label><input type="number" id="M" value="4"></div></div><div class="out" id="o"></div></div>`;
    const upd = () => {
      const p = BigInt(+$('#p').value || 0), q = BigInt(+$('#q').value || 0), e = BigInt(+$('#e').value || 0), M = BigInt(+$('#M').value || 0);
      const L = []; const isP = x => x > 1n && factor(x) === String(x);
      if (!isP(p) || !isP(q)) L.push('⚠️ p and q must both be prime.');
      const n = p * q, ph = (p - 1n) * (q - 1n);
      L.push(`1. n = p·q = ${p}·${q} = ${n}`, `2. φ(n) = (p−1)(q−1) = ${ph}`, `3. gcd(e, φ) = ${gcd(e, ph)} ${gcd(e, ph) === 1n ? '✓' : '✗ pick another e'}`);
      if (gcd(e, ph) === 1n && ph > 0n) {
        const d = inv(e, ph); L.push(`4. d = e⁻¹ mod φ = ${d}  (${e}·${d} mod ${ph} = 1)`, '', `Public key (e, n) = (${e}, ${n})`, `Private key (d, n) = (${d}, ${n})`);
        if (M >= 0n && M < n) { const C = powmod(M, e, n); L.push('', `Encrypt: C = M^e mod n = ${M}^${e} mod ${n} = ${C}`, `Decrypt: M = C^d mod n = ${C}^${d} mod ${n} = ${powmod(C, d, n)}`); }
        else L.push('', 'M must be between 0 and n − 1.');
      }
      $('#o').textContent = L.join('\n');
    };
    app.querySelectorAll('input').forEach(i => i.oninput = upd); upd();
  },
  fx() {
    app.innerHTML = `${back}<h1 class="page">Formula sheet</h1>` + FORMULAS.map(([g, list]) => `<div class="panel flist"><h3>${g}</h3>${list.map(([k, v]) => `<div class="f"><div><small>${k}</small>${v}</div>${spkBtn(k + '. ' + v)}</div>`).join('')}</div>`).join('');
  },
};
// math helpers (BigInt)
const mod = (a, m) => ((a % m) + m) % m;
function gcd(a, b) { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; }
function inv(a, m) { let [r0, r1, s0, s1] = [mod(a, m), m, 1n, 0n]; while (r1) { const q = r0 / r1; [r0, r1] = [r1, r0 - q * r1]; [s0, s1] = [s1, s0 - q * s1]; } return mod(s0, m); }
function powmod(b, e, m) { if (m === 1n) return 0n; let r = 1n; b = mod(b, m); while (e > 0n) { if (e & 1n) r = r * b % m; b = b * b % m; e >>= 1n; } return r; }
function euclidSteps(a, b) { a = a < 0n ? -a : a; b = b < 0n ? -b : b; const out = []; if (!b) return [`gcd(${a}, 0) = ${a}`]; let k = 0; while (b && k++ < 40) { out.push(`${a} = ${b}·${a / b} + ${a % b}`); [a, b] = [b, a % b]; } out.push(`→ gcd = ${a}`); return out; }
function factor(n) { n = n < 0n ? -n : n; if (n < 2n) return String(n); if (n > 10n ** 14n) return 'too large'; const f = []; for (let p = 2n; p * p <= n; p += (p === 2n ? 1n : 2n)) while (n % p === 0n) { f.push(p); n /= p; } if (n > 1n) f.push(n); const c = {}; f.forEach(x => c[x] = (c[x] || 0) + 1); return Object.entries(c).map(([p, k]) => k > 1 ? `${p}^${k}` : p).join(' · '); }
const sci = x => !isFinite(x) ? 'astronomical' : x < 1e6 ? Math.round(x).toLocaleString() : x.toExponential(2).replace('e+', ' × 10^');
function dur(s) { if (!isFinite(s)) return 'longer than the universe has existed'; const u = [['years', 31557600], ['days', 86400], ['hours', 3600], ['minutes', 60], ['seconds', 1]]; for (const [n, v] of u) if (s >= v) { const x = s / v; return (x > 1e6 ? sci(x) : x.toFixed(x < 10 ? 1 : 0)) + ' ' + n; } return 'under a second'; }

// truth table parser
function truthTable(src) {
  const toks = [], s = src.replace(/<->|<=>/g, '↔').replace(/->|=>/g, '→').replace(/\bxor\b/gi, '⊕').replace(/\band\b/gi, '∧').replace(/\bor\b/gi, '∨').replace(/\bnot\b/gi, '¬');
  for (const ch of s) { if (/\s/.test(ch)) continue; const m = { '!': '¬', '~': '¬', '&': '∧', '*': '∧', '|': '∨', '+': '∨', '^': '⊕' }[ch] || ch; if (/[a-z]/i.test(m) || '¬∧∨⊕→↔()'.includes(m)) toks.push(m); else throw new Error('Unknown symbol: ' + ch); }
  if (!toks.length) throw new Error('Type an expression');
  let i = 0; const vars = [...new Set(toks.filter(t => /[a-z]/i.test(t)))].sort();
  if (vars.length > 6) throw new Error('Use at most 6 variables');
  const P = { '↔': 1, '→': 2, '∨': 3, '⊕': 4, '∧': 5 };
  function prim() {
    const t = toks[i++];
    if (t === '¬') { const x = prim(); return e => !x(e); }
    if (t === '(') { const x = bin(0); if (toks[i++] !== ')') throw new Error('Missing )'); return x; }
    if (t && /[a-z]/i.test(t)) return e => e[t];
    throw new Error('Unexpected ' + (t || 'end'));
  }
  function bin(min) {
    let l = prim();
    while (i < toks.length && P[toks[i]] > min) {
      const op = toks[i++], r = op === '→' ? bin(P[op] - 1) : bin(P[op]), a = l; // → is right-associative
      l = { '∧': e => a(e) && r(e), '∨': e => a(e) || r(e), '⊕': e => a(e) !== r(e), '→': e => !a(e) || r(e), '↔': e => a(e) === r(e) }[op];
    }
    return l;
  }
  const f = bin(0); if (i < toks.length) throw new Error('Unexpected ' + toks[i]);
  let rows = '', t = 0, n = 1 << vars.length;
  for (let k = 0; k < n; k++) { const e = {}; vars.forEach((v, j) => e[v] = !((k >> (vars.length - 1 - j)) & 1)); const r = f(e); if (r) t++; rows += `<tr>${vars.map(v => `<td>${e[v] ? 'T' : 'F'}</td>`).join('')}<td class="${r ? 'T' : 'Fv'}">${r ? 'T' : 'F'}</td></tr>`; }
  const kind = t === n ? 'Tautology (always true)' : t === 0 ? 'Contradiction (always false)' : `Contingency (true in ${t} of ${n} rows)`;
  return `<div class="out">${n} rows · ${kind}</div><table class="tt"><tr>${vars.map(v => `<th>${v}</th>`).join('')}<th>${esc(src)}</th></tr>${rows}</table>`;
}

// ───────── settings ─────────
function renderSettings() {
  let voices = [];
  try { if (window.AndroidTTS) voices = JSON.parse(AndroidTTS.voices()); } catch (e) {}
  app.innerHTML = `<h1 class="page">Settings</h1>
   <div class="panel"><h3>🔊 Text to speech</h3><p>Uses ${window.DESKTOP ? "your computer's speech system" : "your phone's default text-to-speech engine"}. Lessons and questions are read aloud automatically; tap 🔊 on any card to replay or stop.</p>
    ${window.DESKTOP && !window.AndroidTTS ? '<p style="color:var(--gold)">No speech engine found. On Ubuntu or Mint, run: sudo apt install speech-dispatcher espeak-ng, then restart the app.</p>' : ''}
    <div class="switch"><span>Auto-read cards</span><input type="checkbox" id="ar" ${S.set.autoRead ? 'checked' : ''}></div>
    <label>Speech speed: <b id="rv">${S.set.rate.toFixed(1)}×</b></label><input type="range" id="rate" min="0.5" max="2" step="0.1" value="${S.set.rate}" style="width:100%">
    ${voices.length ? `<label>Voice</label><select id="voice"><option value="">Phone default</option>${voices.map(v => `<option ${v === S.set.voice ? 'selected' : ''}>${esc(v)}</option>`).join('')}</select>` : ''}
    <div style="margin-top:12px"><button class="btn ghost sm" id="test">▶ Test voice</button></div></div>
   <div class="panel"><h3>🔓 Lessons</h3><div class="switch"><span>Unlock all lessons</span><input type="checkbox" id="ul" ${S.set.unlockAll ? 'checked' : ''}></div></div>
   <div class="panel"><h3>📊 Progress</h3><p>${Object.keys(S.done).length} of ${ALL_LESSONS.length} lessons · ⚡ ${S.xp} XP · 🔥 ${S.streak}-day streak · ${S.mistakes.length} mistakes to review</p><button class="btn red sm" id="reset">Reset progress</button></div>
   <div class="panel"><h3>ℹ️ About</h3><p>Discrete Ops covers the WGU Applied Discrete Mathematics topics: logic and Boolean algebra, sets, functions and relations, graphs and network topologies, combinatorics and probability, number theory for cryptography, and access-control models. Confirm the exact objectives on your WGU course page.</p></div>`;
  $('#ar').onchange = e => { S.set.autoRead = e.target.checked; save(); if (!e.target.checked) stopSpeak(); };
  $('#rate').oninput = e => { S.set.rate = +e.target.value; $('#rv').textContent = S.set.rate.toFixed(1) + '×'; save(); };
  $('#ul').onchange = e => { S.set.unlockAll = e.target.checked; save(); };
  const v = $('#voice'); if (v) v.onchange = () => { S.set.voice = v.value; save(); if (v.value) applyVoice(); else toast('Restart the app to return to the phone default voice.'); };
  $('#test').onclick = () => speak('Hi Kristine! p implies q is equivalent to not p or q. 7 inverse mod 26 is 15.');
  let armed = false;
  $('#reset').onclick = e => {
    if (!armed) { armed = true; e.target.textContent = 'Tap again to confirm'; setTimeout(() => { armed = false; if (e.target.isConnected) e.target.textContent = 'Reset progress'; }, 3000); return; }
    S.done = {}; S.checks = {}; S.xp = 0; S.streak = 0; S.lastDay = ''; S.mistakes = []; S.best = {}; save(); toast('Progress reset'); render();
  };
}

document.addEventListener('keydown', e => { if (e.key === 'Escape' && window.handleBack) window.handleBack(); });
render();
})();

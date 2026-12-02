/* Aplicación: navegación, pantallas, práctica, parciales y examen final */
(function () {
  const U = APP.U, DB = APP.DB, E = APP.E, H = APP.H;
  const PASS = 70; // % para aprobar un parcial (7 sobre 10)
  const $ = (sel, root) => (root || document).querySelector(sel);
  const app = () => S.root || document.getElementById('app');
  const el = E.el;

  const S = { profile: null, settings: {}, stack: [], current: null, leaveGuard: null, timer: null };
  APP.S = S;

  /* ---------- Búsquedas en el contenido ---------- */
  const SUBJ_ORDER = ['ifotens', 'ecope', 'ipemat', 'ipc'];
  const subjects = () => SUBJ_ORDER.map((id) => APP.SUBJECTS.find((s) => s.id === id)).filter(Boolean);
  const subjById = (id) => APP.SUBJECTS.find((s) => s.id === id);
  const temaById = (id) => { for (const s of APP.SUBJECTS) { const t = s.temas.find((x) => x.id === id); if (t) return { s, t }; } return null; };
  const parcialById = (id) => { for (const s of APP.SUBJECTS) { const p = s.parciales.find((x) => x.id === id); if (p) return { s, p }; } return null; };

  /* ---------- Construcción de preguntas ---------- */
  function itemId(item) { return item.gen ? 'gen:' + item.id : item.id; }
  function makeQuestion(item, tema, rng) {
    let q;
    if (item.gen) { q = item.gen(rng); q.id = 'gen:' + item.id; }
    else q = JSON.parse(JSON.stringify(item));
    q.temaId = tema.id; q.temaName = tema.name;
    return E.prepare(q, rng);
  }
  // Elige `n` ítems de un tema priorizando los menos vistos y sin repetir fijos
  function pickFromTema(tema, n, seen, rng, usedIds) {
    const out = [];
    const genCount = {};
    let guard = 0;
    while (out.length < n && guard++ < 400) {
      const cands = tema.pool.filter((it) => {
        const id = itemId(it);
        if (!it.gen && usedIds.has(id)) return false;
        if (it.gen && (genCount[id] || 0) >= 2) return false;
        return true;
      });
      if (!cands.length) break;
      // peso: generadores con su w; fijos con peso mayor si no se vieron
      const weights = cands.map((it) => (it.gen ? (it.w || 1) * 1.2 : 1 / (1 + (seen[itemId(it)] || 0)) * 1.5));
      let tot = U.sum(weights), x = rng() * tot, k = 0;
      while (x > weights[k] && k < cands.length - 1) { x -= weights[k]; k++; }
      const it = cands[k];
      const id = itemId(it);
      usedIds.add(id); if (it.gen) genCount[id] = (genCount[id] || 0) + 1;
      try { out.push(makeQuestion(it, tema, rng)); } catch (e) { console.error('Error generando', id, e); }
    }
    return out;
  }
  // Reparte n preguntas entre temas (según mix o en partes iguales)
  function buildQuiz(temaIds, n, mix, seen, rng) {
    const counts = {};
    if (mix) Object.assign(counts, mix);
    else { temaIds.forEach((id) => (counts[id] = Math.floor(n / temaIds.length))); let rest = n - U.sum(Object.values(counts)); const order = rng.shuffle(temaIds); for (let i = 0; rest > 0; i++, rest--) counts[order[i % order.length]]++; }
    const used = new Set();
    let qs = [];
    temaIds.forEach((id) => { const t = temaById(id).t; qs = qs.concat(pickFromTema(t, counts[id] || 0, seen, rng, used)); });
    return rng.shuffle(qs);
  }

  /* ---------- Navegación ---------- */
  function go(screen, params, opts) {
    opts = opts || {};
    if (S.leaveGuard && !opts.force) { if (!S.leaveGuard()) return; }
    S.leaveGuard = null;
    stopTimer();
    if (!opts.replace && S.current) S.stack.push(S.current);
    S.current = { screen, params };
    if (!opts.replace) history.pushState({ n: S.stack.length }, '');
    render();
    window.scrollTo(0, 0);
  }
  function back() {
    if (S.leaveGuard) { if (!S.leaveGuard()) { history.pushState({}, ''); return; } }
    S.leaveGuard = null; stopTimer();
    if (S.stack.length) { S.current = S.stack.pop(); render(); window.scrollTo(0, 0); }
    else { S.current = { screen: 'home' }; render(); }
  }
  window.addEventListener('popstate', () => back());
  function goHome() { S.stack = []; go('home', null, { replace: true }); }

  function render() {
    const fn = SCREENS[S.current.screen];
    const host = document.getElementById('app');
    host.innerHTML = '';
    S.root = document.createElement('div'); S.root.className = 'screen';
    host.appendChild(S.root);
    Promise.resolve(fn(S.current.params || {})).catch((e) => {
      console.error(e);
      app().insertAdjacentHTML('beforeend', '<main class="page"><div class="card"><h3>Ocurrió un error</h3><p class="small">' + U.esc(e.message) + '</p><button class="btn" id="reloadbtn">Recargar</button></div></main>');
      const rb = document.getElementById('reloadbtn'); if (rb) rb.addEventListener('click', () => location.reload());
    });
  }

  function topbar(title, opts) {
    opts = opts || {};
    const bar = el('header', { class: 'topbar' });
    if (opts.back !== false) bar.appendChild(el('button', { class: 'iconbtn', 'aria-label': 'Volver', onclick: () => history.back() }, '←'));
    bar.appendChild(el('div', { class: 'title' }, title));
    if (opts.home !== false) bar.appendChild(el('button', { class: 'iconbtn', 'aria-label': 'Inicio', onclick: () => { if (S.leaveGuard && !S.leaveGuard()) return; S.leaveGuard = null; goHome(); } }, '🏠'));
    else bar.appendChild(el('span', { class: 'iconbtn ghost' }));
    return bar;
  }
  function page(title, opts) { const root = app(); root.appendChild(topbar(title, opts)); const main = el('main', { class: 'page' }); root.appendChild(main); return main; }

  function toast(msg) { const t = el('div', { class: 'toast' }, msg); document.body.appendChild(t); setTimeout(() => t.classList.add('show'), 10); setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 2500); }
  function confirmBox(msg, okText, cancelText) {
    return new Promise((res) => {
      const ov = el('div', { class: 'modal' });
      const box = el('div', { class: 'modalbox' }, '<p>' + msg + '</p>');
      const row = el('div', { class: 'row end' });
      row.appendChild(el('button', { class: 'btn ghost', onclick: () => { ov.remove(); res(false); } }, cancelText || 'Cancelar'));
      row.appendChild(el('button', { class: 'btn', onclick: () => { ov.remove(); res(true); } }, okText || 'Aceptar'));
      box.appendChild(row); ov.appendChild(box); document.body.appendChild(ov);
    });
  }
  function stopTimer() { if (S.timer) { clearInterval(S.timer); S.timer = null; } }

  /* ---------- Datos del perfil ---------- */
  async function attemptsOf(evalId) { const all = await DB.byProfile('attempts', S.profile.id); return all.filter((a) => a.evalId === evalId).sort((a, b) => b.date.localeCompare(a.date)); }
  async function bestOf(evalId) { const a = await attemptsOf(evalId); return a.length ? Math.max(...a.map((x) => x.pct)) : null; }
  async function allParcialesPassed() { for (const s of subjects()) for (const p of s.parciales) { const b = await bestOf(p.id); if (b === null || b < PASS) return false; } return true; }

  const fmtScore = (score, max) => U.fmt(U.round(score, 2)) + ' / ' + max;
  const pctBadge = (pct) => (pct === null ? '<span class="badge gray">Sin rendir</span>' : '<span class="badge ' + (pct >= PASS ? 'green' : 'red') + '">' + Math.round(pct) + '%</span>');

  /* ================= PANTALLAS ================= */
  const SCREENS = {};

  SCREENS.profiles = async function () {
    const root = app();
    const main = el('main', { class: 'page center-page' });
    root.appendChild(main);
    main.appendChild(el('div', { class: 'hero' }, '<div class="logo">📊🤖</div><h1>Camino al Ingreso</h1><p class="muted">Curso de Preingreso · Tecnicatura Superior en<br>Ciencia de Datos e Inteligencia Artificial</p>'));
    const profiles = await DB.all('profiles');
    if (profiles.length) {
      main.appendChild(el('h3', null, '¿Quién va a estudiar?'));
      const list = el('div', { class: 'list' });
      profiles.forEach((p) => {
        const b = el('button', { class: 'card clickable profile' }, '<span class="avatar">' + U.esc(p.name[0].toUpperCase()) + '</span><span><b>' + U.esc(p.name) + '</b></span>');
        b.addEventListener('click', async () => { S.profile = p; await DB.setSetting('lastProfile', p.id); goHome(); });
        list.appendChild(b);
      });
      main.appendChild(list);
    }
    const form = el('div', { class: 'card' }, '<h3>' + (profiles.length ? 'Agregar otra persona' : '¡Bienvenida/o! ¿Cómo te llamás?') + '</h3>');
    const inp = el('input', { type: 'text', class: 'textinput', placeholder: 'Tu nombre', maxlength: '30' });
    const btn = el('button', { class: 'btn block' }, 'Empezar');
    btn.addEventListener('click', async () => {
      const name = inp.value.trim(); if (!name) { inp.focus(); return; }
      const id = await DB.add('profiles', { name, created: U.today() });
      S.profile = { id, name }; await DB.setSetting('lastProfile', id); goHome(); toast('¡Hola, ' + U.esc(name) + '! 👋');
    });
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') btn.click(); });
    form.appendChild(inp); form.appendChild(btn); main.appendChild(form);
  };

  SCREENS.home = async function () {
    if (!S.profile) { S.current = { screen: 'profiles' }; return render(); }
    const root = app();
    const bar = el('header', { class: 'topbar' });
    bar.appendChild(el('button', { class: 'iconbtn', 'aria-label': 'Cambiar perfil', onclick: () => go('profiles') }, '👤'));
    bar.appendChild(el('div', { class: 'title' }, 'Camino al Ingreso'));
    bar.appendChild(el('button', { class: 'iconbtn', 'aria-label': 'Ajustes', onclick: () => go('settings') }, '⚙️'));
    root.appendChild(bar);
    const main = el('main', { class: 'page' }); root.appendChild(main);

    // Progreso global
    let totalT = 0, doneT = 0, totalP = 0, passP = 0;
    const subjStats = {};
    for (const s of subjects()) {
      let d = 0; for (const t of s.temas) { totalT++; const pr = await DB.getProgress(S.profile.id, t.id); if (pr.lessonDone) { doneT++; d++; } }
      let pp = 0; for (const p of s.parciales) { totalP++; const b = await bestOf(p.id); if (b !== null && b >= PASS) { passP++; pp++; } }
      subjStats[s.id] = { lessons: d, parciales: pp };
    }
    const prog = Math.round(((doneT + passP * 2) / (totalT + totalP * 2)) * 100);
    main.appendChild(el('div', { class: 'card hello' }, `<h2>¡Hola, ${U.esc(S.profile.name)}! 👋</h2><p class="muted">Tu avance en el curso</p><div class="progress big"><div style="width:${prog}%"></div></div><p><b>${prog}%</b> · ${doneT}/${totalT} lecciones leídas · ${passP}/${totalP} parciales aprobados</p>`));

    // Siguiente paso recomendado
    const next = await recommend();
    if (next) {
      const c = el('div', { class: 'card next clickable' }, '<div class="muted small">👉 Siguiente paso recomendado</div><div class="nexttitle">' + next.label + '</div>');
      c.addEventListener('click', next.action); main.appendChild(c);
    }

    main.appendChild(el('h3', { class: 'section' }, '📚 Materias'));
    const grid = el('div', { class: 'grid' });
    subjects().forEach((s) => {
      const st = subjStats[s.id];
      const pct = Math.round(((st.lessons + st.parciales * 2) / (s.temas.length + s.parciales.length * 2)) * 100);
      const c = el('button', { class: 'card clickable subj', style: '--c:' + s.color },
        `<div class="subjicon">${s.icon}</div><div class="subjname"><b>${s.short}</b><br><span class="small muted">${s.name}</span></div>` +
        (s.final ? '<span class="badge orange small">Entra en el examen de ingreso</span>' : '') +
        `<div class="progress"><div style="width:${pct}%"></div></div><div class="small muted">${st.lessons}/${s.temas.length} temas · ${st.parciales}/${s.parciales.length} parciales</div>`);
      c.addEventListener('click', () => go('subject', { id: s.id }));
      grid.appendChild(c);
    });
    main.appendChild(grid);

    // Examen final
    const unlocked = (await allParcialesPassed()) || (await DB.getSetting('unlockAll', false));
    const bestFinal = await bestOf('final');
    const fc = el('div', { class: 'card final ' + (unlocked ? 'clickable' : 'locked') },
      `<div class="finalicon">${unlocked ? '🏁' : '🔒'}</div><div><b>Examen final de ingreso (simulacro)</b><br><span class="small">${unlocked ? 'ECOPE (25 preguntas) + IPEMAT (25 preguntas), como el examen real.' : 'Se desbloquea cuando apruebes todos los parciales (70% o más).'}</span>${bestFinal !== null ? '<br>Mejor resultado: ' + pctBadge(bestFinal) : ''}</div>`);
    if (unlocked) fc.addEventListener('click', () => go('finalIntro'));
    main.appendChild(fc);

    const row = el('div', { class: 'row wrap' });
    row.appendChild(el('button', { class: 'btn ghost', onclick: () => go('history') }, '📈 Mi historial'));
    row.appendChild(el('button', { class: 'btn ghost', onclick: () => go('help') }, '❓ Cómo usar la app'));
    main.appendChild(row);
  };

  async function recommend() {
    for (const s of subjects()) {
      for (const t of s.temas) { const pr = await DB.getProgress(S.profile.id, t.id); if (!pr.lessonDone) return { label: `${s.icon} ${s.short}: leer "${t.name}"`, action: () => go('lesson', { tema: t.id }) }; }
      for (const p of s.parciales) { const b = await bestOf(p.id); if (b === null || b < PASS) return { label: `${s.icon} ${s.short}: rendir "${p.name}"`, action: () => go('examIntro', { id: p.id }) }; }
    }
    return { label: '🏁 Rendir el examen final de ingreso', action: () => go('finalIntro') };
  }

  SCREENS.subject = async function ({ id }) {
    const s = subjById(id);
    const main = page(s.icon + ' ' + s.short);
    main.appendChild(el('div', { class: 'card', style: 'border-left:6px solid ' + s.color }, `<h2>${s.name}</h2><p>${s.intro}</p>`));
    main.appendChild(el('h3', { class: 'section' }, '📖 Temas'));
    main.appendChild(el('p', { class: 'muted small' }, 'Para cada tema: primero leé la explicación y después hacé la actividad de práctica (es ilimitada y cambia cada vez).'));
    for (const [i, t] of s.temas.entries()) {
      const pr = await DB.getProgress(S.profile.id, t.id);
      const acc = pr.practiced ? Math.round((pr.correct / pr.practiced) * 100) : null;
      const c = el('div', { class: 'card tema' });
      c.innerHTML = `<div class="temahead"><span class="temanum">${i + 1}</span><b>${t.name}</b></div>` +
        `<div class="small muted">${pr.lessonDone ? '✅ Lección leída' : '⬜ Lección sin leer'} · ${pr.practiced ? `🎯 ${pr.practiced} ejercicios (${acc}% bien)` : 'Sin práctica todavía'}</div>`;
      const row = el('div', { class: 'row' });
      row.appendChild(el('button', { class: 'btn small ' + (pr.lessonDone ? 'ghost' : ''), onclick: () => go('lesson', { tema: t.id }) }, '📘 Lección'));
      row.appendChild(el('button', { class: 'btn small ' + (pr.lessonDone ? '' : 'ghost'), onclick: () => go('activityIntro', { tema: t.id }) }, '✏️ Actividad'));
      c.appendChild(row); main.appendChild(c);
    }
    main.appendChild(el('h3', { class: 'section' }, '📝 Evaluaciones parciales'));
    main.appendChild(el('p', { class: 'muted small' }, `Se aprueban con 70% (7 de 10). Podés repetirlas las veces que quieras: cada intento trae preguntas distintas.`));
    for (const p of s.parciales) {
      const at = await attemptsOf(p.id); const best = at.length ? Math.max(...at.map((a) => a.pct)) : null;
      const c = el('div', { class: 'card' }, `<b>${p.name}</b><div class="small muted">${p.n} preguntas · ${at.length} intento(s) · Mejor: ${pctBadge(best)}</div>`);
      const row = el('div', { class: 'row' });
      row.appendChild(el('button', { class: 'btn small', onclick: () => go('examIntro', { id: p.id }) }, best === null ? '▶ Rendir' : '🔁 Volver a rendir'));
      if (at.length) row.appendChild(el('button', { class: 'btn small ghost', onclick: () => go('history', { evalId: p.id }) }, 'Ver intentos'));
      c.appendChild(row); main.appendChild(c);
    }
  };

  SCREENS.lesson = async function ({ tema, pageIdx }) {
    const { s, t } = temaById(tema);
    const i = pageIdx || 0; const L = t.lesson;
    const main = page(s.short + ' · Lección');
    main.appendChild(el('div', { class: 'small muted' }, t.name + ' · Parte ' + (i + 1) + ' de ' + L.length));
    const dots = el('div', { class: 'dots' }); L.forEach((_, k) => dots.appendChild(el('span', { class: k === i ? 'on' : (k < i ? 'done' : '') }))); main.appendChild(dots);
    main.appendChild(el('article', { class: 'card lesson' }, '<h2>' + L[i].title + '</h2>' + L[i].html));
    const row = el('div', { class: 'row between' });
    row.appendChild(el('button', { class: 'btn ghost', disabled: i === 0 ? 'disabled' : null, onclick: () => go('lesson', { tema, pageIdx: i - 1 }, { replace: true }) }, '← Anterior'));
    if (i < L.length - 1) row.appendChild(el('button', { class: 'btn', onclick: () => go('lesson', { tema, pageIdx: i + 1 }, { replace: true }) }, 'Siguiente →'));
    else row.appendChild(el('button', { class: 'btn green', onclick: async () => { await DB.updateProgress(S.profile.id, t.id, (p) => (p.lessonDone = true)); toast('✅ Lección completada'); go('activityIntro', { tema }, { replace: true }); } }, '✔ Terminé: ir a la actividad'));
    if (i === 0) row.firstChild.disabled = true;
    main.appendChild(row);
  };

  SCREENS.activityIntro = async function ({ tema }) {
    const { s, t } = temaById(tema);
    const main = page(s.short + ' · Actividad');
    main.appendChild(el('div', { class: 'card' }, `<h2>✏️ Actividad: ${t.name}</h2>${t.activity}` +
      H.box('tip', 'ℹ️ Cómo funciona', '<ul><li>Te aparece un ejercicio por vez.</li><li>Respondé y tocá <b>Comprobar</b>: vas a ver si está bien y la explicación.</li><li>Los ejercicios cambian cada vez (los de matemática usan números distintos).</li><li>Podés practicar todo lo que quieras y salir cuando quieras con <b>Terminar</b>.</li><li>Cuando aparece <b>✏️ Resolvé en papel</b>, hacé la cuenta en tu hoja antes de elegir.</li></ul>')));
    const row = el('div', { class: 'row' });
    row.appendChild(el('button', { class: 'btn ghost', onclick: () => go('lesson', { tema }) }, '📘 Repasar la lección'));
    row.appendChild(el('button', { class: 'btn', onclick: () => go('practice', { tema }, { replace: true }) }, '▶ Empezar'));
    main.appendChild(row);
  };

  SCREENS.practice = async function ({ tema }) {
    const { s, t } = temaById(tema);
    const main = page(s.short + ' · Práctica');
    const stats = el('div', { class: 'practicestats' }); main.appendChild(stats);
    const box = el('div'); main.appendChild(box);
    const fb = el('div'); main.appendChild(fb);
    const actions = el('div', { class: 'row between sticky' }); main.appendChild(actions);
    let done = 0, good = 0, streak = 0; const recent = [];
    const seen = await DB.seenMap(S.profile.id);
    const rng = U.makeRng(U.newSeed());
    const drawStats = () => (stats.innerHTML = `<span>📝 ${done} hechos</span><span>✅ ${good} bien</span><span>🔥 Racha: ${streak}</span>`);

    function nextQ() {
      fb.innerHTML = ''; actions.innerHTML = '';
      let item, guard = 0;
      do { const cands = t.pool; const w = cands.map((it) => (it.gen ? (it.w || 1) * 1.2 : 1 / (1 + (seen[itemId(it)] || 0)))); let tot = U.sum(w), x = rng() * tot, k = 0; while (x > w[k] && k < w.length - 1) { x -= w[k]; k++; } item = cands[k]; } while (recent.includes(itemId(item)) && guard++ < 30);
      recent.push(itemId(item)); if (recent.length > Math.min(6, t.pool.length - 1)) recent.shift();
      const q = makeQuestion(item, t, rng);
      let resp;
      const view = E.render(box, q, { allowHint: true, onChange: (r) => { resp = r; check.disabled = !E.isAnswered(q, r); } });
      resp = view.get();
      const check = el('button', { class: 'btn', disabled: E.isAnswered(q, resp) ? null : 'disabled' }, 'Comprobar');
      if (!E.isAnswered(q, resp)) check.disabled = true; else check.disabled = false;
      const end = el('button', { class: 'btn ghost', onclick: () => finish() }, 'Terminar');
      actions.appendChild(end); actions.appendChild(check);
      check.addEventListener('click', async () => {
        resp = view.get();
        const sc = E.grade(q, resp);
        done++; if (sc >= 0.999) { good++; streak++; } else streak = 0;
        drawStats();
        E.markCard(view.card, q, resp);
        fb.innerHTML = E.feedbackHTML(q, resp, sc);
        actions.innerHTML = '';
        actions.appendChild(el('button', { class: 'btn ghost', onclick: () => finish() }, 'Terminar'));
        actions.appendChild(el('button', { class: 'btn', onclick: () => { nextQ(); window.scrollTo(0, 0); } }, 'Siguiente →'));
        await DB.updateProgress(S.profile.id, t.id, (p) => { p.practiced++; if (sc >= 0.999) p.correct++; });
        if (!q.id.startsWith('gen:')) { await DB.markSeen(S.profile.id, [q.id]); seen[q.id] = (seen[q.id] || 0) + 1; }
        fb.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    }
    function finish() {
      box.innerHTML = ''; fb.innerHTML = ''; actions.innerHTML = '';
      const pct = done ? Math.round((good / done) * 100) : 0;
      box.appendChild(el('div', { class: 'card center' }, `<h2>${done ? (pct >= 70 ? '🎉 ¡Muy bien!' : '💪 ¡Seguí practicando!') : 'Práctica terminada'}</h2><p>Hiciste <b>${done}</b> ejercicios y respondiste bien <b>${good}</b> (${pct}%).</p>` + (done && pct < 70 ? '<p class="muted">Te recomiendo repasar la lección y volver a intentar.</p>' : '')));
      const row = el('div', { class: 'row' });
      row.appendChild(el('button', { class: 'btn ghost', onclick: () => history.back() }, 'Volver a la materia'));
      row.appendChild(el('button', { class: 'btn', onclick: () => { done = good = streak = 0; drawStats(); nextQ(); } }, '🔁 Practicar más'));
      box.appendChild(row);
    }
    drawStats(); nextQ();
  };

  /* ---------- Parciales ---------- */
  SCREENS.examIntro = async function ({ id }) {
    const { s, p } = parcialById(id);
    const main = page(s.short + ' · Parcial');
    const at = await attemptsOf(id);
    const temas = p.temas.map((tid) => '<li>' + temaById(tid).t.name + '</li>').join('');
    main.appendChild(el('div', { class: 'card' }, `<h2>📝 ${p.name}</h2><p>Esta evaluación tiene <b>${p.n} preguntas</b> elegidas al azar de estos temas:</p><ul>${temas}</ul>` +
      H.box('tip', 'ℹ️ Antes de empezar', `<ul><li>Tené a mano <b>lápiz, papel y calculadora</b>.</li><li>Podés moverte entre las preguntas y cambiar respuestas antes de entregar.</li><li>No hay límite de tiempo.</li><li>Al entregar vas a ver tu nota y la corrección de cada pregunta con su explicación.</li><li>Se aprueba con <b>70% o más</b> (7 de 10).</li><li>Podés repetirla todas las veces que quieras: cada intento trae preguntas diferentes.</li></ul>`) +
      (at.length ? `<p>Intentos anteriores: <b>${at.length}</b> · Mejor resultado: ${pctBadge(Math.max(...at.map((a) => a.pct)))}</p>` : '')));
    main.appendChild(el('button', { class: 'btn block', onclick: () => go('exam', { kind: 'parcial', id }, { replace: true }) }, '▶ Comenzar evaluación'));
  };

  // Motor de evaluación (parcial o parte del final)
  SCREENS.exam = async function (params) {
    const isFinal = params.kind === 'final';
    let title, qs, sequential = false, minutes = 0, evalId, evalTitle, subjName;
    const seen = await DB.seenMap(S.profile.id);
    const rng = U.makeRng(U.newSeed());
    if (isFinal) {
      const part = params.part; // 0 = ECOPE, 1 = IPEMAT
      const s = subjById(part === 0 ? 'ecope' : 'ipemat');
      subjName = s.short;
      qs = params.questions || buildQuiz(Object.keys(s.final.mix), s.final.n, s.final.mix, seen, rng);
      sequential = params.mode !== 'free'; minutes = params.mode === 'free' ? 0 : s.final.minutes;
      title = 'Final · ' + s.short; evalId = 'final'; evalTitle = 'Examen final de ingreso';
    } else {
      const { s, p } = parcialById(params.id);
      qs = buildQuiz(p.temas, p.n, p.mix, seen, rng);
      title = s.short + ' · ' + p.name.split('—')[0].trim(); evalId = p.id; evalTitle = p.name;
    }
    const main = page(title, { home: true });
    const resp = qs.map((q) => E.emptyResponse(q));
    let idx = 0; const start = Date.now();
    let submitted = false;
    S.leaveGuard = () => submitted || window.confirm('¿Seguro que querés salir? Se va a perder este intento.');

    const head = el('div', { class: 'examhead' }); main.appendChild(head);
    const nav = el('div', { class: 'qnav' }); if (!sequential) main.appendChild(nav);
    const box = el('div'); main.appendChild(box);
    const actions = el('div', { class: 'row between sticky' }); main.appendChild(actions);

    let deadline = minutes ? start + minutes * 60000 : 0;
    const timerEl = el('span', { class: 'timer' });
    function tick() {
      if (!deadline) return;
      const left = deadline - Date.now();
      if (left <= 0) { stopTimer(); toast('⏰ Se terminó el tiempo. Se entrega automáticamente.'); submit(); return; }
      const m = Math.floor(left / 60000), s2 = Math.floor((left % 60000) / 1000);
      timerEl.textContent = '⏱ ' + m + ':' + String(s2).padStart(2, '0');
      timerEl.classList.toggle('warn', left < 5 * 60000);
    }
    function drawHead() {
      const answered = resp.filter((r, i) => E.isAnswered(qs[i], r)).length;
      head.innerHTML = `<span>Pregunta <b>${idx + 1}</b> de ${qs.length}</span><span>Respondidas: ${answered}/${qs.length}</span>`;
      if (deadline) head.appendChild(timerEl);
    }
    function drawNav() {
      nav.innerHTML = '';
      qs.forEach((q, i) => { const b = el('button', { class: 'qdot' + (i === idx ? ' cur' : '') + (E.isAnswered(q, resp[i]) ? ' ans' : '') }, String(i + 1)); b.addEventListener('click', () => { idx = i; show(); }); nav.appendChild(b); });
    }
    function show() {
      drawHead(); if (!sequential) drawNav();
      E.render(box, qs[idx], { number: idx + 1, total: qs.length, response: resp[idx], onChange: (r) => { resp[idx] = r; drawHead(); if (!sequential) drawNav(); updateBtns(); } });
      actions.innerHTML = '';
      if (!sequential) actions.appendChild(el('button', { class: 'btn ghost', disabled: idx === 0 ? 'disabled' : null, onclick: () => { idx--; show(); window.scrollTo(0, 0); } }, '← Anterior'));
      else actions.appendChild(el('span', { class: 'small muted' }, 'No se puede volver atrás'));
      const last = idx === qs.length - 1;
      const nb = el('button', { class: 'btn' + (last ? ' green' : '') }, last ? 'Entregar' : 'Siguiente →');
      nb.addEventListener('click', async () => {
        if (sequential && !E.isAnswered(qs[idx], resp[idx])) { const ok = await confirmBox('No respondiste esta pregunta. Si avanzás, ya no vas a poder volver. ¿Avanzar igual?', 'Avanzar', 'Quedarme'); if (!ok) return; }
        if (last) { const pend = resp.filter((r, i) => !E.isAnswered(qs[i], r)).length; const ok = await confirmBox(pend ? `Te quedan <b>${pend}</b> pregunta(s) sin responder. ¿Entregar igual?` : '¿Entregar la evaluación?', 'Entregar', 'Revisar'); if (ok) submit(); return; }
        idx++; show(); window.scrollTo(0, 0);
      });
      actions.appendChild(nb);
      function updateBtns() { /* sin cambios */ }
    }
    async function submit() {
      if (submitted) return; submitted = true; stopTimer();
      const items = qs.map((q, i) => ({ q, r: resp[i], score: E.grade(q, resp[i]) }));
      const score = U.round(U.sum(items.map((x) => x.score)), 2);
      const pct = U.round((score / qs.length) * 100, 1);
      const dur = Date.now() - start;
      const statics = qs.filter((q) => !q.id.startsWith('gen:')).map((q) => q.id);
      await DB.markSeen(S.profile.id, statics);
      for (const it of items) await DB.updateProgress(S.profile.id, it.q.temaId, (p) => { p.practiced++; if (it.score >= 0.999) p.correct++; });
      if (isFinal) {
        const parts = (params.parts || []).concat([{ subj: subjName, items, score, max: qs.length, pct, durationMs: dur }]);
        if (params.part === 0) { S.leaveGuard = null; go('finalBetween', { parts, mode: params.mode }, { replace: true, force: true }); return; }
        const totScore = U.sum(parts.map((p) => p.score)), totMax = U.sum(parts.map((p) => p.max));
        const totPct = U.round((totScore / totMax) * 100, 1);
        const id = await DB.add('attempts', { profileId: S.profile.id, kind: 'final', evalId: 'final', title: evalTitle, date: U.today(), score: totScore, max: totMax, pct: totPct, passed: totPct >= PASS, durationMs: U.sum(parts.map((p) => p.durationMs)), parts, mode: params.mode });
        S.leaveGuard = null; go('result', { attemptId: id, fresh: true }, { replace: true, force: true });
      } else {
        const id = await DB.add('attempts', { profileId: S.profile.id, kind: 'parcial', evalId, title: evalTitle, date: U.today(), score, max: qs.length, pct, passed: pct >= PASS, durationMs: dur, parts: [{ subj: '', items, score, max: qs.length, pct }] });
        S.leaveGuard = null; go('result', { attemptId: id, fresh: true }, { replace: true, force: true });
      }
    }
    if (deadline) { tick(); S.timer = setInterval(tick, 1000); }
    show();
  };

  /* ---------- Examen final ---------- */
  SCREENS.finalIntro = async function () {
    const main = page('Examen final');
    const at = await attemptsOf('final');
    main.appendChild(el('div', { class: 'card' }, `<h2>🏁 Examen final de ingreso (simulacro)</h2><p>Está armado como el examen real de ingreso a la Tecnicatura:</p>
      <ol><li><b>ECOPE</b> — Estrategias de Comprensión y Producción Escrita: <b>25 preguntas</b>, 2 horas.</li><li><b>IPEMAT</b> — Introducción al Pensamiento Matemático: <b>25 preguntas</b>, 2 horas.</li></ol>` +
      H.box('tip', '📋 Recomendaciones (como en el examen real)', '<ul><li>Ubicate en un lugar tranquilo y asegurate de tener tiempo.</li><li>Tené a mano lápiz, papel y calculadora científica.</li><li>Leé atentamente cada consigna.</li><li>En el <b>modo examen real</b> las preguntas son secuenciales: <b>una vez que pasás a la siguiente, no podés volver</b>. Revisá tu respuesta antes de avanzar.</li><li>Si tenés que escribir un número decimal, usá la <b>coma</b> (2,5).</li><li>Cada parte se entrega sola al terminar el tiempo.</li><li>A diferencia del examen real, al final vas a ver tu nota y la corrección completa.</li></ul>') +
      (at.length ? `<p>Intentos anteriores: <b>${at.length}</b> · Mejor resultado: ${pctBadge(Math.max(...at.map((a) => a.pct)))}</p>` : '')));
    main.appendChild(el('button', { class: 'btn block', onclick: () => go('exam', { kind: 'final', part: 0, mode: 'real', parts: [] }, { replace: true }) }, '▶ Modo examen real (con tiempo, sin volver atrás)'));
    main.appendChild(el('button', { class: 'btn block ghost', onclick: () => go('exam', { kind: 'final', part: 0, mode: 'free', parts: [] }, { replace: true }) }, '📝 Modo práctica (sin tiempo, podés volver atrás)'));
  };
  SCREENS.finalBetween = function ({ parts, mode }) {
    const main = page('Examen final', { back: false, home: false });
    S.leaveGuard = () => window.confirm('Si salís ahora se pierde el examen. ¿Salir?');
    main.appendChild(el('div', { class: 'card center' }, `<h2>✅ Terminaste la parte de ECOPE</h2><p>Ahora sigue <b>IPEMAT</b> (25 preguntas${mode === 'real' ? ', 2 horas' : ''}).</p><p class="muted">Tomate unos minutos para descansar, tomar agua y preparar lápiz, papel y calculadora.</p>`));
    main.appendChild(el('button', { class: 'btn block', onclick: () => { S.leaveGuard = null; go('exam', { kind: 'final', part: 1, mode, parts }, { replace: true, force: true }); } }, '▶ Comenzar IPEMAT'));
  };

  /* ---------- Resultados y revisión ---------- */
  SCREENS.result = async function ({ attemptId, fresh }) {
    const a = await DB.get('attempts', attemptId);
    const main = page('Resultado');
    const isFinal = a.kind === 'final';
    let msg, emoji;
    if (isFinal) {
      if (a.pct >= 80) { emoji = '🏆'; msg = '¡Excelente! Estás muy bien preparada/o para el examen de ingreso.'; }
      else if (a.pct >= 60) { emoji = '👍'; msg = 'Buen nivel. Repasá los temas donde fallaste y volvé a intentarlo para llegar al 80%.'; }
      else { emoji = '📚'; msg = 'Todavía hay que repasar. Mirá qué temas te costaron, practicalos y volvé a rendir.'; }
    } else { emoji = a.passed ? '🎉' : '💪'; msg = a.passed ? '¡Aprobaste el parcial!' : 'Todavía no alcanzaste el 70%. Repasá y volvé a intentarlo: vas a tener preguntas nuevas.'; }
    const card = el('div', { class: 'card center result ' + (a.pct >= PASS ? 'pass' : 'fail') }, `<div class="bigemoji">${emoji}</div><h2>${U.esc(a.title)}</h2><div class="score">${fmtScore(a.score, a.max)}</div><div class="pct">${U.fmt(a.pct)}%</div><p>${msg}</p><p class="small muted">${U.dateStr(a.date)} · Tiempo: ${U.durStr(a.durationMs)}</p>`);
    main.appendChild(card);
    if (isFinal && a.parts.length > 1) main.appendChild(el('div', { class: 'card' }, H.table(['Parte', 'Puntaje', '%'], a.parts.map((p) => [p.subj, fmtScore(p.score, p.max), U.fmt(p.pct) + '%'])) + '<p class="small muted">Meta sugerida: 80% o más en cada parte (20 de 25).</p>'));
    // Resultado por tema
    const byTema = {};
    a.parts.forEach((p) => p.items.forEach((it) => { const k = it.q.temaName; byTema[k] = byTema[k] || { s: 0, n: 0, id: it.q.temaId }; byTema[k].s += it.score; byTema[k].n++; }));
    const rows = Object.entries(byTema).map(([k, v]) => [k, U.fmt(U.round(v.s, 2)) + ' / ' + v.n, `<div class="progress mini"><div style="width:${Math.round((v.s / v.n) * 100)}%"></div></div>`]);
    main.appendChild(el('div', { class: 'card' }, '<h3>Resultado por tema</h3>' + H.table(['Tema', 'Puntaje', ''], rows)));
    const weak = Object.values(byTema).filter((v) => v.s / v.n < 0.6);
    if (weak.length) {
      const c = el('div', { class: 'card' }, '<h3>📌 Para repasar</h3>');
      weak.forEach((v) => { const t = temaById(v.id); if (!t) return; const b = el('button', { class: 'btn small ghost' }, '✏️ ' + t.t.name); b.addEventListener('click', () => go('activityIntro', { tema: v.id })); c.appendChild(b); });
      main.appendChild(c);
    }
    const row = el('div', { class: 'row wrap' });
    row.appendChild(el('button', { class: 'btn', onclick: () => go('review', { attemptId }) }, '🔍 Ver corrección completa'));
    row.appendChild(el('button', { class: 'btn ghost', onclick: () => { if (isFinal) go('finalIntro', null, { replace: true }); else go('examIntro', { id: a.evalId }, { replace: true }); } }, '🔁 Volver a rendir'));
    main.appendChild(row);
    if (fresh && a.pct >= PASS) { celebrate(); }
  };

  SCREENS.review = async function ({ attemptId }) {
    const a = await DB.get('attempts', attemptId);
    const main = page('Corrección');
    main.appendChild(el('p', { class: 'muted' }, U.esc(a.title) + ' · ' + U.dateStr(a.date)));
    const filter = el('div', { class: 'row' });
    let onlyWrong = false;
    const list = el('div');
    const drawList = () => {
      list.innerHTML = ''; let n = 0;
      a.parts.forEach((p) => {
        if (a.parts.length > 1) list.appendChild(el('h3', { class: 'section' }, p.subj));
        p.items.forEach((it, i) => {
          n++;
          if (onlyWrong && it.score >= 0.999) return;
          const box = el('div', { class: 'reviewitem' });
          const v = E.render(box, it.q, { number: i + 1, total: p.items.length, response: it.r, locked: true });
          E.markCard(v.card, it.q, it.r);
          box.insertAdjacentHTML('beforeend', E.feedbackHTML(it.q, it.r, it.score));
          list.appendChild(box);
        });
      });
    };
    const tg = el('button', { class: 'btn small ghost' }, 'Mostrar solo las incorrectas');
    tg.addEventListener('click', () => { onlyWrong = !onlyWrong; tg.textContent = onlyWrong ? 'Mostrar todas' : 'Mostrar solo las incorrectas'; drawList(); });
    filter.appendChild(tg); main.appendChild(filter); main.appendChild(list); drawList();
  };

  SCREENS.history = async function ({ evalId }) {
    const main = page('Mi historial');
    let at = (await DB.byProfile('attempts', S.profile.id)).sort((a, b) => b.date.localeCompare(a.date));
    if (evalId) at = at.filter((a) => a.evalId === evalId);
    // Resumen por materia (práctica)
    if (!evalId) {
      const rows = [];
      for (const s of subjects()) { let p = 0, c = 0; for (const t of s.temas) { const pr = await DB.getProgress(S.profile.id, t.id); p += pr.practiced; c += pr.correct; } rows.push([s.icon + ' ' + s.short, p, p ? Math.round((c / p) * 100) + '%' : '—']); }
      main.appendChild(el('div', { class: 'card' }, '<h3>🎯 Ejercicios por materia</h3>' + H.table(['Materia', 'Respondidos', 'Aciertos'], rows)));
      // Evolución de evaluaciones
      const fin = at.filter((a) => a.kind === 'final').slice().reverse();
      if (fin.length > 1) main.appendChild(el('div', { class: 'card' }, '<h3>📈 Evolución en el examen final</h3>' + H.bars(fin.map((_, i) => '#' + (i + 1)), fin.map((a) => Math.round(a.pct)), '%')));
    }
    main.appendChild(el('h3', { class: 'section' }, '📝 Evaluaciones rendidas'));
    if (!at.length) main.appendChild(el('p', { class: 'muted' }, 'Todavía no rendiste ninguna evaluación.'));
    at.forEach((a) => {
      const c = el('button', { class: 'card clickable histitem' }, `<div><b>${U.esc(a.title)}</b><div class="small muted">${U.dateStr(a.date)} · ${U.durStr(a.durationMs)}${a.mode === 'free' ? ' · modo práctica' : ''}</div></div><div class="right">${fmtScore(a.score, a.max)}<br>${pctBadge(a.pct)}</div>`);
      c.addEventListener('click', () => go('result', { attemptId: a.id }));
      main.appendChild(c);
    });
  };

  SCREENS.settings = async function () {
    const main = page('Ajustes');
    const unlock = await DB.getSetting('unlockAll', false);
    const dark = await DB.getSetting('dark', false);
    const big = await DB.getSetting('bigText', false);
    const c1 = el('div', { class: 'card' }, '<h3>👤 Perfil</h3>');
    const inp = el('input', { type: 'text', class: 'textinput', value: S.profile.name, maxlength: '30' });
    c1.appendChild(inp);
    c1.appendChild(el('button', { class: 'btn small', onclick: async () => { const n = inp.value.trim(); if (!n) return; S.profile.name = n; await DB.put('profiles', S.profile); toast('Nombre guardado'); } }, 'Guardar nombre'));
    main.appendChild(c1);

    const c2 = el('div', { class: 'card' }, '<h3>🎨 Pantalla</h3>');
    const sw = (label, val, fn) => { const l = el('label', { class: 'switch' }); const i = el('input', { type: 'checkbox' }); i.checked = val; i.addEventListener('change', () => fn(i.checked)); l.appendChild(i); l.appendChild(el('span', null, label)); return l; };
    c2.appendChild(sw('Modo oscuro', dark, async (v) => { await DB.setSetting('dark', v); applyLook(); }));
    c2.appendChild(sw('Letra más grande', big, async (v) => { await DB.setSetting('bigText', v); applyLook(); }));
    main.appendChild(c2);

    const c3 = el('div', { class: 'card' }, '<h3>🔓 Examen final</h3><p class="small muted">Normalmente se desbloquea al aprobar todos los parciales. Podés habilitarlo ahora para tomar un diagnóstico.</p>');
    c3.appendChild(sw('Desbloquear el examen final', unlock, async (v) => { await DB.setSetting('unlockAll', v); toast(v ? 'Examen final desbloqueado' : 'Examen final bloqueado hasta aprobar los parciales'); }));
    main.appendChild(c3);

    const c4 = el('div', { class: 'card' }, '<h3>💾 Copia de seguridad</h3><p class="small muted">Todo se guarda en la base de datos de este dispositivo. Podés exportar una copia (archivo .json) para pasarla a otro dispositivo o guardarla.</p>');
    c4.appendChild(el('button', { class: 'btn small', onclick: async () => { const data = await DB.exportAll(); const blob = new Blob([JSON.stringify(data)], { type: 'application/json' }); const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'preingreso-copia-' + new Date().toISOString().slice(0, 10) + '.json'; document.body.appendChild(a); a.click(); a.remove(); toast('Copia descargada'); } }, '⬇ Exportar copia'));
    const file = el('input', { type: 'file', accept: '.json,application/json', class: 'hidden' });
    file.addEventListener('change', async () => { const f = file.files[0]; if (!f) return; try { const data = JSON.parse(await f.text()); if (!(await confirmBox('Esto reemplaza todos los datos actuales por los de la copia. ¿Continuar?', 'Importar'))) return; await DB.importAll(data); toast('Copia importada'); S.profile = null; S.stack = []; go('profiles', null, { replace: true }); } catch (e) { toast('No se pudo importar: ' + e.message); } });
    c4.appendChild(file);
    c4.appendChild(el('button', { class: 'btn small ghost', onclick: () => file.click() }, '⬆ Importar copia'));
    main.appendChild(c4);

    const c5 = el('div', { class: 'card danger' }, '<h3>⚠️ Borrar</h3>');
    c5.appendChild(el('button', { class: 'btn small red', onclick: async () => { if (!(await confirmBox(`¿Borrar el perfil de <b>${U.esc(S.profile.name)}</b> con todo su progreso e intentos? No se puede deshacer.`, 'Borrar'))) return; await DB.deleteProfile(S.profile.id); S.profile = null; S.stack = []; go('profiles', null, { replace: true }); toast('Perfil borrado'); } }, 'Borrar este perfil'));
    main.appendChild(c5);
    main.appendChild(el('p', { class: 'small muted center' }, 'Camino al Ingreso v' + APP.VERSION + ' · Datos guardados solo en este dispositivo.'));
  };

  SCREENS.help = function () {
    const main = page('Cómo usar la app');
    main.appendChild(el('div', { class: 'card lesson' }, `<h2>¿Cómo estudiar con esta app?</h2>` + H.steps([
      '<b>Elegí una materia</b> desde el inicio. Te recomiendo seguir el orden: IFOTENS → ECOPE → IPEMAT → IPC (o lo que indique "Siguiente paso recomendado").',
      '<b>Leé la lección</b> de cada tema. Tiene explicaciones, ejemplos resueltos y recuadros "Para recordar".',
      '<b>Hacé la actividad</b> del tema. Antes de empezar se explica qué vas a hacer. Es ilimitada y cambia cada vez. Después de cada respuesta ves la corrección y la explicación.',
      '<b>Rendí los parciales</b> de cada materia. Se aprueban con 70% y podés repetirlos: siempre salen preguntas distintas.',
      '<b>Cuando apruebes todos los parciales</b>, se habilita el <b>examen final</b>, armado como el examen real de ingreso (ECOPE + IPEMAT, 25 preguntas cada uno).',
      'En <b>Mi historial</b> ves todos tus intentos, tus notas y la corrección de cada uno.']) +
      H.box('tip', '✏️ Ejercicios en papel', 'Cuando una pregunta dice <b>"Resolvé en papel"</b>, hacé la cuenta en tu hoja con lápiz (y calculadora si hace falta) y después elegí o escribí el resultado. Así vas a estar preparada/o para el examen real.') +
      H.box('recordar', '🔢 Cómo escribir números', 'Usá <b>coma</b> para los decimales (2,5). No uses puntos de miles (escribí 12628, no 12.628). Si es negativo, poné el signo menos (-780).') +
      H.box('ejemplo', '💾 Tus datos', 'Todo se guarda en una base de datos dentro de este dispositivo, sin internet. Desde Ajustes podés exportar una copia de seguridad.')));
  };

  /* ---------- Varios ---------- */
  function celebrate() {
    const c = el('div', { class: 'confetti' });
    for (let i = 0; i < 40; i++) { const p = el('i'); p.style.left = Math.random() * 100 + '%'; p.style.animationDelay = Math.random() * 0.8 + 's'; p.style.background = ['#4F7CAC', '#E07A5F', '#81B29A', '#F2CC8F', '#9C89B8'][i % 5]; c.appendChild(p); }
    document.body.appendChild(c); setTimeout(() => c.remove(), 3500);
  }
  async function applyLook() {
    document.documentElement.classList.toggle('dark', await DB.getSetting('dark', false));
    document.documentElement.classList.toggle('bigtext', await DB.getSetting('bigText', false));
  }

  APP.VERSION = '1.0.0';
  APP.start = async function () {
    try { await DB.open(); } catch (e) { app().innerHTML = '<main class="page"><div class="card"><h2>No se pudo abrir la base de datos</h2><p>' + U.esc(e.message) + '</p></div></main>'; return; }
    await applyLook();
    const lastId = await DB.getSetting('lastProfile', null);
    if (lastId) S.profile = await DB.get('profiles', lastId);
    S.current = { screen: S.profile ? 'home' : 'profiles' };
    history.replaceState({ n: 0 }, '');
    render();
  };
  // Exponer para pruebas
  APP._internal = { buildQuiz, makeQuestion, temaById, subjects };
  document.addEventListener('DOMContentLoaded', APP.start);
})();

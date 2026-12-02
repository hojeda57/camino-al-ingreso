/* Utilidades generales: azar, formato de números, helpers de HTML */
window.APP = window.APP || {};
(function (U) {
  // Generador pseudoaleatorio con semilla (mulberry32)
  U.makeRng = function (seed) {
    let a = seed >>> 0;
    const rng = function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    rng.int = (min, max) => Math.floor(rng() * (max - min + 1)) + min; // incluye ambos
    rng.nz = (min, max) => { let v = 0; while (v === 0) v = rng.int(min, max); return v; };
    rng.pick = (arr) => arr[Math.floor(rng() * arr.length)];
    rng.shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    rng.sample = (arr, n) => rng.shuffle(arr).slice(0, n);
    rng.bool = (p = 0.5) => rng() < p;
    return rng;
  };
  U.newSeed = () => Math.floor(Math.random() * 2 ** 31);
  U.rng = U.makeRng(U.newSeed());

  // Redondeo seguro
  U.round = (x, d = 2) => { const f = Math.pow(10, d); return Math.round((x + Number.EPSILON) * f) / f; };

  // Formato argentino: coma decimal, sin separador de miles (como en el campus)
  U.fmt = function (x, d) {
    if (typeof x !== 'number') return String(x);
    let s = (d === undefined) ? String(U.round(x, 6)) : U.round(x, d).toFixed(d);
    return s.replace('-', '−').replace('.', ',');
  };
  // Formato con signo "normal" (guion) para respuestas que se escriben
  U.fmtPlain = function (x, d) {
    let s = (d === undefined) ? String(U.round(x, 6)) : U.round(x, d).toFixed(d);
    return s.replace('.', ',');
  };
  // Número entre paréntesis si es negativo
  U.par = (x) => (x < 0 ? '(' + U.fmt(x) + ')' : U.fmt(x));
  // Número con miles para textos ($ 12 628)
  U.money = (x, d = 0) => '$' + U.fmt(x, d);

  // Interpreta lo que escribe la persona: acepta coma o punto, espacios, signo
  U.parseNum = function (s) {
    if (s === null || s === undefined) return NaN;
    s = String(s).trim().replace(/\s/g, '').replace('−', '-').replace('$', '').replace('%', '');
    if (s === '') return NaN;
    // "1.234,5" -> 1234.5 ; "2,5" -> 2.5 ; "2.5" -> 2.5
    if (s.indexOf(',') >= 0 && s.indexOf('.') >= 0) s = s.replace(/\./g, '').replace(',', '.');
    else s = s.replace(',', '.');
    if (!/^[-+]?\d*\.?\d+$/.test(s)) return NaN;
    return parseFloat(s);
  };

  U.esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  U.gcd = (a, b) => { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; };
  U.sum = (arr) => arr.reduce((s, x) => s + x, 0);
  U.uniqNums = (arr) => { const seen = new Set(); return arr.filter((x) => { const k = U.round(x, 6); if (seen.has(k)) return false; seen.add(k); return true; }); };

  // Distractores numéricos únicos alrededor de un valor correcto
  U.numOptions = function (rng, correct, wrongs, count = 4, d) {
    const fmt = (v) => (d === undefined ? U.fmt(v) : U.fmt(v, d));
    const seen = new Set([fmt(correct)]);
    const list = [];
    for (const w of wrongs) { if (list.length >= count - 1) break; if (!isFinite(w)) continue; const k = fmt(w); if (!seen.has(k)) { seen.add(k); list.push(w); } }
    let guard = 0;
    while (list.length < count - 1 && guard++ < 200) {
      const base = Math.abs(correct) || 10;
      const delta = Math.max(1, Math.round(base * (0.05 + rng() * 0.4)));
      let w = correct + (rng.bool() ? delta : -delta);
      if (d !== undefined && d > 0) w = U.round(w + rng() * 0.9, d);
      const k = fmt(w); if (!seen.has(k)) { seen.add(k); list.push(w); }
    }
    return { options: [fmt(correct)].concat(list.map(fmt)), answer: 0 };
  };

  U.today = () => new Date().toISOString();
  U.dateStr = (iso) => { const d = new Date(iso); return d.toLocaleDateString('es-AR') + ' ' + d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }); };
  U.durStr = (ms) => { const s = Math.round(ms / 1000); const m = Math.floor(s / 60); const h = Math.floor(m / 60); return h ? `${h} h ${m % 60} min` : (m ? `${m} min ${s % 60} s` : `${s} s`); };
})(window.APP.U = {});

/* Helpers para armar contenido: tablas, matrices, gráficos SVG y registro de materias */
window.APP = window.APP || {};
APP.SUBJECTS = [];
APP.registerSubject = (s) => APP.SUBJECTS.push(s);
(function (H) {
  const U = APP.U;

  H.table = function (headers, rows, cls) {
    let h = '<table class="dtable ' + (cls || '') + '"><thead><tr>' + headers.map((x) => '<th>' + x + '</th>').join('') + '</tr></thead><tbody>';
    rows.forEach((r) => (h += '<tr>' + r.map((x) => '<td>' + x + '</td>').join('') + '</tr>'));
    return h + '</tbody></table>';
  };

  // Matriz con corchetes
  H.matrix = function (m, name) {
    let h = '<span class="mat-wrap">' + (name ? '<span class="mat-name">' + name + ' = </span>' : '') + '<span class="mat"><table>';
    m.forEach((row) => (h += '<tr>' + row.map((x) => '<td>' + (typeof x === 'number' ? U.fmt(x) : x) + '</td>').join('') + '</tr>'));
    return h + '</table></span></span>';
  };
  // Determinante con barras
  H.det = function (m) {
    let h = '<span class="mat det"><table>';
    m.forEach((row) => (h += '<tr>' + row.map((x) => '<td>' + U.fmt(x) + '</td>').join('') + '</tr>'));
    return h + '</table></span>';
  };
  // Sistema de ecuaciones con llave
  H.system = function (eqs) {
    return '<span class="system"><span class="brace">{</span><span class="eqs">' + eqs.map((e) => '<span>' + e + '</span>').join('') + '</span></span>';
  };

  // Términos lineales: ax + by con signos lindos
  H.lin = function (a, x, first) {
    if (a === 0) return '';
    const sign = a < 0 ? (first ? '−' : ' − ') : (first ? '' : ' + ');
    const abs = Math.abs(a);
    return sign + (abs === 1 && x ? '' : U.fmt(abs)) + (x || '');
  };
  H.linExpr = function (terms) { // [[a,'x'],[b,'y'],[c,'']]
    let s = ''; let first = true;
    terms.forEach(([a, x]) => { if (a !== 0) { s += H.lin(a, x, first); first = false; } });
    return s || '0';
  };

  const COLORS = ['#4F7CAC', '#E07A5F', '#81B29A', '#F2CC8F', '#9C89B8', '#3D405B', '#E5989B'];

  // Gráfico circular SVG con porcentajes
  H.pie = function (labels, pcts) {
    const R = 90, cx = 110, cy = 110;
    let ang = -Math.PI / 2;
    let paths = '';
    pcts.forEach((p, i) => {
      const a2 = ang + (p / 100) * Math.PI * 2;
      const large = a2 - ang > Math.PI ? 1 : 0;
      const x1 = cx + R * Math.cos(ang), y1 = cy + R * Math.sin(ang);
      const x2 = cx + R * Math.cos(a2), y2 = cy + R * Math.sin(a2);
      paths += `<path d="M${cx},${cy} L${x1.toFixed(2)},${y1.toFixed(2)} A${R},${R} 0 ${large} 1 ${x2.toFixed(2)},${y2.toFixed(2)} Z" fill="${COLORS[i % COLORS.length]}" stroke="#fff" stroke-width="2"/>`;
      const mid = (ang + a2) / 2;
      if (p >= 4) paths += `<text x="${(cx + R * 0.62 * Math.cos(mid)).toFixed(1)}" y="${(cy + R * 0.62 * Math.sin(mid) + 5).toFixed(1)}" text-anchor="middle" font-size="14" font-weight="700" fill="#fff">${U.fmt(p)}%</text>`;
      ang = a2;
    });
    let legend = '';
    labels.forEach((l, i) => (legend += `<g transform="translate(240,${30 + i * 26})"><rect width="16" height="16" rx="3" fill="${COLORS[i % COLORS.length]}"/><text x="24" y="13" font-size="14" fill="currentColor">${U.esc(l)} (${U.fmt(pcts[i])}%)</text></g>`));
    return `<svg class="chart" viewBox="0 0 470 225" role="img">${paths}${legend}</svg>`;
  };

  // Gráfico de barras SVG (valores enteros)
  H.bars = function (labels, values, yLabel) {
    const W = 460, Hh = 250, left = 50, bottom = 40, top = 15;
    const max = Math.max(...values);
    const step = Math.pow(10, Math.floor(Math.log10(max || 1)));
    const ymax = Math.ceil(max / step) * step;
    const bw = (W - left - 10) / values.length;
    let s = `<svg class="chart" viewBox="0 0 ${W} ${Hh}" role="img">`;
    for (let k = 0; k <= 4; k++) {
      const v = (ymax * k) / 4; const y = Hh - bottom - ((Hh - bottom - top) * k) / 4;
      s += `<line x1="${left}" x2="${W - 5}" y1="${y}" y2="${y}" stroke="#ccc" stroke-dasharray="3 3"/><text x="${left - 6}" y="${y + 4}" font-size="11" text-anchor="end" fill="currentColor">${U.fmt(U.round(v, 1))}</text>`;
    }
    values.forEach((v, i) => {
      const h = ((Hh - bottom - top) * v) / ymax; const x = left + i * bw + bw * 0.15;
      s += `<rect x="${x.toFixed(1)}" y="${(Hh - bottom - h).toFixed(1)}" width="${(bw * 0.7).toFixed(1)}" height="${h.toFixed(1)}" fill="${COLORS[i % COLORS.length]}" rx="3"/>`;
      s += `<text x="${(x + bw * 0.35).toFixed(1)}" y="${(Hh - bottom - h - 4).toFixed(1)}" font-size="11" text-anchor="middle" fill="currentColor">${v}</text>`;
      s += `<text x="${(x + bw * 0.35).toFixed(1)}" y="${Hh - bottom + 16}" font-size="12" text-anchor="middle" fill="currentColor">${U.esc(labels[i])}</text>`;
    });
    if (yLabel) s += `<text x="12" y="${top + 5}" font-size="11" fill="currentColor">${U.esc(yLabel)}</text>`;
    return s + '</svg>';
  };

  // Gráfico de una recta y = m x + b en un sistema cartesiano simple
  H.lineGraph = function (m, b, xmin, xmax) {
    const W = 300, Hh = 300, pad = 25;
    const pts = [xmin, xmax].map((x) => [x, m * x + b]);
    let ymin = Math.min(0, ...pts.map((p) => p[1])), ymax = Math.max(0, ...pts.map((p) => p[1]));
    if (ymax - ymin < 1) { ymax += 1; ymin -= 1; }
    const sx = (x) => pad + ((x - xmin) / (xmax - xmin)) * (W - 2 * pad);
    const sy = (y) => Hh - pad - ((y - ymin) / (ymax - ymin)) * (Hh - 2 * pad);
    let s = `<svg class="chart small" viewBox="0 0 ${W} ${Hh}">`;
    s += `<line x1="${sx(xmin)}" x2="${sx(xmax)}" y1="${sy(0)}" y2="${sy(0)}" stroke="#888"/><line x1="${sx(0)}" x2="${sx(0)}" y1="${sy(ymin)}" y2="${sy(ymax)}" stroke="#888"/>`;
    s += `<text x="${W - pad + 4}" y="${sy(0) - 4}" font-size="12" fill="currentColor">x</text><text x="${sx(0) + 5}" y="${pad - 8}" font-size="12" fill="currentColor">y</text>`;
    s += `<line x1="${sx(pts[0][0])}" y1="${sy(pts[0][1])}" x2="${sx(pts[1][0])}" y2="${sy(pts[1][1])}" stroke="#E07A5F" stroke-width="3"/>`;
    return s + '</svg>';
  };

  // Símbolos de diagrama de flujo
  H.flowSymbol = function (kind, text) {
    const t = U.esc(text || '');
    const shapes = {
      inicio: `<rect x="20" y="20" width="160" height="50" rx="25" fill="#81B29A"/>`,
      proceso: `<rect x="20" y="20" width="160" height="50" fill="#4F7CAC"/>`,
      decision: `<polygon points="100,10 185,45 100,80 15,45" fill="#E07A5F"/>`,
      entrada: `<polygon points="45,20 185,20 155,70 15,70" fill="#9C89B8"/>`,
      salida: `<path d="M20,20 H180 V60 Q140,85 100,62 Q60,40 20,66 Z" fill="#F2CC8F"/>`,
      conector: `<circle cx="100" cy="45" r="28" fill="#3D405B"/>`
    };
    return `<svg class="flowsym" viewBox="0 0 200 90">${shapes[kind]}<text x="100" y="50" text-anchor="middle" font-size="13" fill="#fff" font-weight="700">${t}</text></svg>`;
  };

  H.box = (kind, title, html) => `<div class="box ${kind}"><div class="boxtitle">${title}</div>${html}</div>`;
  H.ex = (title, html) => H.box('ejemplo', '🧩 ' + (title || 'Ejemplo'), html);
  H.rec = (html) => H.box('recordar', '📌 Para recordar', html);
  H.tip = (html) => H.box('tip', '💡 Consejo', html);
  H.steps = (arr) => '<ol class="steps">' + arr.map((s) => '<li>' + s + '</li>').join('') + '</ol>';
})(window.APP.H = {});

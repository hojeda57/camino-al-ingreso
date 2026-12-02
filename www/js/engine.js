/* Motor de preguntas: prepara (mezcla), dibuja, corrige y muestra la devolución.
   Tipos: single | tf | multi | numeric | order | match | blanks */
window.APP = window.APP || {};
(function (E) {
  const U = APP.U;

  E.INSTR = {
    single: 'Elegí <b>una sola</b> opción.',
    tf: 'Indicá si la afirmación es <b>verdadera</b> o <b>falsa</b>.',
    multi: 'Marcá <b>todas</b> las opciones correctas (puede haber más de una).',
    numeric: 'Escribí <b>solo el número</b>. Para decimales usá coma (ej.: 2,5). Si es negativo, poné el signo menos (ej.: -7).',
    order: 'Ordená los elementos usando las flechas <b>↑</b> y <b>↓</b>.',
    match: 'Uní cada elemento de la izquierda con el que le corresponde, eligiendo en cada lista.',
    blanks: 'Completá cada espacio eligiendo la opción correcta en cada lista.'
  };

  // Clona y mezcla opciones; guarda la permutación para corregir
  E.prepare = function (q, rng) {
    rng = rng || U.rng;
    const c = JSON.parse(JSON.stringify(q));
    if (c.type === 'tf') {
      c.options = ['Verdadero', 'Falso'];
      c.answerIdx = c.answer ? 0 : 1;
    } else if (c.type === 'single' || c.type === 'multi') {
      const idx = c.options.map((_, i) => i);
      const lockLast = c.keepLast ? 1 : 0; // ej.: "Ninguna de las anteriores" queda al final
      const head = c.noShuffle ? idx.slice(0, idx.length - lockLast) : rng.shuffle(idx.slice(0, idx.length - lockLast));
      const perm = head.concat(lockLast ? [idx[idx.length - 1]] : []);
      c.options = perm.map((i) => q.options[i]);
      if (c.type === 'single') c.answerIdx = perm.indexOf(q.answer);
      else c.answerIdx = q.answer.map((a) => perm.indexOf(a)).sort((a, b) => a - b);
    } else if (c.type === 'order') {
      let perm;
      let guard = 0;
      do { perm = rng.shuffle(c.items.map((_, i) => i)); } while (perm.every((v, i) => v === i) && c.items.length > 1 && guard++ < 20);
      c.startOrder = perm;
    } else if (c.type === 'match') {
      c.rightOrder = rng.shuffle(c.pairs.map((_, i) => i));
      if (c.extraRights) c.extraOrder = rng.shuffle(c.extraRights.map((_, i) => i));
    } else if (c.type === 'blanks') {
      c.blankOrders = c.blanks.map((b) => (b.noShuffle ? b.options.map((_, i) => i) : rng.shuffle(b.options.map((_, i) => i))));
    }
    return c;
  };

  // Respuesta inicial vacía
  E.emptyResponse = function (q) {
    switch (q.type) {
      case 'single': case 'tf': return null;
      case 'multi': return [];
      case 'numeric': return '';
      case 'order': return q.startOrder.slice();
      case 'match': return q.pairs.map(() => null);
      case 'blanks': return q.blanks.map(() => null);
    }
    return null;
  };

  E.isAnswered = function (q, r) {
    switch (q.type) {
      case 'single': case 'tf': return r !== null && r !== undefined;
      case 'multi': return Array.isArray(r) && r.length > 0;
      case 'numeric': return String(r || '').trim() !== '';
      case 'order': return true;
      case 'match': case 'blanks': return Array.isArray(r) && r.every((x) => x !== null && x !== '' && x !== undefined);
    }
    return false;
  };

  // Corrección: devuelve puntaje entre 0 y 1
  E.grade = function (q, r) {
    switch (q.type) {
      case 'single': case 'tf': return r === q.answerIdx ? 1 : 0;
      case 'multi': {
        const ok = new Set(q.answerIdx);
        let good = 0, bad = 0;
        (r || []).forEach((i) => (ok.has(i) ? good++ : bad++));
        return Math.max(0, (good - bad) / ok.size);
      }
      case 'numeric': {
        const v = U.parseNum(r);
        if (isNaN(v)) return 0;
        const tol = q.tol !== undefined ? q.tol : 1e-6;
        const answers = Array.isArray(q.answer) ? q.answer : [q.answer];
        return answers.some((a) => Math.abs(v - a) <= tol + 1e-9) ? 1 : 0;
      }
      case 'order': {
        const n = q.items.length; let good = 0;
        (r || []).forEach((v, i) => { if (v === i) good++; });
        return good === n ? 1 : (q.partial === false ? 0 : U.round(good / n, 3));
      }
      case 'match': {
        let good = 0;
        (r || []).forEach((v, i) => { if (v === i) good++; });
        return U.round(good / q.pairs.length, 3);
      }
      case 'blanks': {
        let good = 0;
        (r || []).forEach((v, i) => { if (v === q.blanks[i].answer) good++; });
        return U.round(good / q.blanks.length, 3);
      }
    }
    return 0;
  };

  function el(tag, attrs, html) {
    const e = document.createElement(tag);
    if (attrs) for (const k in attrs) { if (attrs[k] === null || attrs[k] === undefined || attrs[k] === false) continue; if (k === 'class') e.className = attrs[k]; else if (k.startsWith('on')) e.addEventListener(k.slice(2), attrs[k]); else e.setAttribute(k, attrs[k]); }
    if (html !== undefined) e.innerHTML = html;
    return e;
  }
  E.el = el;

  /* Dibuja la pregunta en `box`.
     opts: { number, total, locked, response, onChange(response) } */
  E.render = function (box, q, opts) {
    opts = opts || {};
    let resp = opts.response !== undefined ? opts.response : E.emptyResponse(q);
    const locked = !!opts.locked;
    const change = () => { if (opts.onChange) opts.onChange(resp); };
    box.innerHTML = '';
    const card = el('div', { class: 'qcard' });
    const head = el('div', { class: 'qhead' });
    if (opts.number) head.appendChild(el('span', { class: 'qnum' }, 'Pregunta ' + opts.number + (opts.total ? ' de ' + opts.total : '')));
    if (q.temaName) head.appendChild(el('span', { class: 'qtema' }, q.temaName));
    if (q.paper) head.appendChild(el('span', { class: 'badge paper' }, '✏️ Resolvé en papel'));
    card.appendChild(head);
    if (q.context) card.appendChild(el('div', { class: 'qcontext' }, q.context));
    card.appendChild(el('div', { class: 'qprompt' }, q.prompt));
    card.appendChild(el('div', { class: 'qinstr' }, 'ℹ️ ' + (q.instr || E.INSTR[q.type])));
    const body = el('div', { class: 'qbody' });
    card.appendChild(body);

    if (q.type === 'single' || q.type === 'tf' || q.type === 'multi') {
      const multi = q.type === 'multi';
      const list = el('div', { class: 'opts' + (q.type === 'tf' ? ' tf' : '') });
      q.options.forEach((opt, i) => {
        const letter = q.type === 'tf' ? '' : '<span class="letter">' + String.fromCharCode(97 + i) + '</span>';
        const b = el('button', { class: 'opt', type: 'button' }, letter + '<span class="otext">' + opt + '</span>');
        const sel = multi ? resp.includes(i) : resp === i;
        if (sel) b.classList.add('sel');
        if (multi) b.classList.add('chk');
        if (locked) b.disabled = true;
        b.addEventListener('click', () => {
          if (multi) { resp = resp.includes(i) ? resp.filter((x) => x !== i) : resp.concat([i]); }
          else resp = i;
          [...list.children].forEach((c, j) => c.classList.toggle('sel', multi ? resp.includes(j) : resp === j));
          change();
        });
        list.appendChild(b);
      });
      body.appendChild(list);
    } else if (q.type === 'numeric') {
      const wrap = el('div', { class: 'numwrap' });
      if (q.prefix) wrap.appendChild(el('span', { class: 'unit' }, q.prefix));
      const inp = el('input', { type: 'text', inputmode: 'decimal', class: 'numinput', placeholder: q.placeholder || 'Tu respuesta', autocomplete: 'off' });
      inp.value = resp || '';
      if (locked) inp.disabled = true;
      inp.addEventListener('input', () => { resp = inp.value; change(); });
      wrap.appendChild(inp);
      if (q.unit) wrap.appendChild(el('span', { class: 'unit' }, q.unit));
      body.appendChild(wrap);
      setTimeout(() => { if (!locked && opts.autofocus !== false && window.innerWidth > 700) inp.focus(); }, 50);
    } else if (q.type === 'order') {
      const list = el('div', { class: 'orderlist' });
      const draw = () => {
        list.innerHTML = '';
        resp.forEach((itemIdx, pos) => {
          const row = el('div', { class: 'orow' });
          row.appendChild(el('span', { class: 'opos' }, String(pos + 1)));
          row.appendChild(el('span', { class: 'otext' }, q.items[itemIdx]));
          const btns = el('span', { class: 'obtns' });
          const up = el('button', { type: 'button', class: 'mini', 'aria-label': 'Subir' }, '↑');
          const dn = el('button', { type: 'button', class: 'mini', 'aria-label': 'Bajar' }, '↓');
          up.disabled = locked || pos === 0; dn.disabled = locked || pos === resp.length - 1;
          up.addEventListener('click', () => { [resp[pos - 1], resp[pos]] = [resp[pos], resp[pos - 1]]; draw(); change(); });
          dn.addEventListener('click', () => { [resp[pos + 1], resp[pos]] = [resp[pos], resp[pos + 1]]; draw(); change(); });
          btns.appendChild(up); btns.appendChild(dn); row.appendChild(btns);
          list.appendChild(row);
        });
      };
      draw();
      body.appendChild(list);
    } else if (q.type === 'match') {
      const tbl = el('div', { class: 'matchlist' });
      // opciones de la derecha: índices de pares (+ extras como -1-k)
      const rights = q.rightOrder.map((i) => ({ v: i, t: q.pairs[i][1] }));
      if (q.extraRights) q.extraOrder.forEach((k) => rights.push({ v: -1 - k, t: q.extraRights[k] }));
      q.pairs.forEach((pair, i) => {
        const row = el('div', { class: 'mrow' });
        row.appendChild(el('div', { class: 'mleft' }, pair[0]));
        const s = el('select', { class: 'msel' });
        s.appendChild(el('option', { value: '' }, 'Elegí…'));
        rights.forEach((r) => { const o = el('option', { value: String(r.v) }); o.textContent = r.t.replace(/<[^>]+>/g, ''); s.appendChild(o); });
        if (resp[i] !== null) s.value = String(resp[i]);
        if (locked) s.disabled = true;
        s.addEventListener('change', () => { resp[i] = s.value === '' ? null : parseInt(s.value, 10); change(); });
        row.appendChild(s);
        tbl.appendChild(row);
      });
      body.appendChild(tbl);
    } else if (q.type === 'blanks') {
      // texto con {0}, {1}, ... reemplazados por listas
      const parts = q.text.split(/\{(\d+)\}/);
      const p = el('div', { class: 'blanktext' });
      parts.forEach((part, k) => {
        if (k % 2 === 0) { p.appendChild(document.createTextNode('')); p.insertAdjacentHTML('beforeend', part); }
        else {
          const bi = parseInt(part, 10);
          const b = q.blanks[bi];
          const s = el('select', { class: 'bsel' });
          s.appendChild(el('option', { value: '' }, '▾'));
          q.blankOrders[bi].forEach((oi) => { const o = el('option', { value: String(oi) }); o.textContent = b.options[oi]; s.appendChild(o); });
          if (resp[bi] !== null) s.value = String(resp[bi]);
          if (locked) s.disabled = true;
          s.addEventListener('change', () => { resp[bi] = s.value === '' ? null : parseInt(s.value, 10); change(); });
          p.appendChild(s);
        }
      });
      body.appendChild(p);
    }
    if (q.hint && !locked && opts.allowHint) {
      const hb = el('button', { type: 'button', class: 'link hintbtn' }, '💡 Ver una pista');
      const ht = el('div', { class: 'hint hidden' }, q.hint);
      hb.addEventListener('click', () => { ht.classList.remove('hidden'); hb.remove(); });
      card.appendChild(hb); card.appendChild(ht);
    }
    box.appendChild(card);
    return { get: () => resp, card };
  };

  // Texto de la respuesta correcta
  E.correctText = function (q) {
    switch (q.type) {
      case 'single': case 'tf': return q.options[q.answerIdx];
      case 'multi': return q.answerIdx.map((i) => '• ' + q.options[i]).join('<br>');
      case 'numeric': {
        const a = Array.isArray(q.answer) ? q.answer[0] : q.answer;
        return (q.prefix || '') + (q.answerText || U.fmtPlain(a)) + (q.unit ? ' ' + q.unit : '');
      }
      case 'order': return '<ol>' + q.items.map((t) => '<li>' + t + '</li>').join('') + '</ol>';
      case 'match': return q.pairs.map((p) => '• ' + p[0] + ' → <b>' + p[1] + '</b>').join('<br>');
      case 'blanks': {
        let i = 0;
        return q.text.replace(/\{(\d+)\}/g, (_, n) => '<b class="okword">' + q.blanks[+n].options[q.blanks[+n].answer] + '</b>');
      }
    }
    return '';
  };

  // Marca visual sobre la tarjeta ya dibujada (después de responder)
  E.markCard = function (card, q, r) {
    if (q.type === 'single' || q.type === 'tf' || q.type === 'multi') {
      const btns = card.querySelectorAll('.opt');
      btns.forEach((b, i) => {
        const isOk = q.type === 'multi' ? q.answerIdx.includes(i) : q.answerIdx === i;
        const chosen = q.type === 'multi' ? (r || []).includes(i) : r === i;
        if (isOk) b.classList.add('ok');
        if (chosen && !isOk) b.classList.add('bad');
        b.disabled = true;
      });
    } else if (q.type === 'match') {
      card.querySelectorAll('.msel').forEach((s, i) => { s.disabled = true; s.classList.add(r[i] === i ? 'ok' : 'bad'); });
    } else if (q.type === 'blanks') {
      card.querySelectorAll('.bsel').forEach((s, i) => { s.disabled = true; s.classList.add(r[i] === q.blanks[i].answer ? 'ok' : 'bad'); });
    } else if (q.type === 'order') {
      card.querySelectorAll('.orow').forEach((row, pos) => { row.classList.add(r[pos] === pos ? 'ok' : 'bad'); row.querySelectorAll('button').forEach((b) => (b.disabled = true)); });
    } else if (q.type === 'numeric') {
      const inp = card.querySelector('.numinput'); if (inp) { inp.disabled = true; inp.classList.add(E.grade(q, r) === 1 ? 'ok' : 'bad'); }
    }
  };

  E.feedbackHTML = function (q, r, score) {
    const cls = score >= 0.999 ? 'good' : (score > 0 ? 'partial' : 'wrong');
    const title = score >= 0.999 ? '✅ ¡Correcto!' : (score > 0 ? '🟡 Parcialmente correcto (' + Math.round(score * 100) + '%)' : '❌ Incorrecto');
    let h = '<div class="feedback ' + cls + '"><div class="fbtitle">' + title + '</div>';
    if (score < 0.999) h += '<div class="fbcorrect"><b>Respuesta correcta:</b><br>' + E.correctText(q) + '</div>';
    if (q.explanation) h += '<div class="fbexpl"><b>📘 Explicación:</b><br>' + q.explanation + '</div>';
    return h + '</div>';
  };
})(window.APP.E = {});

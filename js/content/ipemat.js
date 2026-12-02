/* IPEMAT — Introducción al Pensamiento Matemático */
(function () {
  const U = APP.U, H = APP.H;
  const f = U.fmt, fp = U.fmtPlain, par = U.par;

  /* ===================== LÓGICA ===================== */
  // Proposiciones aritméticas con valor de verdad conocido
  function propArit(r, wantTrue) {
    const kind = r.int(0, 5);
    let text, val;
    if (kind === 0) { // suma de negativos
      const a = -r.int(2, 30), b = -r.int(2, 30); const real = a + b; const shown = wantTrue ? real : real + r.pick([-2, 2, 10, -10, -2 * b]);
      text = `La operación ${f(a)} + (${f(b)}) da como resultado ${f(shown)}.`; val = shown === real;
    } else if (kind === 1) { // mayor que
      const a = r.int(2, 40); const b = -a;
      text = wantTrue ? `El número ${f(a)} es mayor que ${f(b)}.` : `El número ${f(b)} es mayor que ${f(a)}.`; val = wantTrue;
    } else if (kind === 2) { // par/impar
      const n = r.int(11, 99); const esPar = n % 2 === 0; const dice = wantTrue ? esPar : !esPar;
      text = `El número ${n} es ${dice ? 'par' : 'impar'}.`; val = dice === esPar;
    } else if (kind === 3) { // múltiplo
      const k = r.pick([3, 4, 5, 6, 7, 9]); const n = wantTrue ? k * r.int(3, 15) : k * r.int(3, 15) + r.int(1, k - 1);
      text = `El número ${n} es múltiplo de ${k}.`; val = n % k === 0;
    } else if (kind === 4) { // raíz
      const m = r.int(4, 25); const shown = wantTrue ? m : r.pick([m * m / 2, m + 1, m * 2]);
      text = `El resultado de √${m * m} es ${f(shown)}.`; val = shown === m;
    } else { // producto de signos
      const a = -r.int(2, 12), b = r.int(2, 12) * (r.bool() ? -1 : 1); const real = a * b; const shown = wantTrue ? real : -real;
      text = `La operación (${f(a)}) · (${f(b)}) da como resultado ${f(shown)}.`; val = shown === real;
    }
    return { text, val };
  }
  const VF = (b) => (b ? 'Verdadera' : 'Falsa');

  function gConectivos(r) {
    const op = r.pick(['y', 'o', 'no', 'y', 'o']);
    const p = propArit(r, r.bool()), q = propArit(r, r.bool());
    let res, sym, name, expl;
    if (op === 'y') { res = p.val && q.val; sym = 'p ∧ q'; name = 'conjunción'; expl = 'La conjunción (∧, "y") es verdadera <b>solo si las dos</b> proposiciones son verdaderas.'; }
    else if (op === 'o') { res = p.val || q.val; sym = 'p ∨ q'; name = 'disyunción'; expl = 'La disyunción (∨, "o") es verdadera <b>si al menos una</b> de las proposiciones es verdadera. Solo es falsa cuando las dos son falsas.'; }
    else { res = !q.val; sym = '∼q'; name = 'negación'; expl = 'La negación (∼) <b>invierte</b> el valor de verdad: si q es V, ∼q es F; si q es F, ∼q es V.'; }
    return {
      type: 'tf', paper: true,
      prompt: `A partir de las siguientes proposiciones simples:<br><b>p:</b> ${p.text}<br><b>q:</b> ${q.text}<br><br>Establecé el valor de verdad de la ${name} <b>${sym}</b>.`,
      answer: res,
      explanation: `Primero analizamos cada proposición: p es <b>${VF(p.val)}</b> y q es <b>${VF(q.val)}</b>.<br>${expl}<br>Por lo tanto, ${sym} es <b>${VF(res)}</b>.`
    };
  }

  function gTablaVerdad(r) {
    const conj = r.bool();
    const rows = r.shuffle([[true, true], [true, false], [false, true], [false, false]]);
    const correct = rows.map(([a, b]) => (conj ? a && b : a || b));
    const isOk = r.bool();
    const shown = correct.slice();
    let wrongRow = -1;
    if (!isOk) { wrongRow = r.int(0, 3); shown[wrongRow] = !shown[wrongRow]; }
    const L = (v) => (v ? 'V' : 'F');
    const sym = conj ? 't ∧ r' : 't ∨ r';
    const tbl = H.table(['t', 'r', sym], rows.map((rw, i) => [L(rw[0]), L(rw[1]), L(shown[i])]));
    return {
      type: 'single', paper: true,
      prompt: `¿Es correcta la siguiente tabla de verdad que muestra la ${conj ? 'conjunción' : 'disyunción'} entre las proposiciones t y r?`,
      context: tbl,
      options: ['Sí, es correcta.', 'No, no es correcta.', 'No hay suficiente información para responder.'],
      answer: isOk ? 0 : 1, keepLast: true,
      explanation: (conj ? 'En la conjunción (∧) el resultado es V solo cuando t y r son V; en todos los demás casos es F.' : 'En la disyunción (∨) el resultado es F solo cuando t y r son F; en todos los demás casos es V.') +
        (isOk ? ' Revisando fila por fila, todas cumplen la regla.' : ` La fila con t = ${L(rows[wrongRow][0])} y r = ${L(rows[wrongRow][1])} debería dar <b>${L(correct[wrongRow])}</b>.`)
    };
  }

  function gBoliche(r) {
    const hIni = 0, hFin = r.pick([2, 3, 4]), edad = r.pick([18, 21]);
    const persona = { edad: r.int(edad - 4, edad + 15), hora: r.pick(['23:30', '00:15', '01:00', '02:30', '03:00', '03:45', '04:20']), disfraz: r.bool(0.6) };
    const horaNum = (h) => { const [hh, mm] = h.split(':').map(Number); return hh === 23 ? -0.5 : hh + mm / 60; };
    const hOk = horaNum(persona.hora) >= hIni && horaNum(persona.hora) <= hFin;
    const eOk = persona.edad >= edad;
    // se muestran dos condiciones; la tercera se da por cumplida
    const omit = r.int(0, 2);
    const conds = [];
    if (omit !== 0) conds.push(`quiere ingresar a las ${persona.hora} hs`);
    if (omit !== 1) conds.push(`tiene ${persona.edad} años`);
    if (omit !== 2) conds.push(persona.disfraz ? 'fue disfrazada' : 'fue con ropa común (sin disfraz)');
    const ok = (omit === 0 || hOk) && (omit === 1 || eOk) && (omit === 2 || persona.disfraz);
    return {
      type: 'tf',
      context: `El dueño de un boliche estableció que para ingresar a la fiesta de disfraces hay que cumplir <b>todas</b> estas condiciones:<br>• ingresar entre las 00 hs y las ${hFin} hs (inclusive),<br>• tener ${edad} años o más <b>y</b><br>• asistir disfrazado/a.<br><small>En cada caso se muestran solo dos condiciones; la que falta se da por cumplida.</small>`,
      prompt: `Una persona que ${conds.join(' y ')}, <b>puede ingresar</b> al boliche.`,
      answer: ok,
      explanation: `Las condiciones están unidas por <b>"y"</b> (conjunción): alcanza con que <b>una</b> no se cumpla para que no pueda entrar.<br>` +
        (omit !== 0 ? `• Horario ${persona.hora}: ${hOk ? 'cumple ✔' : 'no cumple ✘'}<br>` : '') +
        (omit !== 1 ? `• Edad ${persona.edad}: ${eOk ? 'cumple ✔' : 'no cumple ✘'}<br>` : '') +
        (omit !== 2 ? `• Disfraz: ${persona.disfraz ? 'cumple ✔' : 'no cumple ✘'}<br>` : '') + `Resultado: <b>${ok ? 'Verdadero' : 'Falso'}</b>.`
    };
  }

  function gSorteo(r) {
    const lo = r.pick([4, 6, 8, 10]), hi = lo + r.pick([6, 8, 10]);
    const letras = 'ABCDEFGHIJKLMNOPRSTU'.split('');
    const letra = r.pick(letras); const num = r.int(1, 25);
    const vocal = 'AEIOU'.includes(letra); const parOk = num % 2 === 0 && num > lo && num < hi;
    const gana = vocal || parOk;
    const nombre = r.pick(['Carlos', 'Patricia', 'Pedro', 'María', 'Lucía', 'Ramiro', 'Sofía']);
    return {
      type: 'tf',
      context: `Una empresa festeja su aniversario y entrega a cada socio/a un papel con una letra y un número. Anuncia:<br><i>"Ganan un premio quienes tengan una <b>vocal</b> O un <b>número par mayor que ${lo} y menor que ${hi}</b>"</i>.`,
      prompt: `${nombre} tiene el papel <span class="ticket">${letra} · ${num}</span>. ¿Ganó un premio?`,
      answer: gana,
      explanation: `Hay una <b>disyunción ("O")</b>: alcanza con que se cumpla <b>una</b> de las dos condiciones.<br>• ¿${letra} es vocal? ${vocal ? 'Sí ✔' : 'No ✘'}<br>• ¿${num} es par, mayor que ${lo} y menor que ${hi}? ${parOk ? 'Sí ✔' : 'No ✘'} <small>(esta parte es a su vez una conjunción: tienen que cumplirse las tres cosas)</small><br>Resultado: <b>${gana ? 'Verdadero, ganó' : 'Falso, no ganó'}</b>.`
    };
  }

  const logicaStatic = [
    { id: 'lg1', type: 'single', prompt: '¿Cuál de los siguientes enunciados <b>es una proposición</b>?', options: ['El Sol es una estrella.', '¡Qué frío hace!', '¿Venís mañana?', '¡El verano es la estación más linda!'], answer: 0, explanation: 'Una proposición es un enunciado del que se puede decir si es <b>verdadero o falso</b>. Las exclamaciones, preguntas y opiniones no son proposiciones.' },
    { id: 'lg2', type: 'single', prompt: 'El enunciado "¡Qué lindo día!" es:', options: ['Una proposición verdadera.', 'Una proposición falsa.', 'No es una proposición: no se puede establecer si es verdadero o falso.'], answer: 2, explanation: 'Es una exclamación que expresa una opinión o sentimiento: no tiene valor de verdad, por eso no es una proposición.' },
    { id: 'lg3', type: 'blanks', prompt: 'Completá la regla de la negación:', text: 'Si una proposición es verdadera, entonces su negación es {0}. Si una proposición es falsa, entonces su negación es {1}.', blanks: [{ options: ['verdadera', 'falsa'], answer: 1 }, { options: ['verdadera', 'falsa'], answer: 0 }], explanation: 'La negación invierte el valor de verdad.' },
    { id: 'lg4', type: 'tf', prompt: '"Todas las personas miden más de 1,70 m" es una proposición <b>verdadera</b>.', answer: false, explanation: 'Es una proposición <b>universal</b> ("todas"). Para probar que es falsa alcanza con un <b>contraejemplo</b>: una persona que mida menos de 1,70 m.' },
    { id: 'lg5', type: 'tf', prompt: '"Existen personas que miden más de 1,70 m" es una proposición <b>verdadera</b>.', answer: true, explanation: 'Es una proposición <b>existencial</b> ("existen"). Para probar que es verdadera alcanza con <b>un ejemplo</b>.' },
    { id: 'lg6', type: 'single', prompt: 'Para demostrar que una proposición <b>universal</b> ("Todos los… cumplen…") es <b>falsa</b>, alcanza con:', options: ['Un contraejemplo.', 'Un ejemplo que la cumpla.', 'Muchos ejemplos que la cumplan.', 'No se puede demostrar.'], answer: 0, explanation: 'Si un solo caso no cumple, ya no es cierto que "todos" cumplan. Ese caso se llama <b>contraejemplo</b>.' },
    { id: 'lg7', type: 'single', prompt: 'Para demostrar que una proposición <b>existencial</b> ("Existe al menos un…") es <b>verdadera</b>, alcanza con:', options: ['Un ejemplo.', 'Un contraejemplo.', 'Revisar todos los casos posibles.', 'Una tabla de verdad.'], answer: 0, explanation: 'Si encontramos un caso que cumple, ya probamos que "existe".' },
    { id: 'lg8', type: 'multi', prompt: 'Seleccioná todas las afirmaciones que sean verdaderas <b>y</b> cuya justificación sea correcta.', options: ['Existe al menos un número impar que es compuesto. Esto puede justificarse con un ejemplo (el 9 = 3·3).', 'Entre el 8 y el 18 existe algún número impar. Esto puede justificarse con un ejemplo (el 11).', 'Todos los números primos son impares. Esto se justifica con un ejemplo (el 7).', 'Existen personas que tocan algún instrumento. Esto puede justificarse con un contraejemplo.'], answer: [0, 1], explanation: 'Las existenciales se justifican con un <b>ejemplo</b>. "Todos los primos son impares" es falsa (el 2 es primo y par) y un ejemplo no alcanza para probar una universal. La última usa mal la palabra contraejemplo.' },
    { id: 'lg9', type: 'single', prompt: 'Un testigo dice que es <b>verdadero</b>: "El culpable es el mayordomo O el coronel". Otro testigo dice que es <b>falso</b>: "El culpable es el coronel O la doncella". ¿Quién es el culpable?', options: ['El mayordomo', 'El coronel', 'La doncella', 'No se puede saber'], answer: 0, paper: true, explanation: 'Una disyunción es falsa solo si sus dos partes son falsas: entonces <b>no</b> es el coronel y <b>no</b> es la doncella. Como "mayordomo O coronel" es verdadera y no es el coronel, tiene que ser el <b>mayordomo</b>.' },
    { id: 'lg10', type: 'single', prompt: 'Si p es <b>verdadera</b> y q es <b>falsa</b>, ¿cuál de estas proposiciones es verdadera?', options: ['p ∨ q', 'p ∧ q', '∼p', '∼p ∧ q'], answer: 0, explanation: 'p ∨ q es V porque al menos una (p) es V. p ∧ q es F (q es F). ∼p es F. ∼p ∧ q es F.' },
    { id: 'lg11', type: 'tf', prompt: 'Si p ∧ q es verdadera, entonces p y q son las dos verdaderas.', answer: true, explanation: 'La conjunción solo es verdadera cuando ambas lo son.' },
    { id: 'lg12', type: 'tf', prompt: 'Si p ∨ q es falsa, entonces al menos una de las dos es verdadera.', answer: false, explanation: 'La disyunción es falsa únicamente cuando <b>las dos</b> son falsas.' },
    { id: 'lg13', type: 'match', prompt: 'Uní cada símbolo con su nombre.', pairs: [['∧', 'Conjunción ("y")'], ['∨', 'Disyunción ("o")'], ['∼', 'Negación ("no")']], explanation: '∧ = y, ∨ = o, ∼ = no.' },
    { id: 'lg14', type: 'single', paper: true, prompt: 'Una provincia da la <b>Beca A</b> a quienes tienen promedio 8 o más <b>y</b> asistencia mayor al 80%. Juan tiene promedio 9 y asistencia del 75%. ¿Obtiene la Beca A?', options: ['No, porque no cumple una de las dos condiciones.', 'Sí, porque cumple una de las dos condiciones.', 'Sí, porque su promedio es muy alto.', 'No se puede saber.'], answer: 0, explanation: 'Las condiciones están unidas por "y": deben cumplirse <b>las dos</b>. Juan no cumple la asistencia.' }
  ];

  /* ===================== NÚMEROS Y OPERACIONES ===================== */
  const CONJ = ['Naturales (ℕ)', 'Enteros (ℤ)', 'Racionales (ℚ)', 'Irracionales (𝕀)', 'Reales (ℝ)', 'No pertenece a ningún conjunto numérico (real)'];
  function gConjuntos(r) {
    const k = r.int(0, 6);
    let expr, val, sets, why;
    if (k === 0) { const a = r.int(2, 25); const n = r.pick([3, 5]); expr = `(−${a})<sup>${n}</sup>`; val = -Math.pow(a, n); sets = [1, 2, 4]; why = `Una base negativa con exponente <b>impar</b> da resultado negativo: ${f(val)}. Es un entero negativo, por eso es entero, racional y real, pero no natural.`; }
    else if (k === 1) { const a = r.int(2, 15); expr = `(−${a})<sup>2</sup>`; val = a * a; sets = [0, 1, 2, 4]; why = `Exponente <b>par</b> con base negativa da positivo: ${val}. Los naturales también son enteros, racionales y reales.`; }
    else if (k === 2) { const a = r.int(2, 20); expr = `√${a * a}`; val = a; sets = [0, 1, 2, 4]; why = `√${a * a} = ${a}, porque ${a}² = ${a * a}. Es natural (y por lo tanto entero, racional y real).`; }
    else if (k === 3) { const a = r.pick([2, 3, 5, 6, 7, 8, 10, 11, 12, 13, 15]); expr = `√${a}`; val = Math.sqrt(a); sets = [3, 4]; why = `${a} no es un cuadrado perfecto, así que √${a} = ${f(U.round(val, 4))}… tiene infinitas cifras decimales <b>no periódicas</b>: es irracional y real.`; }
    else if (k === 4) { let a = r.int(2, 30), b = r.pick([4, 5, 8]); if (a % b === 0) a++; expr = `${a} : ${b}`; val = a / b; sets = [2, 4]; why = `${a} : ${b} = ${f(val)}. Es un número decimal que puede escribirse como fracción (${a}/${b}): es racional y real.`; }
    else if (k === 5) { const a = r.int(2, 12); expr = `√(−${a * a})`; val = NaN; sets = [5]; why = `No existe ningún número real que elevado al cuadrado dé un resultado negativo. Por eso √(−${a * a}) <b>no pertenece</b> a ningún conjunto numérico de los reales.`; }
    else { const a = -r.int(2, 30), b = r.int(2, 9); expr = `(${a}) · ${b}`; val = a * b; sets = [1, 2, 4]; why = `${f(a)} · ${b} = ${f(val)}: entero negativo → entero, racional y real.`; }
    return {
      type: 'multi', paper: true,
      prompt: `Resolvé la siguiente operación y marcá <b>todos</b> los conjuntos numéricos a los que pertenece el resultado:<div class="bigmath">${expr}</div>`,
      options: CONJ, answer: sets, noShuffle: true,
      explanation: why + '<br><small>Recordá: ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ y también 𝕀 ⊂ ℝ. Un número no puede ser racional e irracional a la vez.</small>'
    };
  }

  function gCombinada(r) {
    let k = r.nz(-12, 12), l = r.nz(-20, 20);
    const m = r.int(2, 15), q = r.int(2, 40), A = m * q;
    const s = r.int(4, 25), S = s * s;
    const n = r.nz(-6, 7), e = r.pick([2, 3]);
    const res = k * l + q - s + Math.pow(n, e);
    const expr = `k · l + ${A} : m − √${S} + n<sup>${e}</sup>`;
    const wrongs = [
      -k * l + q - s + Math.pow(n, e),
      k * l + q - s - Math.pow(n, e),
      (k * l + A) / m - s + Math.pow(n, e),
      k * l + q + s + Math.pow(n, e),
      k * l + q - s + n * e
    ];
    const asNum = r.bool();
    const base = {
      paper: true,
      context: `Carla diseñó una máquina que resuelve operaciones combinadas con esta expresión:<div class="bigmath">${expr}</div>Ignacio le asignó estos valores: <b>k = ${f(k)}</b>, <b>l = ${f(l)}</b>, <b>m = ${m}</b>, <b>n = ${f(n)}</b>.`,
      prompt: '¿Qué resultado mostró la máquina de Carla?',
      explanation: `Separamos en <b>términos</b> (los signos + y − que no están dentro de paréntesis separan términos) y resolvemos cada uno:<br>` +
        `• k · l = ${par(k)} · ${par(l)} = ${f(k * l)}<br>• ${A} : m = ${A} : ${m} = ${q}<br>• √${S} = ${s}<br>• n<sup>${e}</sup> = ${par(n)}<sup>${e}</sup> = ${f(Math.pow(n, e))}<br>` +
        `Luego: ${f(k * l)} + ${q} − ${s} + ${par(Math.pow(n, e))} = <b>${f(res)}</b>.<br><small>Error típico: sumar antes de dividir, o equivocarse con el signo de una potencia de base negativa.</small>`
    };
    if (asNum) return Object.assign(base, { type: 'numeric', answer: res });
    const o = U.numOptions(r, res, wrongs, 5);
    return Object.assign(base, { type: 'single', options: o.options, answer: 0 });
  }

  function gSignos(r) {
    const k = r.int(0, 3);
    let expr, val;
    if (k === 0) { const a = r.int(2, 15), b = r.int(2, 15); expr = `(−${a}) · (−${b})`; val = a * b; }
    else if (k === 1) { const b = r.int(2, 12), q = r.int(2, 12); expr = `(−${b * q}) : ${b}`; val = -q; }
    else if (k === 2) { const a = r.int(2, 6), n = r.int(2, 5); expr = `(−${a})<sup>${n}</sup>`; val = Math.pow(-a, n); }
    else { const a = r.int(5, 40), b = r.int(5, 40); expr = `−${a} − ${b}`; val = -a - b; }
    const o = U.numOptions(r, val, [-val, val + 1, val - 1], 4);
    return {
      type: 'single', paper: true, prompt: `Resolvé:<div class="bigmath">${expr}</div>`, options: o.options, answer: 0,
      explanation: `Regla de los signos para multiplicar y dividir: <b>(+)(+) = +</b>, <b>(−)(−) = +</b>, <b>(+)(−) = −</b>. Potencia de base negativa: exponente par → positivo; impar → negativo. En sumas y restas con el mismo signo, se suman los valores y se conserva el signo.<br>Resultado: <b>${f(val)}</b>.`
    };
  }

  const numerosStatic = [
    { id: 'nu1', type: 'tf', prompt: 'Los números "con coma" (como 2,5) forman parte del conjunto de los números enteros.', answer: false, explanation: '2,5 no es entero; es <b>racional</b> porque se puede escribir como fracción (5/2).' },
    { id: 'nu2', type: 'single', prompt: '¿Cuál de estos números es <b>irracional</b>?', options: ['π', '0,75', '−8', '√49'], answer: 0, explanation: 'π tiene infinitas cifras decimales no periódicas. √49 = 7 es natural.' },
    { id: 'nu3', type: 'single', prompt: 'El número −15 pertenece a:', options: ['Enteros, racionales y reales.', 'Naturales, enteros y reales.', 'Solo a los enteros.', 'Irracionales y reales.'], answer: 0, explanation: 'Los negativos no son naturales. Todo entero es también racional y real.' },
    { id: 'nu4', type: 'match', prompt: 'Uní cada número con el conjunto <b>más pequeño</b> al que pertenece.', pairs: [['12', 'Naturales'], ['−7', 'Enteros'], ['3/4', 'Racionales'], ['√2', 'Irracionales']], explanation: 'ℕ: 1, 2, 3…; ℤ agrega negativos y el 0; ℚ: fracciones; 𝕀: infinitas cifras no periódicas.' },
    { id: 'nu5', type: 'single', paper: true, prompt: 'En la expresión 5 + 3 · 4, ¿qué se resuelve primero?', options: ['La multiplicación 3 · 4', 'La suma 5 + 3', 'Da igual el orden', 'Se resuelve de derecha a izquierda'], answer: 0, explanation: 'Primero potencias y raíces, después multiplicaciones y divisiones, y al final sumas y restas (separando en términos). 5 + 12 = 17.' }
  ];

  /* ===================== SISTEMAS DE NUMERACIÓN ===================== */
  function gBin2Dec(r) {
    const n = r.int(65, 1023); const bin = n.toString(2);
    const parts = bin.split('').map((d, i) => ({ d, p: bin.length - 1 - i })).filter((x) => x.d === '1');
    return {
      type: 'numeric', paper: true,
      prompt: `¿A qué número corresponde, en el sistema decimal posicional, la siguiente lista de ceros y unos (sistema binario)?<div class="bigmath">${bin}<sub>2</sub></div>`,
      answer: n, placeholder: 'Ej.: 74586',
      explanation: `Cada cifra se multiplica por una potencia de 2 según su posición, empezando por 2<sup>0</sup> desde la derecha. Sumamos solo donde hay 1:<br>` +
        parts.map((x) => `2<sup>${x.p}</sup> = ${Math.pow(2, x.p)}`).join(' + ') + `<br>= <b>${n}</b>`
    };
  }
  function flipBit(b, i) { return b.slice(0, i) + (b[i] === '1' ? '0' : '1') + b.slice(i + 1); }
  function gDec2Bin(r) {
    const n = r.int(60, 1000); const bin = n.toString(2);
    const L = bin.length;
    const variants = [flipBit(bin, r.int(1, L - 1)), '1' + bin, bin.slice(0, -1), '0' + bin.slice(1), flipBit(bin, r.int(1, L - 1))];
    const uniq = [...new Set(variants)].filter((v) => v !== bin && parseInt(v, 2) !== n && v.length > 1);
    const ninguna = r.bool(0.25);
    let options, answer;
    if (ninguna) { options = uniq.slice(0, 4).concat(['Ninguna de las opciones es correcta']); answer = options.length - 1; }
    else { options = [bin].concat(uniq.slice(0, 3)).concat(['Ninguna de las opciones es correcta']); answer = 0; }
    const steps = []; let x = n; while (x > 0) { steps.push(`${x} : 2 = ${Math.floor(x / 2)}, resto <b>${x % 2}</b>`); x = Math.floor(x / 2); }
    return {
      type: 'single', paper: true, keepLast: true,
      prompt: `Dado el número decimal <b>${n}</b>, ¿cuál de las siguientes listas de ceros y unos le corresponde en el sistema binario?`,
      options, answer,
      explanation: `Dividimos sucesivamente por 2 y anotamos los restos:<br>${steps.join('<br>')}<br>Leyendo los restos <b>de abajo hacia arriba</b>: <b>${bin}</b>.` + (ninguna ? '<br>Como esa lista no aparece entre las opciones, la respuesta es "Ninguna de las opciones es correcta".' : '') +
        '<br><small>Truco para verificar: un número par termina en 0 en binario, y uno impar termina en 1.</small>'
    };
  }
  function gPolinomica(r) {
    const digits = []; const L = r.int(4, 6);
    let num = 0; const terms = [];
    for (let p = L - 1; p >= 0; p--) { const d = p === L - 1 ? r.int(1, 9) : (r.bool(0.35) ? 0 : r.int(1, 9)); digits.push(d); num += d * Math.pow(10, p); if (d) terms.push(`${d} · 10<sup>${p}</sup>`); }
    if (r.bool()) {
      return { type: 'numeric', paper: true, prompt: `Indicá a qué número corresponde la siguiente descomposición polinómica en el sistema decimal:<div class="bigmath">${terms.join(' + ')}</div>`, answer: num, placeholder: 'Ej.: 18400', explanation: `10<sup>0</sup> = 1, 10<sup>1</sup> = 10, 10<sup>2</sup> = 100, etc. La potencia indica la <b>posición</b>; donde no hay término, va un 0.<br>${terms.join(' + ')} = <b>${num}</b>` };
    }
    const wrong1 = terms.map((t, i) => t.replace(/10<sup>(\d+)<\/sup>/, (m, p) => `10<sup>${+p + 1}</sup>`)).join(' + ');
    const shifted = digits.map((d, i) => ({ d, p: L - 2 - i })).filter((x) => x.d && x.p >= 0).map((x) => `${x.d} · 10<sup>${x.p}</sup>`).join(' + ');
    const sumForm = digits.filter((d) => d).map((d, i) => `${d} + `).join('').slice(0, -3);
    return { type: 'single', paper: true, prompt: `¿Cuál es la descomposición polinómica del número <b>${num}</b>?`, options: [terms.join(' + '), wrong1, shifted || '1 · 10<sup>0</sup>', sumForm], answer: 0, explanation: `Cada cifra se multiplica por la potencia de 10 de su posición (desde la derecha empezando en 10<sup>0</sup>): <b>${terms.join(' + ')}</b>.` };
  }
  const numeracionStatic = [
    { id: 'sn1', type: 'single', prompt: 'En el sistema binario se usan los dígitos:', options: ['0 y 1', '0 al 9', '1 y 2', '0, 1 y 2'], answer: 0, explanation: 'El sistema binario (base 2) usa solo 0 y 1; es el que usan las computadoras.' },
    { id: 'sn2', type: 'tf', prompt: 'En un sistema posicional, el valor de una cifra depende de la posición que ocupa.', answer: true, explanation: 'En 333, el primer 3 vale 300, el segundo 30 y el último 3.' },
    { id: 'sn3', type: 'single', prompt: '¿Cuánto vale 10<sup>0</sup>?', options: ['1', '0', '10', 'No existe'], answer: 0, explanation: 'Todo número distinto de cero elevado a la 0 da 1.' },
    { id: 'sn4', type: 'single', prompt: 'En el número 50 708, ¿qué valor representa la cifra 7?', options: ['700', '7', '70', '7000'], answer: 0, explanation: 'Está en la posición de las centenas: 7 · 10<sup>2</sup> = 700.' },
    { id: 'sn5', type: 'tf', prompt: 'Un número decimal par, escrito en binario, termina siempre en 0.', answer: true, explanation: 'La última cifra binaria es el resto de dividir por 2: si es par el resto es 0.' }
  ];

  /* ===================== ESTADÍSTICA ===================== */
  function gFrecAbs(r) {
    const base = r.pick([[29, 35, 39, 45], [36, 38, 40, 42], [1, 2, 3, 4], [10, 20, 30, 40]]);
    const ctx = base[0] === 29 || base[0] === 36 ? ['número de calzado', 'jugadores de un club'] : base[0] === 1 ? ['cantidad de hermanos/as', 'estudiantes de un curso'] : ['minutos de viaje', 'empleados/as de una empresa'];
    const data = []; for (let i = 0; i < 30; i++) data.push(r.pick(base));
    const target = r.pick(base); const fa = data.filter((x) => x === target).length;
    const tipo = r.int(0, 2);
    const grid = '<div class="datagrid">' + data.map((x) => '<span>' + x + '</span>').join('') + '</div>';
    const expl = `La <b>frecuencia absoluta</b> es la cantidad de veces que aparece un valor. Contando el ${target} en los 30 datos: <b>${fa}</b>.`;
    if (tipo === 0) return { type: 'numeric', paper: true, context: `Se consultó a ${ctx[1]} su ${ctx[0]}. Las respuestas fueron:${grid}`, prompt: `¿Cuál es la <b>frecuencia absoluta</b> del valor ${target}?`, answer: fa, explanation: expl + '<br><small>Consejo: tachá cada dato a medida que lo contás para no repetir.</small>' };
    if (tipo === 1) return { type: 'numeric', paper: true, context: `Se consultó a ${ctx[1]} su ${ctx[0]}. Las respuestas fueron:${grid}`, prompt: `¿Qué <b>porcentaje</b> de las respuestas corresponde al valor ${target}? (redondeá a dos decimales si hace falta)`, answer: U.round((fa / 30) * 100, 2), tol: 0.011, unit: '%', explanation: expl + `<br>Frecuencia porcentual = ${fa} : 30 · 100 = <b>${fp(U.round((fa / 30) * 100, 2))}%</b>.` };
    return { type: 'numeric', paper: true, context: `Se consultó a ${ctx[1]} su ${ctx[0]}. Las respuestas fueron:${grid}`, prompt: `¿Cuál es la <b>frecuencia relativa</b> del valor ${target}? (redondeá a dos decimales)`, answer: U.round(fa / 30, 2), tol: 0.011, explanation: expl + `<br>Frecuencia relativa = frecuencia absoluta : total = ${fa} : 30 = <b>${fp(U.round(fa / 30, 2))}</b>.` };
  }

  function gPctTabla(r) {
    const edades = [12, 13, 14, 15, 16]; const cant = edades.map(() => r.int(5, 25));
    const total = U.sum(cant); const corte = r.pick([13, 14, 15]); const menos = r.bool();
    const sel = edades.map((e, i) => ((menos ? e <= corte : e >= corte) ? cant[i] : 0));
    const parte = U.sum(sel); const pct = U.round((parte / total) * 100, 2);
    const wrongs = [U.round(((total - parte) / total) * 100, 2), U.round((cant[edades.indexOf(corte)] / total) * 100, 2), U.round(parte / total, 2), U.round((parte / 100) * total / 10, 2), U.round((parte / (total + 10)) * 100, 2)];
    const o = U.numOptions(r, pct, wrongs, 5, 2);
    return {
      type: 'single', paper: true,
      context: 'Las edades de los/las adolescentes que van a un gimnasio se detallan en la tabla:' + H.table(['Edad', 'Cantidad de personas'], edades.map((e, i) => [e, cant[i]])),
      prompt: `¿Qué porcentaje de adolescentes tiene <b>${corte} años o ${menos ? 'menos' : 'más'}</b>? (redondeo a dos decimales)`,
      options: o.options.map((x) => x + '%'), answer: 0,
      explanation: `Total de personas: ${cant.join(' + ')} = ${total}.<br>Con ${corte} años o ${menos ? 'menos' : 'más'}: ${sel.filter((x) => x).join(' + ')} = ${parte}.<br>Porcentaje: ${parte} : ${total} · 100 = <b>${f(pct, 2)}%</b> (regla de tres simple: si ${total} es el 100%, ${parte} es el x%).`
    };
  }

  function gPromedio(r) {
    const dias = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
    const vals = dias.map(() => U.round(r.int(4000, 8500) / 100, 2));
    const s = U.round(U.sum(vals), 2); const prom = U.round(s / 7, 2);
    const o = U.numOptions(r, prom, [U.round(s / 2, 2), U.round(s / 14, 2), s, U.round(s / 5, 2), U.round(Math.max(...vals) - Math.min(...vals), 2)], 5, 2);
    return {
      type: 'single', paper: true,
      context: 'En la tabla se muestra el dinero que gasta Lucas en transporte en una semana:' + H.table(dias.map((d) => d.slice(0, 3)), [vals.map((v) => '$' + f(v, 2))]),
      prompt: '¿Cuál es el gasto <b>promedio diario</b> de Lucas en transporte? (redondeo a dos decimales)',
      options: o.options.map((x) => `Gasta un promedio de $${x} diarios`), answer: 0,
      explanation: `El <b>promedio</b> (media aritmética) es la suma de todos los datos dividida por la cantidad de datos.<br>Suma: ${vals.map((v) => f(v, 2)).join(' + ')} = ${f(s, 2)}<br>Promedio: ${f(s, 2)} : 7 = <b>$${f(prom, 2)}</b>.`
    };
  }

  function gModaMediana(r) {
    const n = r.pick([7, 9, 10, 11]);
    const data = []; for (let i = 0; i < n; i++) data.push(r.int(1, 12));
    // asegurar una única moda
    const modaVal = r.pick(data); data.push(modaVal, modaVal);
    const sorted = data.slice().sort((a, b) => a - b);
    const counts = {}; sorted.forEach((x) => (counts[x] = (counts[x] || 0) + 1));
    const maxc = Math.max(...Object.values(counts)); const modas = Object.keys(counts).filter((k) => counts[k] === maxc).map(Number);
    const N = sorted.length;
    const med = N % 2 ? sorted[(N - 1) / 2] : (sorted[N / 2 - 1] + sorted[N / 2]) / 2;
    const prom = U.round(U.sum(sorted) / N, 2);
    const ctx = 'Estos son los goles que hizo un equipo en cada partido del torneo:<div class="datagrid">' + data.map((x) => '<span>' + x + '</span>').join('') + '</div>';
    const what = modas.length === 1 ? r.pick(['moda', 'mediana', 'promedio']) : r.pick(['mediana', 'promedio']);
    const ordered = `Ordenados: ${sorted.join(', ')} (${N} datos).`;
    if (what === 'moda') return { type: 'numeric', paper: true, context: ctx, prompt: '¿Cuál es la <b>moda</b> de estos datos?', answer: modas[0], explanation: `La <b>moda</b> es el valor que más se repite. ${ordered}<br>El ${modas[0]} aparece ${maxc} veces: moda = <b>${modas[0]}</b>.` };
    if (what === 'mediana') return { type: 'numeric', paper: true, context: ctx, prompt: '¿Cuál es la <b>mediana</b> de estos datos?', answer: med, tol: 0.001, explanation: `La <b>mediana</b> es el valor del medio cuando los datos están <b>ordenados</b>. ${ordered}<br>` + (N % 2 ? `Como hay una cantidad impar, el del medio es el lugar ${(N + 1) / 2}: <b>${fp(med)}</b>.` : `Como hay una cantidad par, se promedian los dos del medio (lugares ${N / 2} y ${N / 2 + 1}): (${sorted[N / 2 - 1]} + ${sorted[N / 2]}) : 2 = <b>${fp(med)}</b>.`) };
    return { type: 'numeric', paper: true, context: ctx, prompt: '¿Cuál es el <b>promedio</b> de goles por partido? (redondeá a dos decimales si hace falta)', answer: prom, tol: 0.011, explanation: `Suma = ${U.sum(sorted)}; cantidad de datos = ${N}.<br>Promedio = ${U.sum(sorted)} : ${N} = <b>${fp(prom)}</b>.` };
  }

  function gPie(r) {
    const total = r.int(9000, 30000);
    const cats = ['Partido A', 'Partido B', 'Partido C', 'Votos nulos', 'Votos en blanco'];
    let pcts = [r.int(25, 40), r.int(20, 30), r.int(8, 15), r.int(3, 6)]; pcts.push(100 - U.sum(pcts));
    const i = r.int(0, 4); const ans = Math.floor((total * pcts[i]) / 100);
    return {
      type: 'numeric', paper: true,
      context: `Los resultados de la última elección para intendente en una ciudad se muestran en el gráfico circular. Votaron <b>${total}</b> personas.` + H.pie(cats, pcts),
      prompt: `¿Cuántos votos obtuvo <b>${cats[i]}</b>? Si el resultado tiene decimales, redondeá al <b>entero menor</b>.`,
      answer: ans,
      explanation: `${cats[i]} tiene el ${pcts[i]}% de los votos. Calculamos el ${pcts[i]}% de ${total}:<br>${total} · ${pcts[i]} : 100 = ${f(U.round((total * pcts[i]) / 100, 2))} → redondeando al entero menor: <b>${ans}</b>.`
    };
  }

  function gBarCheck(r) {
    const nombres = r.sample(['Emiliano', 'Cora', 'Nicanor', 'Francisco', 'Isabella', 'Mateo', 'Olivia', 'Bautista'], 5);
    const vals = nombres.map(() => r.int(10, 90) * 10);
    const ok = r.bool();
    let shown = vals.slice();
    let err = '';
    if (!ok) { const a = r.int(0, 4); let b = r.int(0, 4); while (b === a || vals[a] === vals[b]) b = (b + 1) % 5; [shown[a], shown[b]] = [shown[b], shown[a]]; err = `Las barras de ${nombres[a]} y ${nombres[b]} están intercambiadas: ${nombres[a]} tiene ${vals[a]} y no ${shown[a]}.`; }
    return {
      type: 'single',
      context: 'Los nombres más registrados de bebés en lo que va del año:' + H.table(['Nombre', 'Cantidad de bebés'], nombres.map((n, i) => [n, vals[i]])) + H.bars(nombres, shown, 'Bebés'),
      prompt: 'Decidí si el gráfico de barras representa correctamente los datos de la tabla.',
      options: ['Sí, el gráfico es correcto.', 'No, el gráfico no representa correctamente los datos.'], answer: ok ? 0 : 1, noShuffle: true,
      explanation: 'Hay que comparar la altura de cada barra con el valor de la tabla, uno por uno. ' + (ok ? 'Todas coinciden.' : err)
    };
  }

  function gFrecTabla(r) {
    const vals = [1, 2, 3, 4, 5]; const fam = vals.map(() => r.int(2, 30) * 4); const total = U.sum(fam);
    const prom = U.round(U.sum(vals.map((v, i) => v * fam[i])) / total, 2);
    return {
      type: 'numeric', paper: true,
      context: 'Una encuesta preguntó a familias cuántos celulares tienen en su casa:' + H.table(['Celulares', 'Cantidad de familias'], vals.map((v, i) => [v, fam[i]])),
      prompt: '¿Cuál es el <b>promedio</b> de celulares por familia? (redondeá a dos decimales)', answer: prom, tol: 0.011,
      explanation: `Cuando los datos están en una tabla de frecuencias, se multiplica cada valor por su frecuencia, se suma todo y se divide por el total:<br>(${vals.map((v, i) => `${v}·${fam[i]}`).join(' + ')}) : ${total} = ${U.sum(vals.map((v, i) => v * fam[i]))} : ${total} = <b>${fp(prom)}</b>.`
    };
  }

  const estadStatic = [
    { id: 'es1', type: 'match', prompt: 'Uní cada medida con su definición.', pairs: [['Promedio', 'Suma de los datos dividida por la cantidad de datos'], ['Moda', 'Valor que más se repite'], ['Mediana', 'Valor central con los datos ordenados']], explanation: 'Son las tres <b>medidas de tendencia central</b>.' },
    { id: 'es2', type: 'single', prompt: 'La variable "color de ojos" es:', options: ['Cualitativa', 'Cuantitativa discreta', 'Cuantitativa continua', 'No es una variable'], answer: 0, explanation: 'Se expresa con cualidades (palabras), no con números.' },
    { id: 'es3', type: 'single', prompt: 'La variable "cantidad de hermanos" es:', options: ['Cuantitativa discreta', 'Cuantitativa continua', 'Cualitativa', 'Una frecuencia'], answer: 0, explanation: 'Es numérica y toma valores enteros que se cuentan (0, 1, 2…): discreta.' },
    { id: 'es4', type: 'single', prompt: 'La variable "altura de una persona" es:', options: ['Cuantitativa continua', 'Cuantitativa discreta', 'Cualitativa', 'Una moda'], answer: 0, explanation: 'Se mide y puede tomar cualquier valor dentro de un intervalo (1,63 m; 1,635 m…).' },
    { id: 'es5', type: 'tf', prompt: 'La suma de todas las frecuencias relativas de una tabla da siempre 1 (o sea, 100%).', answer: true, explanation: 'Cada frecuencia relativa es una parte del total; todas juntas forman el total.' },
    { id: 'es6', type: 'single', prompt: 'Si se encuesta a 200 estudiantes de una escuela de 1500, los 200 estudiantes son:', options: ['La muestra', 'La población', 'La variable', 'La frecuencia'], answer: 0, explanation: 'La <b>población</b> es el total (1500). La <b>muestra</b> es la parte que se estudia (200).' },
    { id: 'es7', type: 'single', prompt: '¿Qué gráfico es más adecuado para mostrar cómo se reparte un total en porcentajes?', options: ['Gráfico circular (de torta)', 'Gráfico de líneas', 'Tabla de verdad', 'Sistema de ecuaciones'], answer: 0, explanation: 'El gráfico circular muestra las partes de un todo: todos los sectores suman 100%.' }
  ];

  /* ===================== MATRICES ===================== */
  function gDet(r) {
    const a = r.nz(-60, 99), b = r.nz(-99, 99), c = r.nz(-99, 99), d = r.nz(-60, 99);
    const v = a * d - b * c;
    return { type: 'numeric', paper: true, prompt: `Calculá el siguiente determinante:<div class="bigmath">${H.det([[a, b], [c, d]])}</div>`, answer: v, placeholder: 'Ej.: -780',
      explanation: `Determinante 2×2: <b>(diagonal principal) − (diagonal secundaria)</b>.<br>${par(a)} · ${par(d)} − ${par(b)} · ${par(c)} = ${f(a * d)} − ${par(b * c)} = <b>${f(v)}</b>.<br><small>Cuidado con el "menos por menos".</small>` };
  }
  function gMatProm(r) {
    const M = []; for (let i = 0; i < 4; i++) { const row = []; for (let j = 0; j < 5; j++) row.push(r.int(12000, 20000)); M.push(row); }
    const porFila = r.bool();
    const dias = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes'];
    const i = porFila ? r.int(0, 3) : r.int(0, 4);
    const vals = porFila ? M[i] : M.map((row) => row[i]);
    const s = U.sum(vals); const prom = U.round(s / vals.length, 2);
    const other = porFila ? U.round(U.sum(M.map((row) => row[0])) / 4, 2) : U.round(U.sum(M[0]) / 5, 2);
    const o = U.numOptions(r, prom, [U.round(s / 2, 2), other, U.round(s / (vals.length + 1), 2), U.round(s / 10, 2), U.round(s / 4 / 5, 2)], 5, 2);
    return {
      type: 'single', paper: true,
      context: `Una hamburguesería organizó sus ingresos de enero en una matriz. Las <b>filas</b> son las semanas (fila 1 → semana 1) y las <b>columnas</b> los días de lunes a viernes (columna 1 → lunes).<div class="center">${H.matrix(M)}</div>`,
      prompt: porFila ? `Calculá el ingreso promedio diario durante la <b>semana ${i + 1}</b>.` : `Calculá el ingreso promedio de los <b>${dias[i]}</b> del mes.`,
      options: o.options.map((x) => '$' + x), answer: 0,
      explanation: (porFila ? `La semana ${i + 1} es la <b>fila ${i + 1}</b>.` : `Los ${dias[i]} son la <b>columna ${i + 1}</b>.`) + `<br>Suma: ${vals.join(' + ')} = ${s}<br>Promedio: ${s} : ${vals.length} = <b>$${f(prom, 2)}</b>.`
    };
  }
  function gMatElem(r) {
    const m = r.int(2, 4), n = r.int(2, 4); const M = []; for (let i = 0; i < m; i++) { const row = []; for (let j = 0; j < n; j++) row.push(r.int(-20, 30)); M.push(row); }
    const k = r.int(0, 2);
    if (k === 0) { const o = [m + ' × ' + n, n + ' × ' + m, String(m * n), (m + 1) + ' × ' + n, m + ' × ' + (n + 1), String(m + n)]; const uniq = [...new Set(o)].slice(0, 4); return { type: 'single', paper: true, prompt: `¿Cuál es el <b>orden</b> de la matriz A?<div class="center">${H.matrix(M, 'A')}</div>`, options: uniq, answer: 0, explanation: `El orden se indica como <b>filas × columnas</b>: A tiene ${m} filas y ${n} columnas → ${m} × ${n}.` }; }
    const i = r.int(0, m - 1), j = r.int(0, n - 1);
    if (k === 1) { const o = U.numOptions(r, M[i][j], [j < m && i < n ? M[j][i] : M[0][0], M[m - 1 - i][j], M[i][n - 1 - j]], 4); return { type: 'single', paper: true, prompt: `En la matriz A, ¿cuál es el elemento <b>a<sub>${i + 1}${j + 1}</sub></b>?<div class="center">${H.matrix(M, 'A')}</div>`, options: o.options, answer: 0, explanation: `a<sub>ij</sub>: el primer subíndice es la <b>fila</b> y el segundo la <b>columna</b>. a<sub>${i + 1}${j + 1}</sub> está en la fila ${i + 1}, columna ${j + 1}: <b>${f(M[i][j])}</b>.` }; }
    const B = M.map((row) => row.map(() => r.int(-15, 20))); const sumar = r.bool(); const esc = r.pick([2, 3, -2, 5]);
    if (sumar) { const v = M[i][j] + B[i][j]; const o = U.numOptions(r, v, [M[i][j] - B[i][j], M[i][j] * B[i][j]], 4); return { type: 'single', paper: true, prompt: `Si C = A + B, ¿cuánto vale el elemento <b>c<sub>${i + 1}${j + 1}</sub></b>?<div class="center">${H.matrix(M, 'A')} &nbsp; ${H.matrix(B, 'B')}</div>`, options: o.options, answer: 0, explanation: `Para sumar matrices (del mismo orden) se suman los elementos que están en la misma posición: c<sub>${i + 1}${j + 1}</sub> = ${f(M[i][j])} + ${par(B[i][j])} = <b>${f(v)}</b>.` }; }
    const v = esc * M[i][j]; const o = U.numOptions(r, v, [esc + M[i][j], M[i][j]], 4);
    return { type: 'single', paper: true, prompt: `Si C = ${esc} · A, ¿cuánto vale el elemento <b>c<sub>${i + 1}${j + 1}</sub></b>?<div class="center">${H.matrix(M, 'A')}</div>`, options: o.options, answer: 0, explanation: `Al multiplicar una matriz por un número, se multiplica <b>cada elemento</b> por ese número: ${par(esc)} · ${par(M[i][j])} = <b>${f(v)}</b>.` };
  }
  const matStatic = [
    { id: 'ma1', type: 'tf', prompt: 'Solo se pueden sumar dos matrices si tienen el mismo orden (misma cantidad de filas y de columnas).', answer: true, explanation: 'La suma se hace elemento a elemento: cada posición tiene que existir en ambas.' },
    { id: 'ma2', type: 'single', prompt: 'Una matriz cuadrada es la que tiene:', options: ['Igual cantidad de filas que de columnas', 'Solo números positivos', 'Cuatro elementos', 'Una sola fila'], answer: 0, explanation: 'Por ejemplo, 2×2 o 3×3. El determinante solo se calcula en matrices cuadradas.' },
    { id: 'ma3', type: 'single', prompt: 'En una matriz de orden 3 × 4 hay en total:', options: ['12 elementos', '7 elementos', '3 elementos', '34 elementos'], answer: 0, explanation: '3 filas por 4 columnas = 12 elementos.' }
  ];

  /* ===================== ECUACIONES Y SISTEMAS ===================== */
  function gEcLineal(r) {
    let x, a, c, e, b, d, g2;
    for (let t = 0; t < 50; t++) {
      x = r.int(-20, 60); a = r.int(2, 12); c = r.int(1, 12); e = r.int(1, 9) * (r.bool() ? 1 : -1);
      b = -r.int(10, 300); d = r.int(10, 400);
      const coef = a + c - e; if (coef === 0) continue;
      g2 = coef * x + b - d; // a x + b + c x = d + e x + g2
      if (g2 !== 0) break;
    }
    const left = `${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)} + ${H.lin(c, 'x', true)}`;
    const right = `${d}${H.lin(e, 'x')} ${g2 < 0 ? '−' : '+'} ${Math.abs(g2)}`;
    const coef = a + c - e;
    return { type: 'numeric', paper: true, prompt: `Resolvé la siguiente ecuación lineal y escribí el valor de x:<div class="bigmath">${left} = ${right}</div>`, answer: x, placeholder: 'Ej.: 75',
      explanation: `1) Agrupamos las x a la izquierda y los números a la derecha (lo que pasa de lado cambia de signo):<br>${a}x + ${H.lin(c, 'x', true)}${H.lin(-e, 'x')} = ${d} ${g2 < 0 ? '−' : '+'} ${Math.abs(g2)} ${b < 0 ? '+' : '−'} ${Math.abs(b)}<br>2) Operamos: ${coef}x = ${coef * x}<br>3) Despejamos: x = ${coef * x} : ${par(coef)} = <b>${x}</b>.<br><small>Verificá reemplazando x en la ecuación original: los dos lados deben dar lo mismo.</small>` };
  }
  function solve2(a, b, c, d, e, g) { const D = a * e - b * d; return [(c * e - b * g) / D, (a * g - c * d) / D]; }
  function gSistema(r) {
    let x, y, a, b, d, e;
    do { x = r.int(-8, 10); y = r.int(-6, 40); a = r.nz(-10, 12); b = r.nz(-4, 5); d = r.nz(-20, 20); e = r.nz(-5, 6); } while (a * e - b * d === 0);
    const c = a * x + b * y, g = d * x + e * y;
    const S = (p, q) => `S = (${fp(p)} ; ${fp(q)})`;
    const cand = [S(y, x), S(-x, -y), S(x, 2 * y), S(x + 1, y), S(x, -y)];
    const uniq = [...new Set(cand)].filter((s) => s !== S(x, y)).slice(0, 4);
    const ninguna = r.bool(0.2);
    const options = (ninguna ? uniq : [S(x, y)].concat(uniq.slice(0, 3))).concat(['Ninguna opción es correcta']);
    return { type: 'single', paper: true, keepLast: true,
      prompt: `Resolvé el siguiente sistema de ecuaciones lineales 2×2 con alguno de los métodos aprendidos:<div class="bigmath">${H.system([H.linExpr([[a, 'x'], [b, 'y']]) + ' = ' + f(c), H.linExpr([[d, 'x'], [e, 'y']]) + ' = ' + f(g)])}</div>`,
      options, answer: ninguna ? options.length - 1 : 0,
      explanation: `La solución es <b>x = ${x}</b>, <b>y = ${y}</b>, o sea S = (${x} ; ${y})${ninguna ? ', que no está entre las opciones' : ''}.<br><b>Método por determinantes (Cramer):</b> Δ = ${par(a)}·${par(e)} − ${par(b)}·${par(d)} = ${f(a * e - b * d)}; Δx = ${par(c)}·${par(e)} − ${par(b)}·${par(g)} = ${f(c * e - b * g)}; Δy = ${par(a)}·${par(g)} − ${par(c)}·${par(d)} = ${f(a * g - c * d)}.<br>x = Δx : Δ = ${x}; y = Δy : Δ = ${y}.<br><small>Siempre podés verificar reemplazando los valores en las dos ecuaciones.</small>` };
  }
  const ART = { remera: 'una', jean: 'un', 'entrada de adulto': 'una', 'entrada de menor': 'una', cuaderno: 'un', lapicera: 'una' };
  const cant = (n, plural, sing) => (n === 1 ? (ART[sing] || 'un') + ' ' + sing : n + ' ' + plural);
  function gSisProblema(r) {
    const ctxs = [
      ['remeras', 'jeans', 'Una tienda liquida remeras y jeans.', 'remera', 'jean', [600, 2500], [2000, 6000]],
      ['entradas de adulto', 'entradas de menor', 'Un cine vende entradas de adulto y de menor.', 'entrada de adulto', 'entrada de menor', [3000, 6000], [1500, 2900]],
      ['cuadernos', 'lapiceras', 'Una librería vende cuadernos y lapiceras.', 'cuaderno', 'lapicera', [1200, 3000], [300, 1100]]
    ];
    const [A, B, intro, a1, b1, ra, rb] = r.pick(ctxs);
    const px = r.int(ra[0] / 10, ra[1] / 10) * 10, py = r.int(rb[0] / 10, rb[1] / 10) * 10;
    let m1, n1, m2, n2; do { m1 = r.int(1, 6); n1 = r.int(1, 4); m2 = r.int(1, 6); n2 = r.int(1, 4); } while (m1 * n2 - n1 * m2 === 0);
    const t1 = m1 * px + n1 * py, t2 = m2 * px + n2 * py;
    const askX = r.bool();
    return { type: 'numeric', paper: true, prefix: '$',
      context: `${intro}<br>Alan compró <b>${cant(m1, A, a1)}</b> y <b>${cant(n1, B, b1)}</b> y pagó <b>$${t1}</b>.<br>María compró <b>${cant(m2, A, a1)}</b> y <b>${cant(n2, B, b1)}</b> y pagó <b>$${t2}</b>.`,
      prompt: `¿Cuánto cuesta cada <b>${askX ? a1 : b1}</b>?`, answer: askX ? px : py,
      hint: 'Llamá x al precio de cada ' + a1 + ' e y al precio de cada ' + b1 + '. Planteá una ecuación por cada persona.',
      explanation: `Llamamos x = precio de cada ${a1}, y = precio de cada ${b1}. Planteamos el sistema:<br>${H.system([H.linExpr([[m1, 'x'], [n1, 'y']]) + ' = ' + t1, H.linExpr([[m2, 'x'], [n2, 'y']]) + ' = ' + t2])}<br>Resolviéndolo (por sustitución, igualación o determinantes) obtenemos x = ${px}, y = ${py}.<br>Respuesta: cada ${askX ? a1 : b1} cuesta <b>$${askX ? px : py}</b>.<br>Verificación: ${m1}·${px} + ${n1}·${py} = ${t1} ✔` };
  }
  function gPlanteo(r) {
    const n = r.int(3, 20), a = r.int(2, 5), b = r.int(2, 30); const res = a * n + b;
    const veces = { 2: 'El doble', 3: 'El triple', 4: 'El cuádruple', 5: 'El quíntuple' }[a];
    return { type: 'single', paper: true, prompt: `"${veces} de un número, aumentado en ${b}, es igual a ${res}". ¿Qué ecuación representa esta situación?`,
      options: [`${a}x + ${b} = ${res}`, `${a}(x + ${b}) = ${res}`, `x + ${a} + ${b} = ${res}`, `${a}x = ${res} + ${b}`], answer: 0,
      explanation: `"${veces} de un número" = ${a}x; "aumentado en ${b}" = + ${b}. Ecuación: <b>${a}x + ${b} = ${res}</b>, cuya solución es x = ${n}.` };
  }
  const ecStatic = [
    { id: 'ec1', type: 'tf', prompt: 'Resolver un sistema de ecuaciones 2×2 significa encontrar los valores de x e y que cumplen las dos ecuaciones a la vez.', answer: true, explanation: 'La solución es un par (x ; y) que verifica ambas ecuaciones.' },
    { id: 'ec2', type: 'multi', prompt: '¿Cuáles de estos son métodos para resolver sistemas de ecuaciones 2×2?', options: ['Sustitución', 'Igualación', 'Determinantes (Cramer)', 'Moda', 'Descomposición polinómica'], answer: [0, 1, 2], explanation: 'Sustitución, igualación, reducción y determinantes son métodos de resolución.' },
    { id: 'ec3', type: 'single', paper: true, prompt: 'Si x = 4 es solución de 3x − a = 5, ¿cuánto vale a?', options: ['7', '17', '−7', '3'], answer: 0, explanation: '3·4 − a = 5 → 12 − a = 5 → a = 7.' }
  ];

  /* ===================== FUNCIONES ===================== */
  function gEval(r) {
    const m = r.nz(-40, 40); const b = U.round(r.int(-9999, 9999) / 10, 1); const x = r.nz(-9, 9);
    const v = U.round(m * x + b, 2);
    return { type: 'numeric', paper: true, prompt: `Si se introduce el número <b>${f(x)}</b> como valor de entrada en una máquina con la expresión <span class="nowrap">f(x) = ${H.lin(m, 'x', true)} ${b < 0 ? '−' : '+'} ${f(Math.abs(b))}</span>, ¿qué número sale?`, answer: v, tol: 0.001, placeholder: 'Ej.: -7547,42',
      explanation: `Reemplazamos x por ${f(x)}: f(${f(x)}) = ${f(m)} · ${par(x)} ${b < 0 ? '−' : '+'} ${f(Math.abs(b))} = ${f(m * x)} ${b < 0 ? '−' : '+'} ${f(Math.abs(b))} = <b>${f(v)}</b>.` };
  }
  function gFormula(r) {
    const k = r.int(0, 2);
    if (k === 0) { const ini = r.int(55, 100), d = U.round(r.int(2, 15) / 10, 1); return { type: 'single', prompt: `Un celular tiene <b>${ini}%</b> de batería. Por cada minuto que pasa, se descarga un <b>${f(d)}%</b>. ¿Qué fórmula permite calcular el porcentaje de batería (y) según los minutos transcurridos (x)?`, options: [`y = ${ini} − ${f(d)}x`, `y = ${ini} + ${f(d)}x`, `y = −${ini} + ${f(d)}x`, `y = ${f(d)} − ${ini}x`], answer: 0, explanation: `Empieza en ${ini} (ordenada al origen) y <b>disminuye</b> ${f(d)} por minuto: la pendiente es negativa. y = ${ini} − ${f(d)}x.` }; }
    if (k === 1) { const ini = r.int(10, 80) * 1000, d = r.int(5, 30) * 100; return { type: 'single', prompt: `Una piscina tiene <b>${ini} litros</b> de agua y una bomba extrae <b>${d} litros por hora</b>. ¿Qué fórmula da la cantidad de agua (y) que queda después de x horas?`, options: [`y = ${ini} − ${d}x`, `y = ${d} − ${ini}x`, `y = ${ini} + ${d}x`, `y = ${ini}x − ${d}`], answer: 0, explanation: `Valor inicial ${ini} y disminuye ${d} por cada hora: y = ${ini} − ${d}x.` }; }
    const fijo = r.int(5, 20) * 100, porV = r.int(50, 400); return { type: 'single', prompt: `El sueldo diario de un repartidor es de <b>$${fijo}</b> fijos más <b>$${porV}</b> por cada pedido entregado. ¿Qué fórmula calcula el sueldo (y) según la cantidad de pedidos (x)?`, options: [`y = ${porV}x + ${fijo}`, `y = ${fijo}x + ${porV}`, `y = ${fijo + porV}x`, `y = ${porV}x − ${fijo}`], answer: 0, explanation: `Lo que se multiplica por x es lo que cambia con cada pedido ($${porV}, la pendiente). El monto fijo ($${fijo}) es la ordenada al origen.` };
  }
  function gProps(r) {
    const m = r.nz(-12, 12), b = r.nz(-50, 50);
    const xs = r.nz(-8, 8); const yOk = m * xs + b; const xs2 = r.nz(-8, 8); const yBad = m * xs2 + b + r.pick([1, -2, 3, 5]);
    const opts = [
      ['Es una función lineal.', true],
      [`Su pendiente vale ${f(b)} y su ordenada al origen vale ${f(m)}.`, false],
      [m > 0 ? 'Es una función creciente.' : 'Es una función decreciente.', true],
      [m > 0 ? 'Es una función decreciente.' : 'Es una función creciente.', false],
      ['Su gráfica es una línea recta no vertical ni horizontal.', true],
      [`El punto (${f(xs)} ; ${f(yOk)}) forma parte de la gráfica de f.`, true],
      [`El punto (${f(xs2)} ; ${f(yBad)}) forma parte de la gráfica de f.`, false]
    ];
    const chosen = r.shuffle(opts).slice(0, 6);
    return { type: 'multi', paper: true, prompt: `Marcá todas las opciones correctas sobre la función <b>f(x) = ${H.lin(m, 'x', true)} ${b < 0 ? '−' : '+'} ${Math.abs(b)}</b>.`, options: chosen.map((o) => o[0]), answer: chosen.map((o, i) => (o[1] ? i : -1)).filter((i) => i >= 0),
      explanation: `En f(x) = mx + b, <b>m</b> es la pendiente (${f(m)}) y <b>b</b> la ordenada al origen (${f(b)}).<br>Como m ${m > 0 ? '> 0, es creciente' : '< 0, es decreciente'}.<br>Para saber si un punto pertenece, reemplazamos x: f(${f(xs)}) = ${f(yOk)} ✔; f(${f(xs2)}) = ${f(yBad - (yBad - (m * xs2 + b)))} ≠ ${f(yBad)} ✘.` };
  }
  function gDomImg(r) {
    const a = r.int(100, 400), b = r.int(1000, 6000), hmin = r.int(5, 30), hmax = hmin + r.int(20, 80);
    const c1 = a * hmin + b, c2 = a * hmax + b;
    return { type: 'single', paper: true, prompt: `Una heladería calcula su costo diario con <b>C(h) = ${a}h + ${b}</b>, donde h son los kilos fabricados en el día. Si fabrica como mínimo <b>${hmin} kg</b> y como máximo <b>${hmax} kg</b>, ¿cuál es el dominio y el conjunto imagen?`,
      options: [`Dominio = [${hmin} ; ${hmax}]  Imagen = [${c1} ; ${c2}]`, `Dominio = [${hmin} ; ${hmax}]  Imagen = [${a} ; ${b}]`, `Dominio = [0 ; ${hmax}]  Imagen = [${b} ; ${c2}]`, `Dominio = [−${hmin} ; −${hmax}]  Imagen = [${c1} ; ${c2}]`, 'Ninguna opción es correcta'], answer: 0, keepLast: true,
      explanation: `El <b>dominio</b> son los valores posibles de entrada (kilos): [${hmin} ; ${hmax}].<br>La <b>imagen</b> son los valores de salida: C(${hmin}) = ${a}·${hmin} + ${b} = ${c1} y C(${hmax}) = ${a}·${hmax} + ${b} = ${c2}. Imagen = [${c1} ; ${c2}].` };
  }
  function gTanque(r) {
    if (r.bool()) {
      const ini = r.int(2000, 8000), q = r.int(5, 25), t = r.int(20, 120); const fin = ini + q * t;
      return { type: 'numeric', paper: true, unit: 'minutos', prompt: `Un tanque tiene <b>${ini} litros</b> de agua. Una bomba introduce <b>${q} litros por minuto</b>. Después de un rato, el tanque tiene <b>${fin} litros</b>. ¿Cuántos minutos pasaron?`, answer: t,
        explanation: `La función es y = ${ini} + ${q}x. Planteamos ${ini} + ${q}x = ${fin} → ${q}x = ${fin - ini} → x = ${fin - ini} : ${q} = <b>${t}</b> minutos.` };
    }
    const q = r.int(5, 30) * 50, horas = r.int(20, 90); const ini = q * horas;
    return { type: 'numeric', paper: true, unit: 'horas', prompt: `María quiere vaciar su piscina, que tiene <b>${ini} litros</b>. La bomba extrae <b>${q} litros por hora</b>. ¿Cuántas horas tardará en vaciarla por completo?`, answer: horas,
      explanation: `y = ${ini} − ${q}x. Se vacía cuando y = 0: ${ini} − ${q}x = 0 → x = ${ini} : ${q} = <b>${horas}</b> horas.` };
  }
  function gPendiente(r) {
    const m = r.nz(-6, 6), b = r.int(-10, 10), x1 = r.int(-5, 3), x2 = x1 + r.int(1, 5); const y1 = m * x1 + b, y2 = m * x2 + b;
    const o = U.numOptions(r, m, [-m, U.round((x2 - x1) / (y2 - y1), 2), b, y2 - y1], 4);
    return { type: 'single', paper: true, prompt: `Una recta pasa por los puntos A(${x1} ; ${y1}) y B(${x2} ; ${y2}). ¿Cuál es su <b>pendiente</b>?`, options: o.options, answer: 0,
      explanation: `Pendiente m = (y₂ − y₁) : (x₂ − x₁) = (${y2} − ${par(y1)}) : (${x2} − ${par(x1)}) = ${y2 - y1} : ${x2 - x1} = <b>${f(m)}</b>.` };
  }
  function gMaquina(r) {
    const a = r.int(2, 6), b = r.nz(-9, 12); const ins = r.sample([1, 2, 3, 4, 5, 6, 7, 8, 10], 3).sort((p, q) => p - q);
    const outs = ins.map((x) => a * x + b);
    return { type: 'single', paper: true, context: 'Una máquina recibe un número, le hace dos operaciones y muestra el resultado:' + H.table(['Entrada', 'Salida'], ins.map((x, i) => [x, outs[i]])),
      prompt: '¿Qué operaciones realiza la máquina?', options: [`Multiplica por ${a} y luego ${b < 0 ? 'resta' : 'suma'} ${Math.abs(b)}`, `${b < 0 ? 'Resta' : 'Suma'} ${Math.abs(b)} y luego multiplica por ${a}`, `Multiplica por ${a + 1} y luego ${b < 0 ? 'resta' : 'suma'} ${Math.abs(b - ins[0])}`, `Multiplica por ${outs[0]}`], answer: 0,
      explanation: `Probamos con la primera entrada: ${ins[0]} · ${a} = ${ins[0] * a}; ${ins[0] * a} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${outs[0]} ✔. Verificamos con las otras: ${ins[1]}·${a} ${b < 0 ? '−' : '+'} ${Math.abs(b)} = ${outs[1]} ✔. La fórmula es f(x) = ${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}.` };
  }
  const funStatic = [
    { id: 'fu1', type: 'single', prompt: 'En una piscina que se vacía con una bomba, la <b>variable independiente</b> es:', options: ['El tiempo transcurrido', 'La cantidad de agua que queda', 'El color del agua', 'La bomba'], answer: 0, explanation: 'La independiente es la que "elegimos" o avanza sola (el tiempo); la dependiente cambia según ella (el agua que queda).' },
    { id: 'fu2', type: 'single', prompt: 'Una relación entre dos variables es una <b>función</b> cuando:', options: ['A cada valor de x le corresponde un único valor de y.', 'A cada valor de y le corresponden muchos valores de x.', 'Los valores son siempre positivos.', 'Su gráfico es una curva.'], answer: 0, explanation: 'Esa es la definición: cada entrada tiene <b>una sola</b> salida.' },
    { id: 'fu3', type: 'tf', prompt: 'En f(x) = −4x + 2, la ordenada al origen es 2 (la recta corta al eje y en el punto (0 ; 2)).', answer: true, explanation: 'f(0) = −4·0 + 2 = 2.' },
    { id: 'fu4', type: 'tf', prompt: 'Si la pendiente de una función lineal es negativa, la función es creciente.', answer: false, explanation: 'Pendiente negativa → decreciente (cuando x aumenta, y disminuye).' },
    { id: 'fu5', type: 'single', paper: true, prompt: 'Una persona pide prestados $630 000 y devuelve $45 000 por mes. ¿En cuántos meses termina de pagar?', options: ['14', '12', '15', '10'], answer: 0, explanation: 'Deuda: y = 630 000 − 45 000x. Se cancela cuando y = 0: x = 630 000 : 45 000 = 14.' }
  ];

  /* ===================== LECCIONES ===================== */
  const T = [];
  T.push({
    id: 'ipm_logica', name: 'Lógica: proposiciones y conectivos',
    lesson: [
      { title: '¿Qué es una proposición?', html: `<p>Una <b>proposición</b> es un enunciado del que se puede decir, sin dudas, si es <b>verdadero (V)</b> o <b>falso (F)</b>. Ese "V o F" se llama <b>valor de verdad</b>.</p>` +
        H.ex('¿Son proposiciones?', '<ul><li>"El Sol es una estrella." → Sí, es <b>V</b>.</li><li>"7 es un número par." → Sí, es <b>F</b>.</li><li>"¡Qué frío hace!" → <b>No</b>: es una exclamación.</li><li>"¿Venís mañana?" → <b>No</b>: es una pregunta.</li><li>"El verano es la estación más linda." → <b>No</b>: es una opinión.</li></ul>') +
        H.rec('Preguntas, exclamaciones, órdenes y opiniones <b>no</b> son proposiciones porque no se puede decir si son verdaderas o falsas.') },
      { title: 'La negación (∼)', html: `<p>Negar una proposición es decir lo contrario. Se escribe <b>∼p</b> y se lee "no p". La negación <b>invierte</b> el valor de verdad.</p>` +
        H.table(['p', '∼p'], [['V', 'F'], ['F', 'V']]) +
        H.ex(null, 'q: "El resultado de √441 es 220,5" → es <b>F</b> (√441 = 21).<br>∼q: "El resultado de √441 <b>NO</b> es 220,5" → es <b>V</b>.') },
      { title: 'Conjunción (∧, "y") y disyunción (∨, "o")', html: `<p>Con conectivos unimos proposiciones simples y formamos una <b>proposición compuesta</b>.</p>` +
        H.table(['p', 'q', 'p ∧ q (y)', 'p ∨ q (o)'], [['V', 'V', 'V', 'V'], ['V', 'F', 'F', 'V'], ['F', 'V', 'F', 'V'], ['F', 'F', 'F', 'F']]) +
        H.rec('<b>∧ (y):</b> es V solo si <b>las dos</b> son V.<br><b>∨ (o):</b> es F solo si <b>las dos</b> son F; en los demás casos es V.') +
        H.ex('Paso a paso', 'p: "−19 + (−6) da −25" → V. q: "13 es mayor que −13" → V.<br>p ∧ q → V ∧ V = <b>V</b>.<br><br>p: "25 es impar" → V. q: "60 es múltiplo de 5" → V.<br>p ∨ q → <b>V</b>.') +
        H.tip('Primero averiguá el valor de verdad de cada proposición simple (hacé la cuenta en papel). Recién después aplicá la tabla del conectivo.') },
      { title: 'Condiciones de la vida real', html: `<p>Muchas reglas cotidianas son proposiciones compuestas.</p>` +
        H.ex('Boliche ("y")', 'Para entrar hay que tener 18 años o más <b>y</b> ir disfrazado/a. Una persona de 25 años sin disfraz <b>no</b> entra: falla una condición.') +
        H.ex('Sorteo ("o")', 'Gana quien tenga una vocal <b>o</b> un número par entre 8 y 16. El papel "A · 3" gana (tiene vocal) aunque el número no cumpla.') },
      { title: 'Cuantificadores: "todos" y "existe"', html: `<ul><li><b>Universal</b> ("todos", "ningún"): "Todos los números primos son impares".</li><li><b>Existencial</b> ("existe", "algún", "al menos uno"): "Existe un número impar que es compuesto".</li></ul>` +
        H.table(['Para probar que…', 'alcanza con…'], [['una existencial es verdadera', 'un <b>ejemplo</b>'], ['una universal es falsa', 'un <b>contraejemplo</b>'], ['una universal es verdadera', 'un razonamiento que valga para todos los casos']]) +
        H.ex(null, '"Todos los primos son impares" es <b>falsa</b>: el 2 es primo y es par (contraejemplo).<br>"Existe un impar compuesto" es <b>verdadera</b>: el 9 = 3 · 3 (ejemplo).') }
    ],
    activity: `<p>Vas a analizar proposiciones y decidir si son verdaderas o falsas.</p>${H.steps(['Leé cada proposición simple y hacé la cuenta en papel para saber si es V o F.', 'Identificá el conectivo: ∧ (y), ∨ (o) o ∼ (no).', 'Aplicá la regla del conectivo y elegí la respuesta.'])}<p>Después de cada respuesta vas a ver la corrección y la explicación.</p>`,
    pool: [{ gen: gConectivos, id: 'g_conect', w: 4 }, { gen: gTablaVerdad, id: 'g_tabla', w: 2 }, { gen: gBoliche, id: 'g_boliche', w: 2 }, { gen: gSorteo, id: 'g_sorteo', w: 2 }].concat(logicaStatic)
  });
  T.push({
    id: 'ipm_numeros', name: 'Conjuntos numéricos y operaciones combinadas',
    lesson: [
      { title: 'Los conjuntos numéricos', html: `<ul><li><b>Naturales (ℕ):</b> 1, 2, 3, 4… (los que usamos para contar).</li><li><b>Enteros (ℤ):</b> los naturales, el 0 y los negativos: …, −2, −1, 0, 1, 2…</li><li><b>Racionales (ℚ):</b> todos los que se pueden escribir como fracción: 3/4 = 0,75; −5; 2,333…</li><li><b>Irracionales (𝕀):</b> infinitas cifras decimales <b>no periódicas</b>: π, √2, √3…</li><li><b>Reales (ℝ):</b> los racionales y los irracionales juntos.</li></ul>` +
        H.rec('ℕ ⊂ ℤ ⊂ ℚ ⊂ ℝ y 𝕀 ⊂ ℝ. Un número natural también es entero, racional y real. Un número no puede ser racional e irracional a la vez.') +
        H.ex('Clasificar resultados', '(−21)³ = −9261 → entero, racional, real.<br>√49 = 7 → natural, entero, racional, real.<br>√5 = 2,2360679… → irracional, real.<br>√(−16) → no existe en los reales: <b>no pertenece</b> a ningún conjunto numérico.') },
      { title: 'Regla de los signos y potencias', html: H.table(['Operación', 'Resultado'], [['(+) · (+)', '+'], ['(−) · (−)', '+'], ['(+) · (−)', '−'], ['(−) · (+)', '−']]) + '<p>La misma regla vale para la división.</p>' +
        H.rec('Base negativa con exponente <b>par</b> → resultado positivo: (−3)² = 9.<br>Base negativa con exponente <b>impar</b> → resultado negativo: (−3)³ = −27.<br>Ojo: −3² = −9 (el signo no está dentro del paréntesis).') },
      { title: 'Operaciones combinadas', html: H.steps(['<b>Separá en términos</b>: los signos + y − que no están dentro de paréntesis separan términos.', 'Resolvé dentro de cada término: primero <b>potencias y raíces</b>, después <b>multiplicaciones y divisiones</b>.', 'Al final, <b>sumá y restá</b> los resultados de izquierda a derecha.']) +
        H.ex('La máquina de Carla', 'Expresión: k · l + 442 : m − √361 + n³, con k = −9, l = −19, m = 13, n = 6.<br>• k · l = (−9) · (−19) = 171<br>• 442 : 13 = 34<br>• √361 = 19<br>• 6³ = 216<br>Resultado: 171 + 34 − 19 + 216 = <b>402</b>.') +
        H.tip('Escribí cada término en un renglón aparte en tu hoja. Así es mucho más difícil equivocarse con los signos.') }
    ],
    activity: `<p>Vas a resolver cuentas en papel y elegir o escribir el resultado.</p>${H.steps(['Tené a mano lápiz, papel y calculadora.', 'Separá en términos y resolvé cada uno.', 'Si la respuesta es un número, escribilo sin puntos de miles (ej.: 402 o -27).'])}`,
    pool: [{ gen: gConjuntos, id: 'g_conjuntos', w: 3 }, { gen: gCombinada, id: 'g_combinada', w: 4 }, { gen: gSignos, id: 'g_signos', w: 2 }].concat(numerosStatic)
  });
  T.push({
    id: 'ipm_numeracion', name: 'Sistemas de numeración (decimal y binario)',
    lesson: [
      { title: 'Sistema decimal posicional', html: `<p>Usamos 10 dígitos (0 al 9) y el valor de cada cifra depende de su <b>posición</b>: unidades, decenas, centenas…</p>` +
        H.ex('Descomposición polinómica', '37 002 = 3 · 10⁴ + 7 · 10³ + 0 · 10² + 0 · 10¹ + 2 · 10⁰<br>Como los ceros no suman, se suele escribir: <b>3 · 10⁴ + 7 · 10³ + 2 · 10⁰</b>.') +
        H.rec('10⁰ = 1, 10¹ = 10, 10² = 100, 10³ = 1000… El exponente indica la posición contando desde la derecha y empezando en 0.') },
      { title: 'Sistema binario → decimal', html: `<p>El sistema binario usa solo <b>0 y 1</b> (lo usan las computadoras). Cada posición vale una potencia de 2.</p>` +
        H.table(['Posición', '9', '8', '7', '6', '5', '4', '3', '2', '1', '0'], [['Valor', '512', '256', '128', '64', '32', '16', '8', '4', '2', '1']]) +
        H.ex('Pasar 1011000101₂ a decimal', 'Sumamos el valor de las posiciones donde hay 1:<br>512 + 128 + 64 + 4 + 1 = <b>709</b>.') },
      { title: 'Decimal → binario', html: H.steps(['Dividí el número por 2 y anotá el resto (0 o 1).', 'Volvé a dividir el cociente por 2, y así hasta llegar a 0.', 'Leé los restos <b>de abajo hacia arriba</b>.']) +
        H.ex('Pasar 13 a binario', '13 : 2 = 6 resto 1<br>6 : 2 = 3 resto 0<br>3 : 2 = 1 resto 1<br>1 : 2 = 0 resto 1<br>Leyendo de abajo hacia arriba: <b>1101₂</b>. Verificación: 8 + 4 + 1 = 13 ✔') +
        H.tip('Si el número es par, en binario termina en 0; si es impar, termina en 1. Sirve para descartar opciones rápido.') }
    ],
    activity: `<p>Vas a pasar números entre el sistema decimal y el binario, y a trabajar con descomposiciones polinómicas.</p>${H.steps(['Armá en tu hoja la tabla de potencias de 2 (1, 2, 4, 8, 16…).', 'Hacé las divisiones o sumas en papel.', 'Elegí la opción o escribí solo el número.'])}`,
    pool: [{ gen: gBin2Dec, id: 'g_bin2dec', w: 3 }, { gen: gDec2Bin, id: 'g_dec2bin', w: 3 }, { gen: gPolinomica, id: 'g_polin', w: 3 }].concat(numeracionStatic)
  });
  T.push({
    id: 'ipm_estadistica', name: 'Estadística',
    lesson: [
      { title: 'Conceptos básicos', html: `<ul><li><b>Población:</b> el conjunto total que se quiere estudiar.</li><li><b>Muestra:</b> la parte de la población que efectivamente se estudia.</li><li><b>Variable:</b> la característica que se observa. Puede ser <b>cualitativa</b> (color, nombre) o <b>cuantitativa</b> (números): <b>discreta</b> si se cuenta (hermanos) o <b>continua</b> si se mide (altura).</li></ul>` },
      { title: 'Frecuencias', html: `<ul><li><b>Frecuencia absoluta:</b> cuántas veces aparece un valor.</li><li><b>Frecuencia relativa:</b> frecuencia absoluta : total de datos.</li><li><b>Frecuencia porcentual:</b> frecuencia relativa · 100.</li></ul>` +
        H.ex('Calzado de jugadores (30 datos)', 'Si el 35 aparece 8 veces: frecuencia absoluta = 8; relativa = 8 : 30 ≈ 0,27; porcentual ≈ 26,67%.') +
        H.ex('Porcentaje desde una tabla', 'Edades 12, 13, 14, 15, 16 con 19, 12, 21, 10, 7 personas (total 69). ¿Qué % tiene 14 años o menos?<br>19 + 12 + 21 = 52 → 52 : 69 · 100 = <b>75,36%</b>.') },
      { title: 'Medidas de tendencia central', html: `<ul><li><b>Promedio:</b> suma de los datos : cantidad de datos.</li><li><b>Moda:</b> el valor que más se repite.</li><li><b>Mediana:</b> el valor del medio con los datos <b>ordenados</b>. Si hay cantidad par, se promedian los dos del medio.</li></ul>` +
        H.ex(null, 'Datos: 3, 7, 2, 7, 5, 9 → ordenados: 2, 3, 5, 7, 7, 9.<br>Promedio = 33 : 6 = 5,5 · Moda = 7 · Mediana = (5 + 7) : 2 = 6.') +
        H.ex('Promedio con tabla de frecuencias', 'Celulares: 1 (64 familias), 2 (320), 3 (240)… Se multiplica cada valor por su frecuencia, se suma y se divide por el total de familias.') },
      { title: 'Gráficos', html: `<p>El <b>gráfico de barras</b> compara cantidades: la altura de cada barra debe coincidir con el dato. El <b>gráfico circular</b> muestra cómo se reparte un total: los sectores suman 100%.</p>` +
        H.ex('Del porcentaje a la cantidad', 'Votaron 22 826 personas y el Partido C tiene el 10%: 22 826 · 10 : 100 = 2282,6 → redondeando al entero menor, <b>2282</b> votos.') + H.pie(['A', 'B', 'C', 'Nulos', 'Blanco'], [37, 30, 10, 5, 18]) }
    ],
    activity: `<p>Vas a leer tablas, listas de datos y gráficos para calcular frecuencias, porcentajes y medidas de tendencia central.</p>${H.steps(['Leé con atención qué te piden (¿absoluta?, ¿porcentaje?, ¿promedio?).', 'Hacé los cálculos en papel o con calculadora.', 'Respetá el redondeo que pide el enunciado.'])}`,
    pool: [{ gen: gFrecAbs, id: 'g_frec', w: 3 }, { gen: gPctTabla, id: 'g_pcttabla', w: 3 }, { gen: gPromedio, id: 'g_promedio', w: 2 }, { gen: gModaMediana, id: 'g_modamed', w: 3 }, { gen: gPie, id: 'g_pie', w: 2 }, { gen: gBarCheck, id: 'g_barras', w: 2 }, { gen: gFrecTabla, id: 'g_frectabla', w: 1 }].concat(estadStatic)
  });
  T.push({
    id: 'ipm_matrices', name: 'Matrices y determinantes',
    lesson: [
      { title: '¿Qué es una matriz?', html: `<p>Una <b>matriz</b> es una tabla de números ordenados en <b>filas</b> (horizontales) y <b>columnas</b> (verticales). Su <b>orden</b> se escribe filas × columnas.</p><div class="center">${H.matrix([[3, -1, 4], [0, 5, 2]], 'A')}</div><p>A es de orden <b>2 × 3</b>. El elemento <b>a<sub>ij</sub></b> está en la fila i y la columna j: a<sub>13</sub> = 4, a<sub>21</sub> = 0.</p>` },
      { title: 'Operaciones', html: `<ul><li><b>Suma:</b> solo entre matrices del mismo orden; se suman los elementos de la misma posición.</li><li><b>Producto por un número:</b> se multiplica cada elemento.</li><li><b>Promedio de una fila o columna:</b> se suman sus elementos y se divide por la cantidad.</li></ul>` +
        H.ex('Ingresos de una hamburguesería', 'Si las filas son semanas y las columnas días, el promedio diario de la semana 1 es la suma de la <b>fila 1</b> dividida por 5.') },
      { title: 'Determinante 2 × 2', html: `<p>Se calcula en matrices cuadradas. Para 2 × 2: <b>diagonal principal menos diagonal secundaria</b>.</p><div class="center">${H.det([['a', 'b'], ['c', 'd']])} = a · d − b · c</div>` +
        H.ex(null, `${H.det([[-40, 95], [66, -51]])} = (−40) · (−51) − 95 · 66 = 2040 − 6270 = <b>−4230</b>`) + H.tip('Escribí cada producto con su signo entre paréntesis antes de restar.') }
    ],
    activity: `<p>Vas a identificar elementos de matrices, operar con ellas y calcular determinantes.</p>${H.steps(['Recordá: primero fila, después columna.', 'Calculá en papel con los signos entre paréntesis.', 'Elegí la opción o escribí el número (con signo menos si es negativo).'])}`,
    pool: [{ gen: gDet, id: 'g_det', w: 3 }, { gen: gMatProm, id: 'g_matprom', w: 3 }, { gen: gMatElem, id: 'g_matelem', w: 3 }].concat(matStatic)
  });
  T.push({
    id: 'ipm_ecuaciones', name: 'Ecuaciones y sistemas 2×2',
    lesson: [
      { title: 'Ecuaciones lineales', html: `<p>Una ecuación es una igualdad con una incógnita (x). Resolverla es encontrar el valor de x que la hace verdadera.</p>` +
        H.steps(['Pasá los términos con x a un lado y los números al otro. <b>Lo que cambia de lado cambia de operación</b> (suma ↔ resta).', 'Operá cada lado.', 'Despejá x dividiendo por el número que la multiplica.']) +
        H.ex('3x − 247 + 9x = 361 − 7x + 228', '3x + 9x + 7x = 361 + 228 + 247<br>19x = 836<br>x = 836 : 19 = <b>44</b>') },
      { title: 'Sistemas de ecuaciones 2 × 2', html: `<p>Son dos ecuaciones con dos incógnitas. La solución es el par (x ; y) que cumple ambas.</p>` +
        H.ex('Método de sustitución', `${H.system(['9x + y = 45', '−18x + 3y = 0'])}<br>De la 1.ª: y = 45 − 9x. Reemplazo en la 2.ª: −18x + 3(45 − 9x) = 0 → −18x + 135 − 27x = 0 → −45x = −135 → x = 3.<br>y = 45 − 9 · 3 = 18. <b>S = (3 ; 18)</b>.`) +
        H.ex('Método de determinantes (Cramer)', 'Para ax + by = c y dx + ey = g:<br>Δ = a·e − b·d; Δx = c·e − b·g; Δy = a·g − c·d.<br>x = Δx : Δ, y = Δy : Δ.') },
      { title: 'Problemas con sistemas', html: H.ex('Remeras y jeans', 'Alan compró 4 remeras y 2 jeans por $12 628. María, 6 remeras y 1 jean por $10 534.<br>x = remera, y = jean:<br>' + H.system(['4x + 2y = 12628', '6x + y = 10534']) + '<br>De la 2.ª: y = 10534 − 6x → 4x + 2(10534 − 6x) = 12628 → −8x = −8440 → x = 1055. y = 4204.<br>Cada remera cuesta <b>$1055</b>.') + H.tip('Siempre verificá reemplazando en las dos ecuaciones. Si una no da, revisá los signos.') }
    ],
    activity: `<p>Vas a resolver ecuaciones, sistemas y problemas con planteo.</p>${H.steps(['Si es un problema, primero definí qué representa x y qué representa y.', 'Planteá las ecuaciones en tu hoja.', 'Resolvé y <b>verificá</b> antes de responder.'])}`,
    pool: [{ gen: gEcLineal, id: 'g_eclin', w: 3 }, { gen: gSistema, id: 'g_sistema', w: 3 }, { gen: gSisProblema, id: 'g_sisprob', w: 3 }, { gen: gPlanteo, id: 'g_planteo', w: 2 }].concat(ecStatic)
  });
  T.push({
    id: 'ipm_funciones', name: 'Funciones lineales',
    lesson: [
      { title: 'Funciones: la máquina de entrada y salida', html: `<p>Una <b>función</b> relaciona dos variables de modo que a cada valor de entrada (x) le corresponde <b>un único</b> valor de salida (y).</p><ul><li><b>Variable independiente (x):</b> la de entrada (ej.: el tiempo).</li><li><b>Variable dependiente (y):</b> la que depende de x (ej.: el agua que queda).</li></ul>` +
        H.ex(null, 'f(x) = 28x + 638,4. Si entra x = −1: f(−1) = 28 · (−1) + 638,4 = <b>610,4</b>.') },
      { title: 'La función lineal f(x) = mx + b', html: `<ul><li><b>m</b> = pendiente: cuánto cambia y cuando x aumenta 1. Si m &gt; 0 es <b>creciente</b>; si m &lt; 0, <b>decreciente</b>.</li><li><b>b</b> = ordenada al origen: el valor cuando x = 0 (donde la recta corta al eje y).</li><li>Su gráfica es una <b>recta</b>.</li></ul>` + H.lineGraph(2, 1, -3, 3) +
        H.ex('¿Un punto pertenece?', 'f(x) = 8x + 39. ¿(−4 ; 7) pertenece? f(−4) = −32 + 39 = 7 ✔ Sí.<br>¿(−8 ; −57)? f(−8) = −64 + 39 = −25 ≠ −57 ✘ No.') +
        H.ex('Pendiente con dos puntos', 'm = (y₂ − y₁) : (x₂ − x₁).') },
      { title: 'Problemas de la vida real', html: H.ex('Batería', 'Un celular tiene 83% y se descarga 0,6% por minuto: <b>y = 83 − 0,6x</b> (decreciente).') +
        H.ex('Tanque', 'Hay 6072 L y entran 11 L por minuto: y = 6072 + 11x. ¿Cuándo hay 6831 L? 6072 + 11x = 6831 → x = 759 : 11 = <b>69 minutos</b>.') +
        H.ex('Dominio e imagen', 'C(h) = 173h + 4084 con h entre 19 y 91 kg. Dominio = [19 ; 91]. Imagen = [C(19) ; C(91)] = [7371 ; 19827].') }
    ],
    activity: `<p>Vas a evaluar funciones, reconocer sus propiedades y resolver problemas.</p>${H.steps(['Identificá m (lo que multiplica a x) y b (el número solo).', 'Para evaluar, reemplazá x por el número entre paréntesis.', 'En los problemas, preguntate: ¿cuál es el valor inicial? ¿cuánto cambia por unidad?'])}`,
    pool: [{ gen: gEval, id: 'g_eval', w: 3 }, { gen: gFormula, id: 'g_formula', w: 2 }, { gen: gProps, id: 'g_props', w: 3 }, { gen: gDomImg, id: 'g_domimg', w: 2 }, { gen: gTanque, id: 'g_tanque', w: 3 }, { gen: gPendiente, id: 'g_pend', w: 2 }, { gen: gMaquina, id: 'g_maquina', w: 2 }].concat(funStatic)
  });

  APP.registerSubject({
    id: 'ipemat', short: 'IPEMAT', name: 'Introducción al Pensamiento Matemático', icon: '🔢', color: '#4F7CAC',
    intro: 'Lógica, números, sistemas de numeración, estadística, matrices, ecuaciones y funciones. El examen de ingreso de IPEMAT tiene 25 preguntas y 2 horas. Tené siempre lápiz, papel y calculadora.',
    temas: T,
    parciales: [
      { id: 'ipm_p1', name: 'Parcial 1 — Lógica, números y numeración', temas: ['ipm_logica', 'ipm_numeros', 'ipm_numeracion'], n: 10 },
      { id: 'ipm_p2', name: 'Parcial 2 — Estadística y matrices', temas: ['ipm_estadistica', 'ipm_matrices'], n: 10 },
      { id: 'ipm_p3', name: 'Parcial 3 — Ecuaciones y funciones', temas: ['ipm_ecuaciones', 'ipm_funciones'], n: 10 }
    ],
    final: { n: 25, minutes: 120, mix: { ipm_logica: 4, ipm_numeros: 3, ipm_numeracion: 3, ipm_estadistica: 5, ipm_matrices: 2, ipm_ecuaciones: 3, ipm_funciones: 5 } }
  });
})();

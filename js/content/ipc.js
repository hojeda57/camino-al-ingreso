/* IPC — Introducción al Pensamiento Computacional */
(function () {
  const U = APP.U, H = APP.H;
  const code = (lines) => '<pre class="code">' + lines.join('\n') + '</pre>';

  /* ===================== GENERADORES ===================== */
  function gTraceFor(r) {
    const a = r.int(1, 5), b = a + r.int(3, 8), paso = r.pick([1, 1, 2]);
    const k = r.int(0, 2);
    let acc = k === 2 ? 1 : 0; const vals = [];
    for (let i = a; i <= b; i += paso) { vals.push(i); if (k === 0) acc += i; else if (k === 1) { if (i % 2 === 0) acc += 1; } else acc *= (i <= a + 3 ? 2 : 1); }
    let lines, desc, expl;
    if (k === 0) { lines = ['Algoritmo Suma', '  suma ← 0', `  Para i desde ${a} hasta ${b} con paso ${paso} Hacer`, '    suma ← suma + i', '  FinPara', '  Mostrar suma', 'FinAlgoritmo']; desc = '¿Qué valor muestra el algoritmo al final?'; expl = `El ciclo <b>Para</b> recorre i = ${vals.join(', ')}. En cada vuelta suma i al acumulador:<br>suma = ${vals.join(' + ')} = <b>${acc}</b>.<br><small>"suma" es un <b>acumulador</b>: se inicializa en 0.</small>`; }
    else if (k === 1) { lines = ['Algoritmo ContarPares', '  cant ← 0', `  Para i desde ${a} hasta ${b} con paso ${paso} Hacer`, '    Si i MOD 2 = 0 Entonces', '      cant ← cant + 1', '    FinSi', '  FinPara', '  Mostrar cant', 'FinAlgoritmo']; desc = '¿Qué valor muestra el algoritmo? (MOD da el resto de la división)'; expl = `Recorre i = ${vals.join(', ')}. Cuenta los que tienen resto 0 al dividir por 2 (pares): ${vals.filter((v) => v % 2 === 0).join(', ') || 'ninguno'} → <b>${acc}</b>.<br><small>"cant" es un <b>contador</b>: suma de a 1.</small>`; }
    else { const lim = a + 3; lines = ['Algoritmo Dobles', '  x ← 1', `  Para i desde ${a} hasta ${b} con paso ${paso} Hacer`, `    Si i <= ${lim} Entonces`, '      x ← x * 2', '    FinSi', '  FinPara', '  Mostrar x', 'FinAlgoritmo']; desc = '¿Qué valor muestra el algoritmo?'; const veces = vals.filter((v) => v <= lim).length; expl = `Recorre i = ${vals.join(', ')}. Solo cuando i ≤ ${lim} duplica x. Eso pasa ${veces} veces: 2<sup>${veces}</sup> = <b>${acc}</b>.`; }
    return { type: 'numeric', paper: true, prompt: 'Seguí paso a paso el siguiente algoritmo (podés hacer una tabla en papel con los valores de cada variable).' + code(lines) + desc, answer: acc, explanation: expl };
  }
  function gTraceWhile(r) {
    if (r.bool()) {
      const n = r.int(20, 500); let x = n, c = 0; const seq = [x]; while (x > 1) { x = Math.floor(x / 2); c++; seq.push(x); }
      return { type: 'numeric', paper: true, prompt: 'Seguí el algoritmo (DIV es la división entera, sin decimales):' + code(['Algoritmo Mitades', `  x ← ${n}`, '  pasos ← 0', '  Mientras x > 1 Hacer', '    x ← x DIV 2', '    pasos ← pasos + 1', '  FinMientras', '  Mostrar pasos', 'FinAlgoritmo']) + '¿Qué valor muestra?', answer: c,
        explanation: `x va tomando: ${seq.join(' → ')}. El ciclo <b>Mientras</b> se repite mientras la condición sea verdadera; cuando x = 1 la condición x > 1 es falsa y sale. Se repitió <b>${c}</b> veces.` };
    }
    const ini = r.int(1, 9), lim = r.int(50, 400), f = r.pick([2, 3]); let x = ini, c = 0; const seq = [x]; while (x < lim) { x *= f; c++; seq.push(x); }
    return { type: 'numeric', paper: true, prompt: 'Seguí el algoritmo:' + code(['Algoritmo Crecer', `  x ← ${ini}`, '  vueltas ← 0', `  Mientras x < ${lim} Hacer`, `    x ← x * ${f}`, '    vueltas ← vueltas + 1', '  FinMientras', '  Mostrar x', 'FinAlgoritmo']) + '¿Qué valor de <b>x</b> muestra al final?', answer: x,
      explanation: `x va tomando: ${seq.join(' → ')}. Cuando x = ${x} ya no es menor que ${lim}, la condición es falsa y sale del ciclo. Muestra <b>${x}</b>.` };
  }
  function gSwap(r) {
    const a = r.int(1, 30); let b = r.int(1, 30); if (b === a) b++;
    const correct = r.bool();
    const lines = correct ? ['aux ← a', 'a ← b', 'b ← aux'] : ['a ← b', 'b ← a'];
    const fa = correct ? b : b, fb = correct ? a : b;
    return { type: 'single', paper: true, prompt: `Inicialmente <b>a = ${a}</b> y <b>b = ${b}</b>. Se ejecutan estas instrucciones en orden:` + code(lines) + '¿Cuánto valen a y b al final?',
      options: [`a = ${fa}, b = ${fb}`, `a = ${a}, b = ${b}`, correct ? `a = ${b}, b = ${b}` : `a = ${b}, b = ${a}`, `a = ${a}, b = ${a}`], answer: 0,
      explanation: correct ? 'Usando una variable <b>auxiliar</b> se guarda el valor de a antes de pisarlo, y así se intercambian correctamente (como el vaso vacío que pide Camila para intercambiar las bebidas).' : `Sin variable auxiliar, al hacer a ← b se <b>pierde</b> el valor original de a. Después b ← a copia el nuevo valor (${b}). Por eso ambas terminan valiendo ${b}. Para intercambiar hace falta una variable auxiliar.` };
  }
  function gCondicion(r) {
    if (r.bool()) {
      const op = r.pick(['S', 'N', 'Y', 's', 'P', 'X']);
      const sigue = op !== 'S' && op !== 'N';
      return { type: 'tf', prompt: 'Un algoritmo valida una opción con este ciclo:' + code(['Mientras opcion <> "S" Y opcion <> "N" Hacer', '  Obtener opcion', 'FinMientras']) + `Si la persona ingresó <b>"${op}"</b>, ¿el ciclo vuelve a pedir la opción?`, answer: sigue,
        explanation: `La condición es una conjunción: "${op}" ≠ "S" es ${op !== 'S' ? 'V' : 'F'} y "${op}" ≠ "N" es ${op !== 'N' ? 'V' : 'F'}. V ∧ V = V; si alguna es F, todo es F.<br>${sigue ? 'La condición es verdadera, así que <b>sí</b> vuelve a pedirla.' : 'La condición es falsa, así que <b>no</b>: sale del ciclo.'}` + (op === 's' ? '<br><small>Ojo: "s" minúscula no es igual a "S".</small>' : '') };
    }
    const altura = r.int(110, 190), edad = r.int(5, 20), minA = r.pick([130, 140, 150]), minE = r.pick([10, 12, 14]);
    const conj = r.bool(); const ok = conj ? altura >= minA && edad >= minE : altura >= minA || edad >= minE;
    return { type: 'tf', prompt: `En una montaña rusa, el algoritmo deja subir si se cumple:` + code([`altura >= ${minA} ${conj ? 'Y' : 'O'} edad >= ${minE}`]) + `Una persona mide <b>${altura} cm</b> y tiene <b>${edad} años</b>. ¿Puede subir?`, answer: ok,
      explanation: `altura ≥ ${minA}: ${altura >= minA ? 'V' : 'F'}. edad ≥ ${minE}: ${edad >= minE ? 'V' : 'F'}. Con <b>${conj ? 'Y' : 'O'}</b>: ${conj ? 'tienen que ser las dos V' : 'alcanza con una V'} → <b>${ok ? 'Sí' : 'No'}</b>.` };
  }
  function gSiAnidado(r) {
    const nota = r.int(1, 10);
    const out = nota >= 7 ? 'Promociona' : nota >= 4 ? 'Va a final' : 'Recursa';
    return { type: 'single', paper: true, prompt: `Seguí el algoritmo con <b>nota = ${nota}</b>:` + code(['Si nota >= 7 Entonces', '  Mostrar "Promociona"', 'SiNo', '  Si nota >= 4 Entonces', '    Mostrar "Va a final"', '  SiNo', '    Mostrar "Recursa"', '  FinSi', 'FinSi']) + '¿Qué muestra?',
      options: ['Promociona', 'Va a final', 'Recursa', 'No muestra nada'], answer: ['Promociona', 'Va a final', 'Recursa'].indexOf(out), noShuffle: true,
      explanation: `¿${nota} ≥ 7? ${nota >= 7 ? 'Sí → muestra "Promociona" y no evalúa el resto.' : 'No → pasa al SiNo.'}` + (nota < 7 ? ` ¿${nota} ≥ 4? ${nota >= 4 ? 'Sí → "Va a final".' : 'No → "Recursa".'}` : '') + '<br><small>Es un <b>Si anidado</b>: un condicional dentro de otro.</small>' };
  }
  function gBinSearch(r) {
    const N = r.pick([100, 1000, 500, 64, 250, 2000]); const k = Math.ceil(Math.log2(N + 1));
    const o = U.numOptions(r, k, [N / 2, N, k + 3, Math.round(Math.sqrt(N))], 4);
    return { type: 'single', paper: true, prompt: `En el juego "Adiviná el número" la computadora elige un número entre 1 y ${N}, y después de cada intento responde "MAYOR" o "MENOR". Usando la estrategia de <b>búsqueda binaria</b> (siempre probar el número del medio), ¿cuántos intentos como máximo hacen falta para adivinarlo seguro?`, options: o.options, answer: 0,
      explanation: `Cada intento descarta la <b>mitad</b> de los números posibles. Hay que ver cuántas veces se puede dividir por 2: 2<sup>${k - 1}</sup> = ${Math.pow(2, k - 1)} &lt; ${N} ≤ 2<sup>${k}</sup> − 1 = ${Math.pow(2, k) - 1}. Entonces alcanzan <b>${k}</b> intentos. Con búsqueda lineal (probar uno por uno) podrían hacer falta hasta ${N}.` };
  }
  function gTipoDato(r) {
    const items = [['25', 0], ['-7', 0], ['1500', 0], ['3,14', 1], ['-0,5', 1], ['1,75 (altura en metros)', 1], ['"Hola"', 2], ['"Ana López"', 2], ['"S"', 2], ['Verdadero', 3], ['Falso', 3], ['"25"', 2]];
    const [v, t] = r.pick(items);
    const nombres = ['Entero', 'Real', 'Cadena (texto)', 'Lógico'];
    return { type: 'single', prompt: `¿Qué tipo de dato es el valor <b><code>${v}</code></b>?`, options: nombres, answer: t, noShuffle: true,
      explanation: '<b>Entero:</b> números sin decimales. <b>Real:</b> números con decimales. <b>Cadena:</b> texto (entre comillas, aunque contenga dígitos: "25" es texto). <b>Lógico:</b> Verdadero o Falso.' };
  }
  function gMaxMin(r) {
    const n = r.int(5, 8); const list = []; for (let i = 0; i < n; i++) list.push(r.nz(-30, 99));
    const isMax = r.bool(); const res = isMax ? Math.max(...list) : Math.min(...list);
    return { type: 'numeric', paper: true, prompt: `Un algoritmo lee números hasta que se ingresa un <b>0</b>, y muestra el ${isMax ? '<b>máximo</b>' : '<b>mínimo</b>'}. Inicializa el ${isMax ? 'máximo' : 'mínimo'} con el primer valor leído. Se ingresan:<div class="datagrid">${list.concat([0]).map((x) => '<span>' + U.fmt(x) + '</span>').join('')}</div>¿Qué valor muestra?`, answer: res,
      explanation: `El 0 solo indica el fin de la lista (no se procesa). Comparando cada valor con el ${isMax ? 'máximo' : 'mínimo'} guardado, el resultado es <b>${U.fmt(res)}</b>.<br><small>Las variables que se usan como comparadores de máximos/mínimos, contadores y acumuladores siempre se deben <b>inicializar</b>.</small>` };
  }
  function gContAcum(r) {
    const n = 7; const t = []; for (let i = 0; i < n; i++) t.push(r.int(15, 35)); const lim = r.pick([25, 28, 30]);
    const k = r.int(0, 1);
    if (k === 0) { const c = t.filter((x) => x > lim).length; return { type: 'numeric', paper: true, prompt: `Un algoritmo registra la temperatura máxima de ${n} días y cuenta cuántos superaron los <b>${lim}°</b> (constante TEMP_SUPERO = ${lim}). Las temperaturas fueron: <div class="datagrid">${t.map((x) => '<span>' + x + '</span>').join('')}</div>¿Qué valor tiene el contador al final?`, answer: c, explanation: `Contamos las mayores a ${lim} (estrictamente): ${t.filter((x) => x > lim).join(', ') || 'ninguna'} → <b>${c}</b>. El contador se inicializa en 0 y suma 1 cada vez que se cumple la condición.` }; }
    const s = U.sum(t); return { type: 'numeric', paper: true, prompt: `Un algoritmo acumula las temperaturas de ${n} días en la variable <b>suma</b> (inicializada en 0). Las temperaturas fueron: <div class="datagrid">${t.map((x) => '<span>' + x + '</span>').join('')}</div>¿Cuánto vale <b>suma</b> al final?`, answer: s, explanation: `Un <b>acumulador</b> va sumando cada valor: ${t.join(' + ')} = <b>${s}</b>. El promedio sería ${s} : ${n} = ${U.fmt(U.round(s / n, 2))}.` };
  }

  /* ===================== PREGUNTAS FIJAS ===================== */
  const alg = [
    { id: 'ia1', type: 'single', prompt: 'Un <b>algoritmo</b> es:', options: ['Una serie de pasos ordenados, detallados y no ambiguos que resuelven un problema.', 'Un programa de computadora que tiene errores.', 'Un tipo de dato numérico.', 'Un dibujo de una computadora.'], answer: 0, explanation: 'Además, debe funcionar de manera genérica, para cualquier dato de entrada válido.' },
    { id: 'ia2', type: 'order', prompt: 'Don Luis quiere preparar una pizza de muzzarella con aceitunas, y las agrega <b>frías</b> al final. Ordená los pasos:', items: ['Preparar los ingredientes', 'Amasar y estirar la masa', 'Incorporar la salsa', 'Incorporar el queso', 'Cocinar la pizza', 'Cortar en porciones', 'Incorporar las aceitunas', 'Servir'], explanation: 'Las aceitunas van después de cortar porque las quiere frías. Ordenar pasos en secuencia es armar un algoritmo.' },
    { id: 'ia3', type: 'order', prompt: 'Facundo tiene un vaso con gaseosa y Camila uno con jugo. Quieren intercambiar las bebidas sin derramar. Ordená los pasos:', items: ['Pedir un vaso vacío (auxiliar)', 'Pasar el jugo del vaso de Camila al vaso auxiliar', 'Pasar la gaseosa del vaso de Facundo al vaso de Camila', 'Pasar el jugo del vaso auxiliar al vaso de Facundo'], explanation: 'Es el mismo razonamiento que el <b>intercambio de variables</b>: se necesita un auxiliar. El vaso vacío no era dato del problema, pero es clave para resolverlo.' },
    { id: 'ia4', type: 'match', prompt: 'Uní cada habilidad del pensamiento computacional con su descripción.', pairs: [['Pensamiento algorítmico', 'Resolver con una secuencia clara de pasos'], ['Descomposición', 'Dividir un problema en partes más pequeñas'], ['Abstracción', 'Concentrarse en lo relevante e ignorar detalles accesorios'], ['Generalización', 'Reconocer patrones y reutilizar soluciones previas'], ['Evaluación', 'Revisar si la solución es correcta y eficiente']], explanation: 'Todas funcionan juntas e interrelacionadas.' },
    { id: 'ia5', type: 'order', prompt: 'Ordená las etapas para resolver un problema:', items: ['Analizar el enunciado: leer, comprender, identificar datos y lo que se pide', 'Diseñar una solución: armar la secuencia de pasos (algoritmo)', 'Ejecutar y probar la solución', 'Evaluar si es correcta y si se puede mejorar'], explanation: 'Primero se entiende el problema, después se planifica, se prueba y se evalúa.' },
    { id: 'ia6', type: 'single', prompt: 'La <b>abstracción</b> es la capacidad de:', options: ['Concentrar la atención en lo relevante para resolver un problema, ignorando detalles accesorios.', 'Dibujar diagramas de flujo.', 'Repetir pasos muchas veces.', 'Escribir código sin errores.'], answer: 0, explanation: 'Es "hacernos una idea" del problema y simplificarlo.' },
    { id: 'ia7', type: 'single', prompt: 'La habilidad que permite usar la experiencia para reconocer en un desafío algo que ya resolvimos antes se llama:', options: ['Generalización y reconocimiento de patrones', 'Descomposición', 'Representación', 'Inicialización'], answer: 0, explanation: 'Se relaciona con la descomposición: al dividir en partes, reconocemos cuáles ya sabemos resolver.' },
    { id: 'ia8', type: 'tf', prompt: 'Un algoritmo debe funcionar con cualquier valor de entrada válido, no solo con un ejemplo particular.', answer: true, explanation: 'Por eso se dice que es genérico.' },
    { id: 'ia9', type: 'multi', prompt: '¿Cuáles de estas situaciones cotidianas siguen un algoritmo?', options: ['Sacar dinero de un cajero automático', 'Seguir una receta de cocina', 'Resolver una cuenta paso a paso', 'Soñar mientras dormimos'], answer: [0, 1, 2], explanation: 'Todas, menos soñar, siguen un conjunto ordenado de pasos.' },
    { id: 'ia10', type: 'single', prompt: 'Un algoritmo en el que los pasos se ejecutan uno debajo del otro, sin condiciones ni repeticiones, se llama:', options: ['Secuencial', 'Iterativo', 'Condicional', 'Binario'], answer: 0, explanation: 'Como el de Facundo y Camila.' }
  ];
  const datos = [
    { id: 'id1', type: 'single', prompt: 'Un algoritmo pide dos números enteros positivos (el primero menor que el segundo) e indica cuáles son pares y cuáles impares entre ellos. ¿Cuáles son los <b>datos de entrada</b>?', options: ['Dos valores enteros positivos', 'Un número entre 1 y 100', 'Dos valores enteros cualesquiera, positivos o negativos', 'Los mensajes "par" e "impar"'], answer: 0, explanation: 'Los datos de entrada son lo que el algoritmo recibe para trabajar.' },
    { id: 'id2', type: 'single', prompt: 'En ese mismo algoritmo, ¿qué tipo de dato son los <b>datos de salida</b> ("El número es par" / "El número es impar")?', options: ['Cadena', 'Entero', 'Real', 'Lógico'], answer: 0, explanation: 'Son mensajes de texto.' },
    { id: 'id3', type: 'single', prompt: 'En ese algoritmo, ¿qué conviene hacer si el primer número ingresado es mayor que el segundo?', options: ['Hacer un intercambio de variables', 'No se puede resolver', 'Nada, el algoritmo responde igual'], answer: 0, explanation: 'Con una variable auxiliar se intercambian para que queden de menor a mayor.' },
    { id: 'id4', type: 'match', prompt: 'Uní cada concepto con su definición.', pairs: [['Variable', 'Espacio con nombre cuyo valor puede cambiar'], ['Constante', 'Valor que no cambia durante el algoritmo'], ['Contador', 'Variable que suma de a 1 cada vez que ocurre algo'], ['Acumulador', 'Variable que va sumando distintos valores']], explanation: 'Contadores y acumuladores se inicializan (generalmente en 0).' },
    { id: 'id5', type: 'single', prompt: 'Por convención, las <b>constantes</b> se suelen escribir:', options: ['En MAYÚSCULAS, como CANT_DIAS', 'En minúsculas, como cantdias', 'Entre comillas', 'Con un signo $ adelante'], answer: 0, explanation: 'Así se identifican rápido. Ej.: CANT_DIAS = 30, TEMP_SUPERO = 25.' },
    { id: 'id6', type: 'multi', prompt: '¿Qué variables <b>siempre</b> conviene inicializar?', options: ['Contadores', 'Acumuladores', 'Comparadores de máximos y mínimos', 'La variable donde se guarda el dato que se lee'], answer: [0, 1, 2], explanation: 'La variable que se lee recibe su valor al leerla; las otras necesitan un valor de partida.' },
    { id: 'id7', type: 'single', prompt: 'Para buscar la temperatura máxima, si no se usa el primer valor leído, ¿con qué valor conviene inicializar la variable "máximo"?', options: ['Un valor muy pequeño, por ejemplo −999', 'Un valor muy grande, por ejemplo 999', 'Siempre 0', 'No hace falta inicializarla'], answer: 0, explanation: 'Así cualquier temperatura real será mayor y reemplazará a ese valor inicial.' },
    { id: 'id8', type: 'tf', prompt: 'Una variable acepta solo un tipo de dato: si es entera, no se le puede asignar "cuatro" ni 7,4.', answer: true, explanation: 'Cada variable tiene un tipo: entero, real, cadena o lógico.' },
    { id: 'id9', type: 'single', prompt: 'La instrucción <code>contador ← contador + 1</code> significa:', options: ['Al valor actual de contador se le suma 1 y se guarda en contador', 'contador es igual a contador más uno (es una ecuación sin solución)', 'Se muestra el número 1', 'Se borra el contador'], answer: 0, explanation: 'La flecha ← es <b>asignación</b>: primero se calcula lo de la derecha y luego se guarda a la izquierda.' }
  ];
  const control = [
    { id: 'ic1', type: 'match', prompt: 'Uní cada símbolo del diagrama de flujo con su uso.', pairs: [['Óvalo', 'Inicio o fin'], ['Rectángulo', 'Proceso (cálculo o asignación)'], ['Rombo', 'Decisión (condición)'], ['Paralelogramo', 'Entrada o salida de datos'], ['Círculo', 'Conector']], explanation: 'Son los símbolos básicos de los diagramas de flujo.' },
    { id: 'ic2', type: 'single', prompt: '¿Qué representa este símbolo en un diagrama de flujo?', context: '<div class="center">' + APP.H.flowSymbol('decision', '¿x > 0?') + '</div>', options: ['Una decisión (condición con salidas Sí/No)', 'El inicio del algoritmo', 'Un proceso o cálculo', 'Un conector'], answer: 0, explanation: 'El rombo plantea una condición: según sea verdadera o falsa, el flujo sigue por un camino u otro.' },
    { id: 'ic3', type: 'single', prompt: '¿Qué representa este símbolo en un diagrama de flujo?', context: '<div class="center">' + APP.H.flowSymbol('inicio', 'Inicio') + '</div>', options: ['Inicio o fin', 'Una decisión', 'Entrada de datos', 'Un ciclo'], answer: 0, explanation: 'El óvalo (terminal) marca dónde empieza y termina el algoritmo.' },
    { id: 'ic4', type: 'single', prompt: '¿Qué representa este símbolo en un diagrama de flujo?', context: '<div class="center">' + APP.H.flowSymbol('entrada', 'Leer nota') + '</div>', options: ['Entrada o salida de datos', 'Una decisión', 'Inicio o fin', 'Un conector'], answer: 0, explanation: 'El paralelogramo se usa para obtener (leer) o informar (mostrar) datos.' },
    { id: 'ic5', type: 'single', prompt: '¿Qué representa este símbolo en un diagrama de flujo?', context: '<div class="center">' + APP.H.flowSymbol('proceso', 'suma ← suma + x') + '</div>', options: ['Un proceso (cálculo o asignación)', 'Una decisión', 'Entrada de datos', 'Inicio o fin'], answer: 0, explanation: 'El rectángulo indica una acción o cálculo.' },
    { id: 'ic6', type: 'tf', prompt: 'Los diagramas de flujo permiten representar gráficamente un proceso combinando formas geométricas y palabras.', answer: true, explanation: 'Simplifican ideas complejas (condicionales, variables, ciclos) en elementos fáciles de entender.' },
    { id: 'ic7', type: 'single', prompt: 'Un <b>Si anidado</b> es:', options: ['Un condicional dentro de otro condicional', 'Un ciclo que nunca termina', 'Una variable que guarda texto', 'Dos algoritmos distintos'], answer: 0, explanation: 'Se usa cuando hay más de dos caminos posibles (ej.: promociona / final / recursa).' },
    { id: 'ic8', type: 'single', prompt: 'En una montaña rusa pueden subir quienes miden más de 1,40 m <b>y</b> tienen 12 años o más. En el algoritmo, ¿qué conector lógico une las dos condiciones?', options: ['Y', 'O', 'NO', 'Ninguno'], answer: 0, explanation: 'Tienen que cumplirse las dos: conjunción (Y).' },
    { id: 'ic9', type: 'single', prompt: 'Para validar que una opción sea "S" o "N", el ciclo se repite <b>mientras</b>:', options: ['opción ≠ "S" Y opción ≠ "N"', 'opción ≠ "S" O opción ≠ "N"', 'opción = "S" Y opción = "N"', 'opción = "S" O opción = "N"'], answer: 0, explanation: 'Debe seguir pidiendo si no es S <b>y</b> tampoco es N. Con O, la condición sería siempre verdadera (loop infinito).' },
    { id: 'ic10', type: 'match', prompt: 'Uní cada operador relacional con su significado.', pairs: [['>', 'Mayor que'], ['<=', 'Menor o igual que'], ['<>', 'Distinto de'], ['=', 'Igual a']], explanation: 'Se usan para armar condiciones.' }
  ];
  const ciclos = [
    { id: 'il1', type: 'match', prompt: 'Uní cada estructura con su característica.', pairs: [['Para (For)', 'Se repite una cantidad conocida de veces (inicio, paso y fin)'], ['Mientras (While)', 'Se repite mientras la condición sea verdadera; puede no ejecutarse nunca'], ['Hacer… Mientras', 'Se ejecuta al menos una vez y luego evalúa la condición']], explanation: 'Elegí la estructura según sepas o no cuántas veces se repite.' },
    { id: 'il2', type: 'single', prompt: 'Un <b>loop infinito</b> ocurre cuando:', options: ['La condición del ciclo nunca se vuelve falsa', 'El ciclo se ejecuta una sola vez', 'Se usa una constante', 'El algoritmo no tiene variables'], answer: 0, explanation: 'Siempre hay que asegurarse de que en algún momento la condición tome el valor falso.' },
    { id: 'il3', type: 'single', prompt: 'Para recorrer los 30 días del mes y registrar la temperatura de cada uno, la estructura más adecuada es:', options: ['Ciclo Para (de 1 a 30)', 'Ciclo Mientras sin condición', 'Un Si anidado', 'Ninguna, no hace falta repetir'], answer: 0, explanation: 'Se conoce de antemano la cantidad de repeticiones: ciclo exacto (Para).' },
    { id: 'il4', type: 'single', prompt: 'Un carpintero busca un tornillo en una caja <b>desordenada</b>, mirando uno por uno. Esto es una:', options: ['Búsqueda lineal', 'Búsqueda binaria', 'Decisión anidada', 'Constante'], answer: 0, explanation: 'Si estuvieran ordenados por tamaño, podría usar búsqueda binaria (mirar el del medio y descartar la mitad).' },
    { id: 'il5', type: 'tf', prompt: 'La búsqueda binaria solo funciona si los datos están ordenados.', answer: true, explanation: 'Necesita saber si lo buscado está "antes" o "después" del valor del medio.' },
    { id: 'il6', type: 'single', prompt: 'Cuando buscás una palabra en el diccionario abriendo cerca de donde calculás que está y achicando la búsqueda, estás aplicando una idea parecida a:', options: ['Búsqueda binaria', 'Búsqueda lineal', 'Intercambio de variables', 'Loop infinito'], answer: 0, explanation: 'Descartás grandes partes en cada paso.' },
    { id: 'il7', type: 'single', prompt: 'Para validar credenciales, el sistema debe pedir la clave <b>al menos una vez</b> y repetir si es incorrecta. ¿Qué ciclo conviene?', options: ['Hacer… Mientras', 'Para', 'Mientras con la condición falsa desde el inicio', 'Ningún ciclo'], answer: 0, explanation: 'El Hacer… Mientras ejecuta el bloque primero y después evalúa la condición.' },
    { id: 'il8', type: 'single', prompt: 'En un algoritmo para obtener el máximo y el mínimo de una lista, ¿por qué conviene anidar los Si ("si es mayor que el máximo… si no, si es menor que el mínimo…")?', options: ['Porque si un valor es el nuevo máximo, no puede ser a la vez el nuevo mínimo, y así se evita una comparación', 'Porque si no, el algoritmo no funciona nunca', 'Porque los Si anidados son obligatorios', 'Porque así se ordena la lista'], answer: 0, explanation: 'Sin anidar también funciona, pero anidar es más eficiente.' }
  ];

  const T = [
    {
      id: 'ipc_alg', name: 'Pensamiento computacional y algoritmos',
      lesson: [
        { title: '¿Qué es el pensamiento computacional?', html: '<p>Es una forma de resolver problemas usando habilidades que también usan quienes programan. No hace falta una computadora: se trata de <b>pensar con orden</b>.</p>' + H.table(['Habilidad', 'Qué significa'], [['Pensamiento algorítmico', 'Llegar a la solución con una secuencia clara de pasos'], ['Descomposición', 'Dividir un problema grande en partes'], ['Representación', 'Mostrar el problema en un esquema simple (ej.: diagrama de flujo)'], ['Abstracción', 'Enfocarse en lo importante e ignorar detalles accesorios'], ['Generalización', 'Reconocer patrones y reutilizar soluciones'], ['Evaluación', 'Revisar si la solución funciona y si es eficiente']]) },
        { title: 'Algoritmos', html: '<p>Un <b>algoritmo</b> es una serie de pasos <b>ordenados, detallados y no ambiguos</b> que resuelven un problema de manera genérica.</p>' + H.steps(['<b>Analizar</b> el enunciado: qué datos tengo y qué me piden.', '<b>Diseñar</b> la secuencia de pasos.', '<b>Probar y evaluar</b>.']) + H.ex('Facundo y Camila', 'Para intercambiar gaseosa y jugo hace falta un <b>vaso vacío</b>, aunque el enunciado no lo mencione. Pasos: pedir vaso → jugo al auxiliar → gaseosa al vaso de Camila → jugo al vaso de Facundo. Es un <b>algoritmo secuencial</b>.') }
      ],
      activity: '<p>Vas a ordenar pasos de algoritmos y reconocer las habilidades del pensamiento computacional.</p>' + H.steps(['En los ejercicios de ordenar, pensá qué tiene que pasar primero sí o sí.', 'Usá las flechas ↑ ↓ para mover cada paso.', 'Respondé y leé la explicación.']),
      pool: alg
    },
    {
      id: 'ipc_datos', name: 'Datos, variables y tipos',
      lesson: [
        { title: 'Datos de entrada y de salida', html: '<p><b>Entrada:</b> lo que el algoritmo recibe. <b>Salida:</b> el resultado que muestra. En el medio están los <b>procesos</b>.</p>' + H.ex(null, 'Algoritmo que dice si un número es par: entrada = un número entero; salida = el mensaje "par" o "impar" (cadena).') },
        { title: 'Variables, constantes y tipos de datos', html: '<ul><li><b>Variable:</b> un espacio con nombre cuyo valor puede cambiar.</li><li><b>Constante:</b> un valor fijo (se escribe en MAYÚSCULAS: CANT_DIAS = 30).</li></ul>' + H.table(['Tipo', 'Ejemplos'], [['Entero', '25, −7, 0'], ['Real', '3,14; 1,75'], ['Cadena (texto)', '"Hola", "S", "25"'], ['Lógico', 'Verdadero, Falso']]) + H.rec('<code>x ← 5</code> es una <b>asignación</b>: guarda 5 en x. <code>c ← c + 1</code> toma el valor de c, le suma 1 y lo vuelve a guardar.') },
        { title: 'Intercambio, contadores y acumuladores', html: H.ex('Intercambiar a y b', '<code>aux ← a</code> · <code>a ← b</code> · <code>b ← aux</code><br>Sin auxiliar se pierde un valor.') + '<ul><li><b>Contador:</b> suma de a 1 (cuenta cuántas veces pasa algo). Se inicializa en 0.</li><li><b>Acumulador:</b> suma valores distintos (ej.: suma de temperaturas). Se inicializa en 0.</li><li><b>Máximo/mínimo:</b> se inicializa con el primer valor o con un valor extremo (−999 para máximo).</li></ul>' }
      ],
      activity: '<p>Vas a identificar tipos de datos, entradas y salidas, y seguir instrucciones de asignación.</p>' + H.steps(['Anotá en papel el valor de cada variable después de cada instrucción.', 'Recordá: lo que está entre comillas es texto.']),
      pool: [{ gen: gTipoDato, id: 'g_tipodato', w: 2 }, { gen: gSwap, id: 'g_swap', w: 2 }, { gen: gContAcum, id: 'g_contacum', w: 2 }].concat(datos)
    },
    {
      id: 'ipc_control', name: 'Condicionales y diagramas de flujo',
      lesson: [
        { title: 'Diagramas de flujo', html: '<p>Representan un algoritmo con formas y flechas:</p><div class="flowgrid">' + ['inicio|Inicio / Fin', 'proceso|Proceso', 'decision|Decisión', 'entrada|Entrada / Salida', 'conector|Conector'].map((s) => { const [k, t] = s.split('|'); return '<div>' + H.flowSymbol(k, '') + '<span>' + t + '</span></div>'; }).join('') + '</div>' },
        { title: 'Condicionales', html: code(['Si condición Entonces', '  (pasos si es verdadera)', 'SiNo', '  (pasos si es falsa)', 'FinSi']) + '<p>Operadores: <b>&gt; &lt; &gt;= &lt;= = &lt;&gt;</b> (distinto). Conectores: <b>Y</b> (las dos), <b>O</b> (al menos una), <b>NO</b>.</p>' + H.ex('Si anidado', code(['Si nota >= 7 Entonces Mostrar "Promociona"', 'SiNo Si nota >= 4 Entonces Mostrar "Va a final"', '     SiNo Mostrar "Recursa"'])) }
      ],
      activity: '<p>Vas a evaluar condiciones, seguir condicionales y reconocer símbolos de diagramas de flujo.</p>' + H.steps(['Evaluá cada parte de la condición por separado (V o F).', 'Aplicá Y / O como en lógica.', 'Seguí el camino que corresponde.']),
      pool: [{ gen: gCondicion, id: 'g_condicion', w: 3 }, { gen: gSiAnidado, id: 'g_sianid', w: 2 }].concat(control)
    },
    {
      id: 'ipc_ciclos', name: 'Ciclos y búsquedas',
      lesson: [
        { title: 'Estructuras repetitivas', html: H.table(['Ciclo', 'Cuándo usarlo'], [['<b>Para</b> i desde 1 hasta N', 'Sabés cuántas veces se repite'], ['<b>Mientras</b> condición', 'Se repite mientras la condición sea V; puede no ejecutarse'], ['<b>Hacer… Mientras</b>', 'Se ejecuta al menos una vez']]) + H.rec('Cuidado con el <b>loop infinito</b>: la condición debe volverse falsa en algún momento.') + H.ex('Seguimiento (prueba de escritorio)', code(['suma ← 0', 'Para i desde 1 hasta 4 Hacer', '  suma ← suma + i', 'FinPara']) + 'i = 1 → suma 1; i = 2 → 3; i = 3 → 6; i = 4 → <b>10</b>.') + H.tip('Hacé una tabla en papel con una columna por variable y una fila por vuelta.') },
        { title: 'Búsqueda lineal y binaria', html: '<ul><li><b>Lineal:</b> revisar uno por uno (sirve aunque los datos estén desordenados).</li><li><b>Binaria:</b> con datos <b>ordenados</b>, mirar el del medio y descartar la mitad en cada paso.</li></ul>' + H.ex('Adiviná el número (1 a 1000)', 'Probando siempre el del medio y con las pistas MAYOR/MENOR, alcanzan <b>10 intentos</b>, porque 2<sup>10</sup> = 1024.') }
      ],
      activity: '<p>Vas a hacer pruebas de escritorio de ciclos y resolver preguntas de búsqueda.</p>' + H.steps(['Dibujá la tabla de seguimiento en papel.', 'Anotá cada vuelta del ciclo hasta que la condición sea falsa.', 'Escribí el valor final.']),
      pool: [{ gen: gTraceFor, id: 'g_tracefor', w: 3 }, { gen: gTraceWhile, id: 'g_tracewhile', w: 3 }, { gen: gBinSearch, id: 'g_binsearch', w: 1 }, { gen: gMaxMin, id: 'g_maxmin', w: 2 }].concat(ciclos)
    }
  ];

  APP.registerSubject({
    id: 'ipc', short: 'IPC', name: 'Introducción al Pensamiento Computacional', icon: '💻', color: '#81B29A',
    intro: 'Algoritmos, datos, condicionales, diagramas de flujo, ciclos y búsquedas. Es la base de la programación y del análisis de datos.',
    temas: T,
    parciales: [
      { id: 'ipc_p1', name: 'Parcial 1 — Algoritmos y datos', temas: ['ipc_alg', 'ipc_datos'], n: 10 },
      { id: 'ipc_p2', name: 'Parcial 2 — Condicionales y ciclos', temas: ['ipc_control', 'ipc_ciclos'], n: 10 }
    ]
  });
})();

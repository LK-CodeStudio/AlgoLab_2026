// Knuth-Morris-Pratt
(function () {
  'use strict';
  const Algo = globalThis.Algo;
  const { esc, legend, cell } = AlgoLab.ui;
  const { text } = AlgoLab.inputs;

  // ───────────── KMP ─────────────
  function buildLPS(p) {
    const lps = new Array(p.length).fill(0);
    for (let i = 1, len = 0; i < p.length;) {
      if (p[i] === p[len]) lps[i++] = ++len;
      else if (len) len = lps[len - 1];
      else lps[i++] = 0;
    }
    return lps;
  }

  function kmpSearch(text, pat, t) {
    const lps = buildLPS(pat), matches = [];
    const c = { comparisons: 0, partial: 0, shifts: 0 };
    let i = 0, j = 0;
    const emit = (line, msg, result) => t?.({ line, msg, i, j, lps, result, matches: matches.slice(), stats: { ...c } });
    emit('lps', `Se construye la tabla LPS = [${lps.join(', ')}].`);
    while (pat.length && i < text.length) {
      c.comparisons++;
      const equal = text[i] === pat[j];
      emit('compare', `Se compara T[${i}] = '${text[i]}' con P[${j}] = '${pat[j]}': ${equal ? 'coinciden' : 'no coinciden'}.`, equal);
      if (equal) {
        i++; j++;
        if (j === pat.length) {
          matches.push(i - j);
          j = lps[j - 1];
          c.shifts++;
          emit('found', `¡Patrón encontrado en la posición ${matches[matches.length - 1]}! Se continúa con j = ${j}.`);
        }
      } else if (j > 0) {
        c.partial++;
        c.shifts++;
        const prev = j;
        j = lps[j - 1];
        emit('jump', `Desajuste: j ← LPS[${prev - 1}] = ${j}. El patrón se desplaza y el texto no retrocede.`);
      } else {
        c.shifts++;
        i++;
        emit('advance', `Desajuste con j = 0: se avanza en el texto.`);
      }
    }
    emit('end', matches.length ? `Fin. Coincidencias en: ${matches.join(', ')}.` : 'Fin. El patrón no aparece en el texto.');
    return { matches, lps, stats: c };
  }

  function traceKMP(text, pat) {
    const steps = [];
    kmpSearch(text, pat, s => steps.push(s));
    return steps;
  }

  Object.assign(Algo, { buildLPS, kmpSearch, traceKMP });

  function kmp(s, params) {
      const text = [...params.text], pat = [...params.pattern];
      const compared = s.result !== undefined;
      // After a successful comparison i and j already advanced: it happened at i−1, j−1.
      const i = s.result === true ? s.i - 1 : s.i, j = s.result === true ? s.j - 1 : s.j;
      const offset = Math.max(0, i - j);
      const found = k => s.matches.some(m => k >= m && k < m + pat.length);
      const state = k => compared && k === j ? (s.result ? 'active' : 'bad') : k < j ? 'done' : '';
      const t = text.map((ch, k) => cell(ch, compared && k === i ? 'active' : k >= offset && k < offset + j ? 'done' : found(k) ? 'match' : '', k));
      const p = Array(offset).fill(cell('', 'blank')).concat(pat.map((ch, k) => cell(ch, state(k), k)));
      return `<div class="muted">Texto T</div><div class="cells">${t.join('')}</div>
        <div class="muted">Patrón P (i = ${i}, j = ${j})</div><div class="cells">${p.join('')}</div>
        ${legend([['green', 'Prefijo coincidente'], ['violet', 'Comparación actual'], ['red', 'Desajuste']])}
        <h2>Tabla de prefijos (LPS)</h2><div class="scroll"><table><tr><th>i</th>${s.lps.map((_, k) => `<td>${k}</td>`).join('')}</tr>
        <tr><th>P[i]</th>${pat.map(ch => `<td>${esc(ch)}</td>`).join('')}</tr>
        <tr><th>LPS</th>${s.lps.map((v, k) => `<td class="${k === j - 1 ? 'on' : ''}">${v}</td>`).join('')}</tr></table></div>`;
    }

  AlgoLab.register({
    id: 'kmp',
    name: 'KMP',
    cat: 'Búsqueda',
    level: 'hard',
    desc: 'Búsqueda eficiente de patrones en texto.',
    thumb: 'search',
    art: 'magnifier',
    input: { text: 'ABABABCABAABCA', pattern: 'ABABC' },
    labels: { text: 'Texto', pattern: 'Patrón' },
    parse: i => ({ text: text(i.text, 60, 'Texto'), pattern: text(i.pattern, 20, 'Patrón') }),
    run: p => Algo.traceKMP(p.text, p.pattern),
    stats: { comparisons: 'Comparaciones', partial: 'Coincidencias parciales', shifts: 'Desplazamientos' },
    code: [
      'KMP(T, P):',
      ['  lps ← construirLPS(P)', 'lps'],
      '  i ← 0; j ← 0',
      '  mientras i < |T|:',
      ['    si T[i] = P[j]:', 'compare'],
      '      i++; j++',
      '      si j = |P|:',
      ['        reportar i−j; j ← lps[j−1]', 'found'],
      '    si no:',
      '      si j > 0:',
      ['        j ← lps[j−1]', 'jump'],
      ['      si no: i++', 'advance'],
      ['  retornar coincidencias', 'end']
    ],
    draw: kmp,
    notes: {
      problem: `Sea Σ un alfabeto. Entrada: un texto T ∈ Σⁿ y un patrón P ∈ Σᵐ, con m ≥ 1.
Salida: el conjunto {s : 0 ≤ s ≤ n−m y T[s..s+m−1] = P}, en orden creciente. Las ocurrencias pueden solaparse.
Definiciones. Un borde de una cadena w es una cadena distinta de w que es a la vez prefijo y sufijo de w. Para 0 ≤ i < m, lps[i] es la longitud del borde más largo de P[0..i].`,
      correctness: `Lema 1 (cadena de bordes). Si b es el borde más largo de w, los bordes de w son b y los bordes de b.
Demostración. Un borde de b es prefijo y sufijo de b, y por tanto de w. Recíprocamente, un borde u ≠ b de w es más corto que b; como u y b son prefijos de w, u es prefijo de b, y como son sufijos, u es sufijo de b. ∎
Así, los bordes de P[0..k−1] tienen longitudes lps[k−1], lps[lps[k−1]−1], …, 0.
Lema 2 (construcción de lps). construirLPS calcula lps correctamente.
Demostración. Un borde no vacío de P[0..i] de longitud c+1 es un borde de P[0..i−1] de longitud c seguido de P[c] = P[i]. El ciclo mantiene: lps[0..i−1] es correcto y len es la longitud de un borde de P[0..i−1] tal que ningún borde más largo se puede extender con P[i]. Si P[i] = P[len], len es el mayor extensible y lps[i] = len+1. Si no y len > 0, el siguiente candidato es, por el Lema 1, lps[len−1]. Si len = 0, no hay borde extensible y lps[i] = 0. Tras fijar lps[i], len = lps[i] es el borde máximo de P[0..i], el punto de partida para i+1. ∎
Invariante de la búsqueda. Al inicio de cada iteración, j < m es la longitud de un prefijo de P que es sufijo de T[0..i−1], ningún prefijo más largo (de longitud < m) puede producir una ocurrencia no reportada, y están reportadas todas las ocurrencias que terminan antes de i.
Demostración. Vale con i = j = 0. Los prefijos de P más cortos que j que son sufijos de T[0..i−1] son exactamente los bordes de P[0..j−1] (mismo argumento que el Lema 1). Si T[i] = P[j], el candidato se extiende a j+1; si j+1 = m, se reporta s = i+1−m y se continúa con el mayor borde de P, lps[m−1], el siguiente candidato posible. Si T[i] ≠ P[j] y j > 0, el candidato j no se puede extender y se pasa al siguiente borde, lps[j−1]; los intermedios no son sufijos de lo leído. Si j = 0, ningún prefijo no vacío termina en i y se avanza. ∎
Teorema. KMP reporta exactamente las ocurrencias de P en T.
Demostración. Solo reporta cuando los m caracteres coinciden (correctitud parcial), por el invariante no omite ninguna (completitud) y termina por la cota siguiente. ∎`,
      complexity: `Lema (búsqueda). El ciclo hace a lo sumo 2n iteraciones.
Demostración. Sea Φ = 2i−j. Al coincidir, i y j suben 1: Φ sube 1 (y sube más si además j baja a lps[m−1]). En un salto, j disminuye y Φ sube al menos 1. En un avance con j = 0, Φ sube 2. Φ empieza en 0 y Φ ≤ 2n porque j ≥ 0 e i ≤ n. ∎
Lema (construcción). El mismo argumento con Φ = 2i−len muestra que construirLPS hace a lo sumo 2m iteraciones.
Teorema. El tiempo total es Θ(n+m) en el peor caso, y la memoria extra Θ(m), además de la salida. El texto se recorre sin retroceder.`,
      lowerBound: `Teorema. Si |Σ| ≥ 2 y n ≥ m, todo algoritmo determinista examina n+m caracteres en el peor caso.
Demostración (adversario). Sean T = aⁿ y P = aᵐ; la salida correcta es {0, …, n−m}. Si no se examina T[k], se cambia por b: toda posición k pertenece a alguna ventana de longitud m, que deja de ser ocurrencia. Si no se examina P[k], se cambia por b: desaparecen todas las ocurrencias. En ambos casos el algoritmo ve las mismas respuestas y da la misma salida, ahora incorrecta. ∎
Por tanto Ω(n+m) y KMP es óptimo en el peor caso.`,
      error: `Sin LPS, poner j = 0 y seguir avanzando pierde coincidencias: con P = AAB y T = AAAB no encuentra la que empieza en la posición 1.`
    }
  });
})();

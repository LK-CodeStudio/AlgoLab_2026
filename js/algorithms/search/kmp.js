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
      correctness: `Invariante: j es la longitud del mayor prefijo propio de P que es sufijo de lo leído de T. Los bordes de P[0..j−1], de mayor a menor, son j, lps[j−1], lps[lps[j−1]−1], …; ante un desajuste se prueban en ese orden, así que no se salta ninguna coincidencia posible. Cuando j llega a |P| hay una ocurrencia y se continúa con su mayor borde, lo que permite solapamientos. La construcción de lps usa el mismo argumento de P contra sí mismo.`,
      complexity: `En el recorrido, 2i − j aumenta al menos en 1 por iteración y no pasa de 2n: a lo sumo 2n iteraciones. Construir lps cuesta O(m). Total Θ(n + m); memoria O(m) además de la salida.`,
      lowerBound: `En el peor caso hay que leer el patrón y el texto: con T = aⁿ y P = aᵐ, cambiar cualquier carácter del texto elimina alguna ocurrencia. Ω(n + m) con n ≥ m; KMP es óptimo en el peor caso.`,
      error: `Sin LPS, poner j = 0 y seguir avanzando pierde coincidencias: con P = AAB y T = AAAB no encuentra la que empieza en la posición 1.`
    }
  });
})();

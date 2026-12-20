// Lecture 21: Vertex cover (ratio 2)
(function () {
  'use strict';
  const { node, line } = AlgoLab.ui;
  const { words, need } = AlgoLab.inputs;
  const { recorder } = AlgoLab;

  // ───── L21. Vertex cover ─────
  function vertexCover(n, edges, oneEnd = false) {
    const [steps, emit] = recorder(), stats = { cover: 0, matching: 0 };
    const C = new Set(), M = [];
    const snap = (ln, msg, edge = null) => emit(ln, msg, { n, edges, cover: [...C], M: M.slice(), edge }, stats);
    const degree = x => edges.filter(([a, b]) => (a === x || b === x) && !C.has(a) && !C.has(b)).length;
    edges.forEach((e, i) => {
      const [u, v] = e;
      if (C.has(u) || C.has(v)) return snap('covered', `La arista ${u}-${v} ya está cubierta.`, i);
      if (oneEnd) { const w = degree(u) >= degree(v) ? u : v; C.add(w); stats.cover = C.size; snap('take', `Variante: se toma solo ${w}.`, i); }
      else { C.add(u); C.add(v); M.push(i); stats.cover = C.size; stats.matching = M.length; snap('take', `${u}-${v} está descubierta: se toman los DOS extremos.`, i); }
    });
    let optimum = n;
    for (let mask = 0; mask < 1 << n; mask++) {
      let size = 0;
      for (let v = 0; v < n; v++) size += mask >> v & 1;
      if (size < optimum && edges.every(([u, v]) => mask >> u & 1 || mask >> v & 1)) optimum = size;
    }
    snap('end', `Cubrimiento de tamaño ${C.size}; óptimo por fuerza bruta: ${optimum}; razón ${(C.size / (optimum || 1)).toFixed(2)}.`);
    return { steps, cover: C, optimum };
  }

  globalThis.Algo.vertexCover = vertexCover;

  AlgoLab.register({
    id: 'vertex-cover',
    name: 'Cubrimiento de vértices (razón 2)',
    cat: 'Curso',
    chapter: 21,
    desc: 'Conjunto pequeño de vértices que toque todas las aristas de un grafo.',
    thumb: 'graph',
    input: { edges: '0-1 0-2 0-3 1-4 2-5 3-6 4-5', variant: 'bothEnds' },
    labels: { edges: 'Aristas u-v (vértices 0..11)', variant: 'Versión' },
    options: { variant: { bothEnds: 'Emparejamiento maximal (dos extremos)', oneEnd: 'Un extremo por arista (variante)' } },
    parse: i => {
      const edges = words(i.edges).map(s => s.split('-').map(Number));
      need(edges.length >= 1 && edges.length <= 30 && edges.every(e => e.length === 2 && e[0] !== e[1] && e.every(v => Number.isInteger(v) && v >= 0 && v <= 11)), 'Escribe de 1 a 30 aristas como 0-1, con vértices de 0 a 11.');
      return { edges, n: Math.max(...edges.flat()) + 1, oneEnd: i.variant === 'oneEnd' };
    },
    run: p => vertexCover(p.n, p.edges, p.oneEnd).steps,
    stats: { cover: 'Vértices elegidos', matching: 'Aristas emparejadas' },
    code: [
      'def cubrimiento_emparejamiento(aristas):',
      '    C, M = set(), []',
      ['    for u, v in aristas:', 'covered'],
      '        if u not in C and v not in C:',
      ['            C |= {u, v}; M.append((u, v))', 'take'],
      ['    return C, M', 'end']
    ],
    draw: s => {
      const at = v => [250 + 140 * Math.cos(v / s.n * 2 * Math.PI - Math.PI / 2), 170 + 140 * Math.sin(v / s.n * 2 * Math.PI - Math.PI / 2)];
      return `<svg viewBox="0 0 500 340" style="max-width:560px;margin:auto">${s.edges.map(([u, v], i) => line(at(u), at(v), s.edge === i ? '#f5b83d' : s.M.includes(i) ? '#8b4dff' : '#3a427f', s.edge === i || s.M.includes(i) ? 4 : 2)).join('')}
        ${Array.from({ length: s.n }, (_, v) => node(...at(v), v, s.cover.includes(v) ? '#1d7a4d' : '#222a60')).join('')}</svg>`;
    },
    notes: {
      correctness: `C cubre: cada arista, al procesarse, ya estaba cubierta o se añaden sus dos extremos. M es un emparejamiento, porque solo se agrega una arista si ninguno de sus extremos estaba en C.
Razón 2: un cubrimiento óptimo C* contiene al menos un extremo de cada arista de M, y esos vértices son distintos, así que |C*| ≥ |M|. Entonces |C| = 2|M| ≤ 2|C*|. La razón 2 se alcanza, por ejemplo, en un grafo de aristas disjuntas.`,
      complexity: `O(n + m) esperado con conjuntos hash; memoria O(n). El óptimo que muestra la app se calcula por fuerza bruta, O(2^n · m), solo para comparar.`,
      lowerBound: `Hallar un cubrimiento mínimo es NP-duro: no hay algoritmo polinomial exacto salvo que P = NP. Aproximarlo por debajo de √2 también es NP-duro, y bajo la conjetura de juegos únicos no se mejora 2 − ε (resultados citados).`,
      error: `Tomar un solo extremo sigue dando un cubrimiento, pero las aristas que disparan la elección ya no forman un emparejamiento y la demostración de razón 2 deja de valer. Con 0-1 0-2 1-4 2-3 elige 3 vértices y el óptimo es 2.`
    }
  });
})();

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
      problem: `Entrada: un grafo no dirigido G = (V,E), sin lazos, con |V| = n y |E| = m.
Definición. C ⊆ V es un cubrimiento si toda arista tiene al menos un extremo en C. OPT es el tamaño mínimo de un cubrimiento.
Objetivo exacto: hallar un cubrimiento de tamaño OPT.
Objetivo de esta ficha (2-aproximación): hallar en tiempo polinomial un cubrimiento C con |C| ≤ 2·OPT.`,
      correctness: `Sea M el conjunto de aristas en las que se añadieron los dos extremos.
Lema 1. C es un cubrimiento.
Demostración. Al procesar {u,v}, o ya tiene un extremo en C o se añaden ambos. C nunca pierde vértices. ∎
Lema 2. M es un emparejamiento (sus aristas no comparten vértices).
Demostración. Una arista entra en M solo si ninguno de sus extremos está en C, y C contiene todos los extremos de las aristas anteriores de M. ∎
Lema 3. OPT ≥ |M|.
Demostración. Todo cubrimiento contiene un extremo de cada arista de M y, por el Lema 2, son vértices distintos. ∎
Teorema. |C| ≤ 2·OPT.
Demostración. |C| = 2|M| ≤ 2·OPT. ∎
La razón es ajustada: en k aristas disjuntas, el algoritmo toma 2k vértices y OPT = k. El algoritmo termina porque recorre E una vez.`,
      complexity: `Cada arista se procesa una vez, con dos consultas y a lo sumo dos inserciones en un conjunto hash, O(1) esperado. Total O(m) esperado sobre la lista de aristas (O(n+m) contando la inicialización de V). Memoria O(n).
El óptimo que muestra la app usa fuerza bruta, O(2^n · (n+m)), solo para comparar.`,
      lowerBound: `Para la 2-aproximación se necesita Ω(m). Considérense instancias con m aristas y n ≥ 2m+2 vértices. Toda salida válida tiene |C| ≤ 2·OPT ≤ 2m, así que quedan al menos dos vértices u, v fuera de C. Si una arista no se leyó, el adversario la reemplaza por {u,v}: lo leído no cambia y C ya no cubre. ∎
Teorema. El problema exacto (¿hay cubrimiento de tamaño ≤ k?) es NP-completo.
Demostración. Está en NP: un C se verifica en O(n+m). Lema: S es independiente si y solo si V∖S es cubrimiento, porque «ninguna arista tiene ambos extremos en S» equivale a «toda arista tiene un extremo en V∖S». Por tanto G tiene un independiente de tamaño k si y solo si tiene un cubrimiento de tamaño n−k, lo que reduce Conjunto Independiente (NP-completo) a este problema en tiempo polinomial. ∎
Inaproximabilidad (citada): es NP-duro aproximar con razón menor que √2 (Khot, Minzer y Safra); bajo la conjetura de juegos únicos, no se puede lograr 2−ε (Khot y Regev).`,
      error: `Tomar un solo extremo sigue dando un cubrimiento, pero las aristas que disparan la elección ya no forman un emparejamiento y la demostración de razón 2 deja de valer. Con 0-1 0-2 1-4 2-3 elige 3 vértices y el óptimo es 2.`
    }
  });
})();

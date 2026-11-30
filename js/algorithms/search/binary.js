// Binary Search
(function () {
  'use strict';
  const Algo = globalThis.Algo;
  const { drawCells } = AlgoLab.ui;
  const { numbers, number } = AlgoLab.inputs;

  function binarySearch(a, x, c, t) {
    let lo = 0, hi = a.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      c.comparisons++;
      t?.('middle', `Rango [${lo}..${hi}], medio = ${mid} (valor ${a[mid]}).`, { range: [lo, hi], pivot: [mid] });
      if (a[mid] === x) { t?.('found', `Encontrado en la posición ${mid}.`, { done: [mid] }); return mid; }
      if (a[mid] < x) { lo = mid + 1; t?.('right', `${a[mid]} < ${x}: se descarta la mitad izquierda.`, { range: [lo, hi] }); }
      else { hi = mid - 1; t?.('left', `${a[mid]} > ${x}: se descarta la mitad derecha.`, { range: [lo, hi] }); }
    }
    t?.('absent', `${x} no está en el arreglo.`, { range: [1, 0] });
    return -1;
  }

  Algo.binarySearch = binarySearch;

  AlgoLab.register({
    id: 'binary',
    name: 'Binary Search',
    cat: 'Búsqueda',
    level: 'easy',
    desc: 'Búsqueda eficiente en datos ordenados.',
    thumb: 'search',
    input: { values: '2 4 8 9 11 15 16 23 42 57 61', target: '23' },
    labels: { values: 'Datos (separados por espacios)', target: 'Valor buscado' },
    random: true,
    parse: i => ({ values: numbers(i.values, 30), target: number(i.target) }),
    run: p => Algo.traceSearch(binarySearch, p.values, p.target, true),
    stats: { comparisons: 'Comparaciones' },
    code: [
      'izq ← 0; der ← n−1',
      'mientras izq ≤ der',
      ['  m ← (izq + der) / 2', 'middle'],
      ['  si A[m] = x: retornar m', 'found'],
      ['  si A[m] < x: izq ← m+1', 'right'],
      ['  si no: der ← m−1', 'left'],
      ['retornar −1', 'absent']
    ],
    draw: drawCells,
    notes: {
      correctness: `Precondición: A ordenado. Invariante: si x está en A, está en [izq, der]. Si A[m] < x, x no puede estar en posiciones ≤ m; el caso contrario es simétrico. El intervalo se reduce en cada vuelta, así que termina; si queda vacío, x no está.`,
      complexity: `A lo sumo ⌊log₂ n⌋ + 1 iteraciones: Θ(log n). Memoria O(1). Ordenar antes, si hiciera falta, cuesta O(n log n).`,
      lowerBound: `Con comparaciones, el árbol de decisión debe distinguir al menos n+1 respuestas y cada nodo tiene dos ramas que continúan: altura al menos ⌈log₂(n+1)⌉.`,
      error: `Sin orden previo es incorrecta: descartar una mitad deja de estar justificado. La app ordena los datos antes de buscar.`
    }
  });
})();

// Merge Sort
(function () {
  'use strict';
  const Algo = globalThis.Algo;
  const { drawBars } = AlgoLab.ui;
  const { numbers } = AlgoLab.inputs;

  function mergeSort(a, c, t) {
    const sort = (lo, hi) => {
      if (lo >= hi) return;
      const mid = (lo + hi) >> 1;
      t?.('split', `Se divide el tramo [${lo}..${hi}] por la posición ${mid}.`, { range: [lo, hi], pivot: [mid] });
      sort(lo, mid);
      sort(mid + 1, hi);
      const left = a.slice(lo, mid + 1);
      const right = a.slice(mid + 1, hi + 1);
      let i = 0, j = 0, k = lo;
      while (i < left.length && j < right.length) {
        c.comparisons++;
        const takeLeft = left[i] <= right[j];
        a[k] = takeLeft ? left[i++] : right[j++];
        c.writes++;
        t?.('combine', `Mezcla: se escribe ${a[k]} en la posición ${k}.`, { range: [lo, hi], active: [k] });
        k++;
      }
      while (i < left.length) { a[k++] = left[i++]; c.writes++; t?.('combine', `Se copia el resto izquierdo: ${a[k - 1]}.`, { range: [lo, hi], active: [k - 1] }); }
      while (j < right.length) { a[k++] = right[j++]; c.writes++; t?.('combine', `Se copia el resto derecho: ${a[k - 1]}.`, { range: [lo, hi], active: [k - 1] }); }
    };
    sort(0, a.length - 1);
  }

  Algo.SORTS.merge = mergeSort;

  AlgoLab.register({
    id: 'merge',
    name: 'Merge Sort',
    cat: 'Ordenamiento',
    level: 'medium',
    desc: 'Divide y vencerás con mezcla.',
    thumb: 'merge',
    color: '#22a565',
    sortable: true,
    input: { values: '12 7 18 5 11 9 15 3' },
    labels: { values: 'Datos (separados por espacios)' },
    random: true,
    parse: i => ({ values: numbers(i.values, 30) }),
    run: p => Algo.traceSort(mergeSort, p.values),
    stats: { comparisons: 'Comparaciones', writes: 'Escrituras' },
    code: [
      'si lo ≥ hi: retornar',
      ['medio ← (lo + hi) / 2', 'split'],
      'mergeSort(lo, medio)',
      'mergeSort(medio+1, hi)',
      ['mezclar(lo, medio, hi)', 'combine']
    ],
    draw: drawBars,
    notes: {
      correctness: `Inducción en el tamaño del tramo. Con 1 elemento está ordenado. Si no, las dos mitades quedan ordenadas por hipótesis. En la mezcla, lo ya escrito son los menores de ambas mitades en orden, porque se toma siempre el menor de los dos primeros pendientes. Termina porque los tramos decrecen.`,
      complexity: `T(n) = 2T(n/2) + Θ(n) = Θ(n log n) en todos los casos. Memoria Θ(n) para las copias y O(log n) de pila. Es estable.`,
      lowerBound: `Todo ordenamiento por comparaciones necesita Ω(n log n): su árbol de decisión tiene al menos n! hojas y altura mínima log₂(n!) = Θ(n log n). Merge Sort es óptimo en orden de magnitud.`,
      error: `Su límite es la memoria adicional lineal.`
    }
  });
})();

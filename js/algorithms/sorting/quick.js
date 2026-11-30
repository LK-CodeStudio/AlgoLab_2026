// Quick Sort
(function () {
  'use strict';
  const Algo = globalThis.Algo;
  const { drawBars } = AlgoLab.ui;
  const { numbers } = AlgoLab.inputs;

  function quickSort(a, c, t) {
    const done = [];
    const swap = (i, j) => { if (i !== j) { [a[i], a[j]] = [a[j], a[i]]; c.moves++; } };
    const partition = (lo, hi) => {
      const p = a[hi];
      let i = lo;
      t?.('partition', `Pivote = ${p} (último elemento de [${lo}..${hi}]).`, { range: [lo, hi], pivot: [hi], done });
      for (let j = lo; j < hi; j++) {
        c.comparisons++;
        t?.('partition', `¿${a[j]} < pivote ${p}?`, { range: [lo, hi], pivot: [hi], active: [j], done });
        if (a[j] < p) {
          swap(i, j);
          t?.('partition', `${a[i]} es menor: pasa a la zona izquierda.`, { range: [lo, hi], pivot: [hi], active: [i, j], done });
          i++;
        }
      }
      swap(i, hi);
      done.push(i);
      t?.('partition', `El pivote ${p} queda en su posición definitiva (${i}).`, { range: [lo, hi], pivot: [i], done });
      return i;
    };
    const sort = (lo, hi) => {
      // Recurse on the smaller half and loop over the larger one.
      while (lo < hi) {
        const p = partition(lo, hi);
        if (p - lo < hi - p) { t?.('left', `Se ordena el subarreglo izquierdo.`, { done }); sort(lo, p - 1); lo = p + 1; }
        else { t?.('right', `Se ordena el subarreglo derecho.`, { done }); sort(p + 1, hi); hi = p - 1; }
      }
      if (lo === hi) done.push(lo);
    };
    sort(0, a.length - 1);
  }

  Algo.SORTS.quick = quickSort;

  AlgoLab.register({
    id: 'quick',
    name: 'Quick Sort',
    cat: 'Ordenamiento',
    level: 'medium',
    desc: 'Particiona alrededor de un pivote.',
    thumb: 'quick',
    color: '#2e90fa',
    sortable: true,
    input: { values: '12 7 18 5 11 9 15 3' },
    labels: { values: 'Datos (separados por espacios)' },
    random: true,
    parse: i => ({ values: numbers(i.values, 30) }),
    run: p => Algo.traceSort(quickSort, p.values),
    stats: { comparisons: 'Comparaciones', moves: 'Movimientos' },
    code: [
      'si izq ≥ der: retornar',
      ['p ← particionar(izq, der)', 'partition'],
      ['quickSort(izq, p − 1)', 'left'],
      ['quickSort(p + 1, der)', 'right']
    ],
    draw: drawBars,
    notes: {
      correctness: `Invariante de la partición: A[lo..i−1] son menores que p y A[i..j−1] son mayores o iguales. Al final, el pivote pasa a i, su posición definitiva. Por inducción, ordenar los dos lados, que son menores, ordena el tramo.`,
      complexity: `Peor caso Θ(n²) (entrada ordenada, invertida o todos iguales). En una permutación aleatoria de elementos distintos, Θ(n log n) esperado. La pila es O(log n) porque se recurre sobre el lado menor.`,
      lowerBound: `Todo ordenamiento por comparaciones necesita Ω(n log n): su árbol de decisión tiene al menos n! hojas y altura mínima log₂(n!) = Θ(n log n).`,
      error: `Con pivote fijo, una entrada ordenada es el peor caso. Elegir el pivote al azar elimina esa dependencia de la entrada, pero con muchos repetidos hace falta además una partición en tres partes.`
    }
  });
})();

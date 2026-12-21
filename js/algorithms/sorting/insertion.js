// Insertion Sort
(function () {
  'use strict';
  const Algo = globalThis.Algo;
  const { drawBars } = AlgoLab.ui;
  const { numbers } = AlgoLab.inputs;

  function insertionSort(a, c, t) {
    for (let i = 1; i < a.length; i++) {
      const key = a[i];
      let j = i - 1;
      t?.('key', `Se toma ${key} para insertarlo en la parte ordenada.`, { pivot: [i] });
      while (j >= 0) {
        c.comparisons++;
        if (a[j] <= key) break;
        a[j + 1] = a[j];
        c.writes++;
        t?.('shift', `${a[j]} > ${key}: se desplaza a la derecha.`, { active: [j, j + 1] });
        j--;
      }
      if (j + 1 !== i) { a[j + 1] = key; c.writes++; }
      t?.('insert', `${key} queda en la posición ${j + 1}.`, { pivot: [j + 1] });
    }
  }

  Algo.SORTS.insertion = insertionSort;

  AlgoLab.register({
    id: 'insertion',
    name: 'Insertion Sort',
    cat: 'Ordenamiento',
    level: 'easy',
    desc: 'Inserta cada elemento en su lugar.',
    thumb: 'columns',
    color: '#e0446e',
    sortable: true,
    input: { values: '12 7 18 5 11 9 15 3' },
    labels: { values: 'Datos (separados por espacios)' },
    random: true,
    parse: i => ({ values: numbers(i.values, 30) }),
    run: p => Algo.traceSort(insertionSort, p.values),
    stats: { comparisons: 'Comparaciones', writes: 'Escrituras' },
    code: [
      'para i ← 1 hasta n−1',
      ['  clave ← A[i]; j ← i−1', 'key'],
      '  mientras j ≥ 0 y A[j] > clave',
      ['    A[j+1] ← A[j]; j ← j−1', 'shift'],
      ['  si j+1 ≠ i: A[j+1] ← clave', 'insert']
    ],
    draw: drawBars,
    notes: {
      correctness: `Invariante: antes de la iteración i, A[0..i−1] es una permutación ordenada de los i primeros elementos originales. El ciclo interno desplaza los mayores que la clave y la coloca tras el último que no lo es.`,
      complexity: `Θ(n + I), donde I es la cantidad de inversiones: Θ(n) si está ordenada, Θ(n²) en el peor caso y en promedio. Memoria O(1). Es estable.`,
      lowerBound: `Todo ordenamiento por comparaciones necesita Ω(n log n): su árbol de decisión tiene al menos n! hojas y altura mínima log₂(n!) = Θ(n log n).`,
      error: `Es lento con entradas invertidas, donde I = n(n−1)/2.`
    }
  });
})();

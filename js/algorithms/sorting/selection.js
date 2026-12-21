// Selection Sort
(function () {
  'use strict';
  const Algo = globalThis.Algo;
  const { drawBars } = AlgoLab.ui;
  const { numbers } = AlgoLab.inputs;

  function selectionSort(a, c, t) {
    const done = [];
    for (let i = 0; i < a.length - 1; i++) {
      let min = i;
      for (let j = i + 1; j < a.length; j++) {
        c.comparisons++;
        t?.('compare', `¿${a[j]} es menor que el mínimo actual ${a[min]}?`, { active: [j], pivot: [min], done });
        if (a[j] < a[min]) min = j;
      }
      if (min !== i) {
        [a[i], a[min]] = [a[min], a[i]];
        c.writes += 2;
        t?.('swap', `El mínimo ${a[i]} pasa a la posición ${i}.`, { pivot: [i], active: [min], done });
      }
      done.push(i);
    }
  }

  Algo.SORTS.selection = selectionSort;

  AlgoLab.register({
    id: 'selection',
    name: 'Selection Sort',
    cat: 'Ordenamiento',
    level: 'easy',
    desc: 'Selecciona el mínimo en cada pasada.',
    thumb: 'columns',
    color: '#f5b83d',
    sortable: true,
    input: { values: '12 7 18 5 11 9 15 3' },
    labels: { values: 'Datos (separados por espacios)' },
    random: true,
    parse: i => ({ values: numbers(i.values, 30) }),
    run: p => Algo.traceSort(selectionSort, p.values),
    stats: { comparisons: 'Comparaciones', writes: 'Escrituras' },
    code: [
      'para i ← 0 hasta n−2',
      '  min ← i; para j ← i+1 hasta n−1',
      ['    si A[j] < A[min]: min ← j', 'compare'],
      ['  si min ≠ i: intercambiar(A[i], A[min])', 'swap']
    ],
    draw: drawBars,
    notes: {
      correctness: `Invariante: antes de la iteración i, las posiciones 0..i−1 contienen los i menores, ordenados. La iteración halla el mínimo del resto y lo pone en i. Al terminar i = n−2, el último es el mayor.`,
      complexity: `Siempre n(n−1)/2 comparaciones: Θ(n²) en todos los casos. A lo sumo n−1 intercambios. Memoria O(1).`,
      lowerBound: `Todo ordenamiento por comparaciones necesita Ω(n log n): su árbol de decisión tiene al menos n! hojas y altura mínima log₂(n!) = Θ(n log n).`,
      error: `No es estable: en [2a, 2b, 1] el primer intercambio deja 1, 2b, 2a. Tampoco aprovecha una entrada ya ordenada.`
    }
  });
})();

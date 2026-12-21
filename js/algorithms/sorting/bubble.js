// Bubble Sort
(function () {
  'use strict';
  const Algo = globalThis.Algo;
  const { drawBars } = AlgoLab.ui;
  const { numbers } = AlgoLab.inputs;

  function bubbleSort(a, c, t) {
    const done = [];
    for (let end = a.length - 1; end > 0; end--) {
      let swapped = false;
      for (let i = 0; i < end; i++) {
        c.comparisons++;
        t?.('compare', `Se compara ${a[i]} con ${a[i + 1]}.`, { active: [i, i + 1], done });
        if (a[i] > a[i + 1]) {
          [a[i], a[i + 1]] = [a[i + 1], a[i]];
          c.writes += 2;
          swapped = true;
          t?.('swap', `${a[i + 1]} era mayor: se intercambian.`, { pivot: [i, i + 1], done });
        }
      }
      done.push(end);
      if (!swapped) break;
    }
  }

  Algo.SORTS.bubble = bubbleSort;

  AlgoLab.register({
    id: 'bubble',
    name: 'Bubble Sort',
    cat: 'Ordenamiento',
    level: 'easy',
    desc: 'Ordenamiento por comparación de vecinos.',
    thumb: 'columns',
    color: '#a855f7',
    sortable: true,
    input: { values: '12 7 18 5 11 9 15 3' },
    labels: { values: 'Datos (separados por espacios)' },
    random: true,
    parse: i => ({ values: numbers(i.values, 30) }),
    run: p => Algo.traceSort(bubbleSort, p.values),
    stats: { comparisons: 'Comparaciones', writes: 'Escrituras' },
    code: [
      'para fin ← n−1 hasta 1',
      '  para i ← 0 hasta fin−1',
      ['    si A[i] > A[i+1]', 'compare'],
      ['      intercambiar(A[i], A[i+1])', 'swap'],
      '  si no hubo intercambios: terminar'
    ],
    draw: drawBars,
    notes: {
      correctness: `Invariante: tras k pasadas, las k últimas posiciones contienen los k mayores, en orden, porque cada pasada arrastra el máximo del tramo hasta su final. Si una pasada no intercambia, todos los pares adyacentes del tramo están ordenados y se puede parar. Los intercambios conservan los elementos. Termina en a lo sumo n−1 pasadas.`,
      complexity: `Peor caso y promedio Θ(n²), con hasta n(n−1)/2 comparaciones. Mejor caso, entrada ordenada: n−1 comparaciones, Θ(n). Memoria extra O(1).`,
      lowerBound: `Todo ordenamiento por comparaciones necesita Ω(n log n): su árbol de decisión tiene al menos n! hojas y altura mínima log₂(n!) = Θ(n log n). Además, al intercambiar solo adyacentes, cada intercambio elimina una inversión, y en el peor caso hay n(n−1)/2.`,
      error: `No alcanza la cota general: con n grande el término cuadrático domina (compáralo en Análisis).`
    }
  });
})();

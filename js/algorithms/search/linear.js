// Linear search
(function () {
  'use strict';
  const Algo = globalThis.Algo;
  const { drawCells } = AlgoLab.ui;
  const { numbers, number } = AlgoLab.inputs;

  function linearSearch(a, x, c, t) {
    for (let i = 0; i < a.length; i++) {
      c.comparisons++;
      t?.('compare', `¿a[${i}] = ${a[i]} es igual a ${x}?`, { active: [i] });
      if (a[i] === x) { t?.('found', `Encontrado en la posición ${i}.`, { done: [i] }); return i; }
    }
    t?.('absent', `${x} no está en el arreglo.`, {});
    return -1;
  }

  Algo.linearSearch = linearSearch;

  AlgoLab.register({
    id: 'linear',
    name: 'Búsqueda lineal',
    cat: 'Búsqueda',
    level: 'easy',
    desc: 'Recorre los elementos uno a uno.',
    thumb: 'search',
    input: { values: '4 9 15 2 23 8 16 42 11', target: '16' },
    labels: { values: 'Datos (separados por espacios)', target: 'Valor buscado' },
    random: true,
    parse: i => ({ values: numbers(i.values, 30), target: number(i.target) }),
    run: p => Algo.traceSearch(linearSearch, p.values, p.target, false),
    stats: { comparisons: 'Comparaciones' },
    code: [
      'para i ← 0 hasta n−1',
      ['  si A[i] = x', 'compare'],
      ['    retornar i', 'found'],
      ['retornar −1', 'absent']
    ],
    draw: drawCells,
    notes: {
      correctness: `Invariante: al empezar la iteración i, x no está en A[0..i−1]. Si se devuelve i, A[i] = x. Si el ciclo termina, x no está en A.`,
      complexity: `A lo sumo n comparaciones: Θ(n). Si x está y su posición es uniforme, (n+1)/2 en promedio. Memoria O(1).`,
      lowerBound: `Ω(n) en un arreglo sin orden: si una posición no se consulta, el adversario puede poner x allí.`,
      error: `No aprovecha que los datos estén ordenados.`
    }
  });
})();

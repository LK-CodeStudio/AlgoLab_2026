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
      problem: `Entrada: un arreglo A[0..n−1] de números, sin ninguna hipótesis de orden, y un número x.
Salida: un índice r.
Postcondición: si x aparece en A, r = mín {i : A[i] = x}; si no, r = −1.`,
      correctness: `Invariante. Al comenzar la iteración i, x no está en A[0..i−1].
Demostración. Vale para i = 0 (tramo vacío). Se pasa a i+1 solo si A[i] ≠ x, lo que extiende el invariante. ∎
Teorema. El algoritmo cumple la postcondición.
Demostración. Si devuelve i, entonces A[i] = x y, por el invariante, no hay apariciones anteriores. Si el ciclo termina, el invariante con i = n dice que x no está en A. Termina porque hay a lo sumo n iteraciones. ∎`,
      complexity: `Se cuentan comparaciones de x con elementos de A.
Peor caso: n (x ausente o solo en la última posición). Mejor caso: 1.
Promedio. Si x aparece una vez y su posición es uniforme: E[C] = (1/n)·Σ_{k=1..n} k = (n+1)/2 = Θ(n).
Memoria extra: O(1).`,
      lowerBound: `Teorema. Todo algoritmo determinista que resuelva el problema consulta las n posiciones en el peor caso.
Demostración (adversario). El adversario responde a cada consulta con un valor distinto de x. Supongamos que el algoritmo termina sin haber consultado la posición k. Las entradas «ninguna posición vale x» y «solo A[k] = x» son compatibles con todas las respuestas dadas, así que el algoritmo responde lo mismo en ambas, pero las respuestas correctas son −1 y k. Contradicción. ∎
Por tanto la búsqueda lineal es óptima.`,
      error: `No aprovecha que los datos estén ordenados.`
    }
  });
})();

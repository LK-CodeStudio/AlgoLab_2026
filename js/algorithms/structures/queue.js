// Queue
(function () {
  'use strict';
  const Algo = globalThis.Algo;
  const { numbers } = AlgoLab.inputs;

  AlgoLab.register({
    id: 'queue',
    name: 'Cola',
    cat: 'Estructuras',
    level: 'easy',
    desc: 'Estructura FIFO.',
    thumb: 'layers',
    input: { ops: '5 8 3 x 9 x x' },
    labels: { ops: 'Operaciones (número = insertar, x = extraer)' },
    parse: i => ({ ops: numbers(i.ops, 40, 'x') }),
    run: p => Algo.traceLinear('queue', p.ops),
    stats: { size: 'Elementos', operations: 'Operaciones' },
    code: [
      ['enqueue(x): insertar al final', 'insert'],
      'dequeue():',
      ['  si está vacía: error', 'empty'],
      ['  retornar y quitar el frente', 'extract']
    ],
    draw: Algo.drawLinear,
    notes: {
      correctness: `Invariante: el arreglo conserva el orden de llegada. Se inserta al final y se extrae del frente, por lo que sale primero el más antiguo (FIFO).`,
      complexity: `enqueue: O(1) amortizado. dequeue con shift() es O(n) en el peor caso teórico. Con índice de frente, lista enlazada o dos pilas se obtiene O(1) amortizado; con dos pilas, cada elemento se mueve a lo sumo una vez de una a otra. Memoria O(n).`,
      lowerBound: `Ω(1) por operación, alcanzable con las estructuras anteriores.`,
      error: `La implementación de la app prioriza claridad y no garantiza O(1) al extraer.`
    }
  });
})();

// Stack
(function () {
  'use strict';
  const Algo = globalThis.Algo;
  const { numbers } = AlgoLab.inputs;

  AlgoLab.register({
    id: 'stack',
    name: 'Pila',
    cat: 'Estructuras',
    level: 'easy',
    desc: 'Estructura LIFO.',
    thumb: 'layers',
    input: { ops: '5 8 3 x 9 x x' },
    labels: { ops: 'Operaciones (número = insertar, x = extraer)' },
    parse: i => ({ ops: numbers(i.ops, 40, 'x') }),
    run: p => Algo.traceLinear('stack', p.ops),
    stats: { size: 'Elementos', operations: 'Operaciones' },
    code: [
      ['push(x): tope++; S[tope] ← x', 'insert'],
      'pop():',
      ['  si está vacía: error', 'empty'],
      ['  retornar S[tope]; tope−−', 'extract']
    ],
    draw: Algo.drawLinear,
    notes: {
      correctness: `Invariante: los elementos están en orden de llegada y el tope es el último insertado aún presente. push lo mantiene y pop quita justo ese. Por inducción sobre las operaciones, se cumple LIFO.`,
      complexity: `push y pop: O(1) amortizado (arreglo dinámico). Memoria O(n).`,
      lowerBound: `Cada operación necesita al menos Ω(1): la implementación es óptima.`,
      error: `Extraer de una pila vacía debe tratarse como caso aparte.`
    }
  });
})();

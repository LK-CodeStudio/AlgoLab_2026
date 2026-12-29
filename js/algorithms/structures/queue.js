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
      problem: `Tipo abstracto cola. El estado es una sucesión Q = (x₁, …, x_k), k ≥ 0, inicialmente vacía.
Operaciones: enqueue(x) transforma Q en (x₁, …, x_k, x). dequeue() exige k ≥ 1, devuelve x₁ y deja (x₂, …, x_k); si k = 0, informa error y no cambia Q.
Entrada: una sucesión de operaciones. Salida: el resultado de cada dequeue.`,
      correctness: `Invariante. El arreglo contiene exactamente x₁, …, x_k en orden de llegada.
Demostración. Inducción en las operaciones: enqueue añade al final; dequeue quita el primero y desplaza el resto sin cambiar su orden; en la cola vacía no se modifica nada. ∎
Teorema (FIFO). El i-ésimo dequeue con éxito devuelve el argumento del i-ésimo enqueue.
Demostración. Los elementos entran por un extremo y salen por el otro sin adelantarse, así que salen en el orden en que entraron. ∎`,
      complexity: `Esta implementación: enqueue es O(1) amortizado; dequeue usa shift(), que puede costar Θ(k). Una sucesión de n operaciones cuesta O(n²) en el peor caso teórico.
Mejora con dos pilas E (entrada) y F (salida): enqueue apila en E; dequeue, si F está vacía, pasa todo E a F (lo que invierte el orden) y desapila de F.
Teorema. Con dos pilas, n operaciones cuestan O(n).
Demostración (método contable). Cada elemento se apila en E una vez, se desapila de E a lo sumo una vez, se apila en F a lo sumo una vez y se desapila de F a lo sumo una vez: ≤ 4 operaciones de pila por elemento. ∎
Memoria: O(k_máx).`,
      lowerBound: `Cada operación debe leer su argumento o escribir su resultado: Ω(1) por operación y Ω(k) celdas para k elementos arbitrarios. La versión con dos pilas (o con índice de frente, o lista enlazada) alcanza la cota amortizada; la versión con shift() no la garantiza.`,
      error: `La implementación de la app prioriza claridad y no garantiza O(1) al extraer.`
    }
  });
})();

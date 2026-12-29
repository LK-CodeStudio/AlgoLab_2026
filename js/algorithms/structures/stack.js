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
      problem: `Tipo abstracto pila. El estado es una sucesión S = (x₁, …, x_k), k ≥ 0, inicialmente vacía.
Operaciones: push(x) transforma S en (x₁, …, x_k, x). pop() exige k ≥ 1, devuelve x_k y deja (x₁, …, x_{k−1}); si k = 0, informa error y no cambia S.
Entrada: una sucesión de operaciones. Salida: el resultado de cada pop.`,
      correctness: `Invariante de representación. Tras cualquier sucesión de operaciones, el arreglo S[0..tope] contiene exactamente x₁, …, x_k en ese orden, con tope = k−1.
Demostración. Inducción en el número de operaciones. Vale para la pila vacía. push incrementa tope y escribe x al final sin tocar lo demás. pop con k ≥ 1 devuelve S[tope] = x_k y decrementa tope. pop sobre la pila vacía no modifica nada. ∎
Teorema (LIFO). Cada pop con éxito devuelve el elemento, aún presente, que se insertó más recientemente.
Demostración. El orden en S es el orden de inserción de los presentes, porque push añade al final y pop solo quita del final. ∎`,
      complexity: `pop es O(1). push es O(1) amortizado.
Demostración (método agregado). Si el arreglo dinámico duplica su capacidad cuando se llena, en n operaciones las copias cuestan a lo sumo 1 + 2 + 4 + … + 2^⌊log₂ n⌋ < 2n. El total es O(n), es decir, O(1) amortizado por operación, aunque un push aislado puede costar Θ(k). ∎
Memoria: O(k_máx), el mayor tamaño alcanzado.
(La traza de la app copia la pila en cada paso; ese coste es de la visualización.)`,
      lowerBound: `Cada operación debe leer su argumento o escribir su resultado, así que cualquier implementación gasta Ω(1) por operación y Ω(n) en una sucesión de n. Además, tras k inserciones de valores arbitrarios hay que poder devolver los k, por lo que se necesitan Ω(k) celdas. La implementación es óptima en tiempo amortizado y en memoria.`,
      error: `Extraer de una pila vacía debe tratarse como caso aparte.`
    }
  });
})();

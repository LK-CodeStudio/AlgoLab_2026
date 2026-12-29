// Binary Search
(function () {
  'use strict';
  const Algo = globalThis.Algo;
  const { drawCells } = AlgoLab.ui;
  const { numbers, number } = AlgoLab.inputs;

  function binarySearch(a, x, c, t) {
    let lo = 0, hi = a.length - 1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      c.comparisons++;
      t?.('middle', `Rango [${lo}..${hi}], medio = ${mid} (valor ${a[mid]}).`, { range: [lo, hi], pivot: [mid] });
      if (a[mid] === x) { t?.('found', `Encontrado en la posición ${mid}.`, { done: [mid] }); return mid; }
      if (a[mid] < x) { lo = mid + 1; t?.('right', `${a[mid]} < ${x}: se descarta la mitad izquierda.`, { range: [lo, hi] }); }
      else { hi = mid - 1; t?.('left', `${a[mid]} > ${x}: se descarta la mitad derecha.`, { range: [lo, hi] }); }
    }
    t?.('absent', `${x} no está en el arreglo.`, { range: [1, 0] });
    return -1;
  }

  Algo.binarySearch = binarySearch;

  AlgoLab.register({
    id: 'binary',
    name: 'Binary Search',
    cat: 'Búsqueda',
    level: 'easy',
    desc: 'Búsqueda eficiente en datos ordenados.',
    thumb: 'search',
    input: { values: '2 4 8 9 11 15 16 23 42 57 61', target: '23' },
    labels: { values: 'Datos (separados por espacios)', target: 'Valor buscado' },
    random: true,
    parse: i => ({ values: numbers(i.values, 30), target: number(i.target) }),
    run: p => Algo.traceSearch(binarySearch, p.values, p.target, true),
    stats: { comparisons: 'Comparaciones' },
    code: [
      'izq ← 0; der ← n−1',
      'mientras izq ≤ der',
      ['  m ← (izq + der) / 2', 'middle'],
      ['  si A[m] = x: retornar m', 'found'],
      ['  si A[m] < x: izq ← m+1', 'right'],
      ['  si no: der ← m−1', 'left'],
      ['retornar −1', 'absent']
    ],
    draw: drawCells,
    notes: {
      problem: `Entrada: un arreglo A[0..n−1] ordenado (A[0] ≤ A[1] ≤ … ≤ A[n−1]) y un número x.
Salida: un índice r.
Postcondición: si x aparece en A, A[r] = x (cualquiera de sus apariciones); si no, r = −1.`,
      correctness: `Invariante. 0 ≤ izq, der ≤ n−1, izq ≤ der+1, y si x está en A, está en A[izq..der].
Demostración. Vale al inicio (izq = 0, der = n−1). Sea m = ⌊(izq+der)/2⌋, con izq ≤ m ≤ der. Si A[m] < x, por el orden A[k] ≤ A[m] < x para todo k ≤ m, así que x solo puede estar en A[m+1..der]. El caso A[m] > x es simétrico. ∎
Terminación. La cantidad der−izq+1 ≥ 0 disminuye al menos en 1 en cada vuelta que continúa.
Teorema. El algoritmo cumple la postcondición.
Demostración. Si devuelve m, A[m] = x. Si sale del ciclo, A[izq..der] es vacío y, por el invariante, x no está en A. ∎`,
      complexity: `Lema. Si el intervalo tiene s elementos, el siguiente tiene a lo sumo ⌊s/2⌋.
Demostración. Al descartar m, quedan ⌊(s−1)/2⌋ elementos a un lado y ⌈(s−1)/2⌉ = ⌊s/2⌋ al otro. ∎
Teorema. Hay a lo sumo ⌊log₂ n⌋+1 iteraciones.
Demostración. Tras t iteraciones quedan a lo sumo ⌊n/2^t⌋ elementos; para t = ⌊log₂ n⌋+1 es 0. ∎
Con comparaciones de tres resultados, el tiempo es Θ(log n) en el peor caso, O(1) en el mejor, y la memoria extra O(1). Ordenar antes, si hiciera falta, cuesta O(n log n) y no forma parte de este problema.`,
      lowerBound: `Modelo: cada operación compara x con un A[i] y obtiene <, = o >. Se consideran arreglos con claves distintas.
Teorema. Se necesitan al menos ⌈log₂(n+1)⌉ comparaciones en el peor caso.
Demostración. El algoritmo es un árbol de decisión. Tómese la entrada con x = A[i]. En su camino debe haber una comparación de x con A[i]: si no, el adversario cambia A[i] por otro valor que respete el orden, x deja de estar en A y la respuesta «i» sigue saliendo. Como las claves son distintas, esa es la primera y única comparación del camino con resultado «=». Hasta llegar a ella solo se siguen ramas < o >, que forman un árbol binario; si h es el máximo número de comparaciones, ese árbol tiene a lo sumo 2^h−1 nodos. Cada i necesita un nodo distinto, luego n ≤ 2^h−1, es decir, h ≥ ⌈log₂(n+1)⌉. ∎
Como ⌊log₂ n⌋+1 = ⌈log₂(n+1)⌉, la búsqueda binaria es óptima exactamente, no solo en orden.`,
      error: `Sin orden previo es incorrecta: descartar una mitad deja de estar justificado. La app ordena los datos antes de buscar.`
    }
  });
})();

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
      problem: `Entrada: una sucesión A = (a₀, …, aₙ₋₁) de n números (n ≥ 1) en un arreglo.
Salida: el mismo arreglo, reordenado en el sitio como A′ = (a′₀, …, a′ₙ₋₁).
Postcondición: (1) existe una biyección π de {0, …, n−1} tal que a′ᵢ = a_π(i) para todo i (A′ es una permutación de A); (2) a′₀ ≤ a′₁ ≤ … ≤ a′ₙ₋₁.
Definición. Una inversión de A es un par (i, j) con i < j y aᵢ > aⱼ. I(A) denota la cantidad de inversiones; 0 ≤ I(A) ≤ n(n−1)/2, y A está ordenado si y solo si I(A) = 0.`,
      correctness: `Lema 1. En una pasada con límite fin, al terminar la iteración i del ciclo interno, A[i+1] = máx A[0..i+1].
Demostración. Inducción en i. Para i = 0 se comparan A[0] y A[1] y el mayor queda en la posición 1. Si es cierto para i−1, entonces A[i] = máx A[0..i] antes de comparar; tras la comparación, A[i+1] es el mayor entre ese valor y el antiguo A[i+1]. ∎
Invariante. Tras k pasadas, las posiciones n−k..n−1 contienen los k mayores elementos en orden no decreciente, y A es una permutación de la entrada.
Demostración. Para k = 0 no hay nada que probar. La pasada k+1 recorre A[0..n−1−k] y, por el Lema 1, deja en la posición n−1−k el máximo de ese tramo. Ese valor es el (k+1)-ésimo mayor y no supera a los ya colocados. Solo se intercambian elementos, así que se conserva la permutación. ∎
Lema 2. Si una pasada no hace intercambios, A está ordenado.
Demostración. Todos los pares adyacentes del tramo cumplen A[i] ≤ A[i+1], así que el tramo está ordenado. Por el invariante, todo lo que está a su derecha es mayor o igual y está ordenado. ∎
Teorema. El algoritmo termina y cumple la postcondición.
Demostración. Hay a lo sumo n−1 pasadas finitas. Si se detiene antes, se aplica el Lema 2. Si completa las n−1, el invariante con k = n−1 coloca los n−1 mayores, y el elemento restante, en la posición 0, es el mínimo. ∎`,
      complexity: `Se cuentan comparaciones entre elementos y escrituras en A.
Peor caso. La pasada que empieza con límite fin hace fin comparaciones, luego el total es a lo sumo (n−1) + (n−2) + … + 1 = n(n−1)/2. Con la entrada estrictamente decreciente, el elemento mínimo empieza en la posición n−1 y cada pasada lo mueve una sola posición a la izquierda, así que se necesitan las n−1 pasadas y se alcanza la suma: Θ(n²).
Mejor caso. Si A ya está ordenado, la primera pasada no intercambia y se detiene: n−1 comparaciones, Θ(n).
Escrituras. Cada intercambio de dos adyacentes invertidos elimina exactamente una inversión, así que hay I(A) intercambios y 2·I(A) escrituras.
Caso promedio (permutación uniforme de elementos distintos). Cada par está invertido con probabilidad 1/2, luego E[I(A)] = n(n−1)/4. Como cada intercambio requiere una comparación, E[comparaciones] ≥ E[I(A)] = Ω(n²).
Memoria extra: O(1) (la traza de la app copia A en cada paso y no forma parte del algoritmo).`,
      lowerBound: `Modelo: árbol de decisión por comparaciones. El algoritmo solo obtiene información de las claves comparando dos de ellas.
Teorema. Todo algoritmo determinista de ordenamiento por comparaciones hace Ω(n log n) comparaciones en el peor caso.
Demostración. Basta considerar entradas de n claves distintas. El algoritmo es un árbol binario: cada nodo interno es una comparación, cada rama un resultado y cada hoja la permutación que se aplica a la entrada. Dos órdenes relativos distintos de las claves requieren permutaciones distintas, así que llegan a hojas distintas. Hay al menos n! hojas. Un árbol binario de altura h tiene a lo sumo 2^h hojas, luego 2^h ≥ n!, es decir, h ≥ log₂(n!). Además, n! ≥ (n/2)^(n/2), porque al menos n/2 de sus factores son mayores o iguales que n/2. Por tanto h ≥ (n/2)·log₂(n/2) = Ω(n log n). ∎
Cota para su clase. Todo algoritmo que solo intercambie elementos adyacentes necesita Ω(n²) en el peor caso: cada intercambio reduce I(A) en 1 como máximo, y la entrada decreciente tiene n(n−1)/2 inversiones. Por eso Bubble Sort no puede alcanzar Ω(n log n).`,
      error: `No alcanza la cota general: con n grande el término cuadrático domina (compáralo en Análisis).`
    }
  });
})();

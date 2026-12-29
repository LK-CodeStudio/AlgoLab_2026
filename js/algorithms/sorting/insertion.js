// Insertion Sort
(function () {
  'use strict';
  const Algo = globalThis.Algo;
  const { drawBars } = AlgoLab.ui;
  const { numbers } = AlgoLab.inputs;

  function insertionSort(a, c, t) {
    for (let i = 1; i < a.length; i++) {
      const key = a[i];
      let j = i - 1;
      t?.('key', `Se toma ${key} para insertarlo en la parte ordenada.`, { pivot: [i] });
      while (j >= 0) {
        c.comparisons++;
        if (a[j] <= key) break;
        a[j + 1] = a[j];
        c.writes++;
        t?.('shift', `${a[j]} > ${key}: se desplaza a la derecha.`, { active: [j, j + 1] });
        j--;
      }
      if (j + 1 !== i) { a[j + 1] = key; c.writes++; }
      t?.('insert', `${key} queda en la posición ${j + 1}.`, { pivot: [j + 1] });
    }
  }

  Algo.SORTS.insertion = insertionSort;

  AlgoLab.register({
    id: 'insertion',
    name: 'Insertion Sort',
    cat: 'Ordenamiento',
    level: 'easy',
    desc: 'Inserta cada elemento en su lugar.',
    thumb: 'columns',
    color: '#e0446e',
    sortable: true,
    input: { values: '12 7 18 5 11 9 15 3' },
    labels: { values: 'Datos (separados por espacios)' },
    random: true,
    parse: i => ({ values: numbers(i.values, 30) }),
    run: p => Algo.traceSort(insertionSort, p.values),
    stats: { comparisons: 'Comparaciones', writes: 'Escrituras' },
    code: [
      'para i ← 1 hasta n−1',
      ['  clave ← A[i]; j ← i−1', 'key'],
      '  mientras j ≥ 0 y A[j] > clave',
      ['    A[j+1] ← A[j]; j ← j−1', 'shift'],
      ['  si j+1 ≠ i: A[j+1] ← clave', 'insert']
    ],
    draw: drawBars,
    notes: {
      problem: `Entrada: una sucesión A = (a₀, …, aₙ₋₁) de n números (n ≥ 1) en un arreglo.
Salida: el mismo arreglo, reordenado en el sitio como A′ = (a′₀, …, a′ₙ₋₁).
Postcondición: (1) existe una biyección π de {0, …, n−1} tal que a′ᵢ = a_π(i) para todo i (A′ es una permutación de A); (2) a′₀ ≤ a′₁ ≤ … ≤ a′ₙ₋₁.
Definición. Una inversión de A es un par (i, j) con i < j y aᵢ > aⱼ. I(A) denota la cantidad de inversiones; 0 ≤ I(A) ≤ n(n−1)/2, y A está ordenado si y solo si I(A) = 0.
Estabilidad (propiedad adicional): si aᵢ = aⱼ con i < j, en la salida aᵢ queda antes que aⱼ.`,
      correctness: `Invariante. Antes de la iteración i (1 ≤ i ≤ n), A[0..i−1] es una permutación ordenada y estable de los i primeros elementos originales, y A[i..n−1] no ha cambiado.
Inicio. Con i = 1, un solo elemento está ordenado.
Conservación. Sea x = A[i] la clave. El ciclo interno desplaza una posición a la derecha, de derecha a izquierda, los elementos mayores que x, y para en el primer j con A[j] ≤ x o con j = −1. Como A[0..i−1] está ordenado, todos los elementos en posiciones ≤ j son ≤ x y todos los desplazados son > x. Al escribir x en j+1, A[0..i] queda ordenado. Los elementos iguales a x no se desplazan, así que x queda después de ellos (estabilidad).
Terminación. El ciclo interno decrece j en cada vuelta y el externo tiene n−1 iteraciones. Al salir, i = n y el invariante es la postcondición. ∎`,
      complexity: `Lema. El total de desplazamientos es exactamente I(A).
Demostración. Al insertar x = aᵢ, el prefijo contiene los elementos originales a₀, …, aᵢ₋₁, así que se desplazan exactamente los aₖ con k < i y aₖ > aᵢ, es decir, las inversiones cuyo segundo índice es i. Se suma sobre todo i. ∎
Comparaciones. Cada desplazamiento consume una comparación verdadera, y cada iteración hace como mucho una comparación falsa más. Por tanto I(A) ≤ C ≤ I(A) + n − 1.
Teorema. El tiempo es Θ(n + I(A)): Θ(n) si A está ordenado y Θ(n²) si es estrictamente decreciente. En una permutación uniforme de elementos distintos, E[I(A)] = n(n−1)/4, porque cada par está invertido con probabilidad 1/2; el promedio es Θ(n²).
Memoria extra: O(1).`,
      lowerBound: `Modelo: árbol de decisión por comparaciones. El algoritmo solo obtiene información de las claves comparando dos de ellas.
Teorema. Todo algoritmo determinista de ordenamiento por comparaciones hace Ω(n log n) comparaciones en el peor caso.
Demostración. Basta considerar entradas de n claves distintas. El algoritmo es un árbol binario: cada nodo interno es una comparación, cada rama un resultado y cada hoja la permutación que se aplica a la entrada. Dos órdenes relativos distintos de las claves requieren permutaciones distintas, así que llegan a hojas distintas. Hay al menos n! hojas. Un árbol binario de altura h tiene a lo sumo 2^h hojas, luego 2^h ≥ n!, es decir, h ≥ log₂(n!). Además, n! ≥ (n/2)^(n/2), porque al menos n/2 de sus factores son mayores o iguales que n/2. Por tanto h ≥ (n/2)·log₂(n/2) = Ω(n log n). ∎
Cota para su clase. Un algoritmo que mueve los elementos de una en una posición (equivalente a intercambios adyacentes) elimina a lo sumo una inversión por movimiento y necesita Ω(n²) en el peor caso.`,
      error: `Es lento con entradas invertidas, donde I = n(n−1)/2.`
    }
  });
})();

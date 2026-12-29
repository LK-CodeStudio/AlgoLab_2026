// Selection Sort
(function () {
  'use strict';
  const Algo = globalThis.Algo;
  const { drawBars } = AlgoLab.ui;
  const { numbers } = AlgoLab.inputs;

  function selectionSort(a, c, t) {
    const done = [];
    for (let i = 0; i < a.length - 1; i++) {
      let min = i;
      for (let j = i + 1; j < a.length; j++) {
        c.comparisons++;
        t?.('compare', `¿${a[j]} es menor que el mínimo actual ${a[min]}?`, { active: [j], pivot: [min], done });
        if (a[j] < a[min]) min = j;
      }
      if (min !== i) {
        [a[i], a[min]] = [a[min], a[i]];
        c.writes += 2;
        t?.('swap', `El mínimo ${a[i]} pasa a la posición ${i}.`, { pivot: [i], active: [min], done });
      }
      done.push(i);
    }
  }

  Algo.SORTS.selection = selectionSort;

  AlgoLab.register({
    id: 'selection',
    name: 'Selection Sort',
    cat: 'Ordenamiento',
    level: 'easy',
    desc: 'Selecciona el mínimo en cada pasada.',
    thumb: 'columns',
    color: '#f5b83d',
    sortable: true,
    input: { values: '12 7 18 5 11 9 15 3' },
    labels: { values: 'Datos (separados por espacios)' },
    random: true,
    parse: i => ({ values: numbers(i.values, 30) }),
    run: p => Algo.traceSort(selectionSort, p.values),
    stats: { comparisons: 'Comparaciones', writes: 'Escrituras' },
    code: [
      'para i ← 0 hasta n−2',
      '  min ← i; para j ← i+1 hasta n−1',
      ['    si A[j] < A[min]: min ← j', 'compare'],
      ['  si min ≠ i: intercambiar(A[i], A[min])', 'swap']
    ],
    draw: drawBars,
    notes: {
      problem: `Entrada: una sucesión A = (a₀, …, aₙ₋₁) de n números (n ≥ 1) en un arreglo.
Salida: el mismo arreglo, reordenado en el sitio como A′ = (a′₀, …, a′ₙ₋₁).
Postcondición: (1) existe una biyección π de {0, …, n−1} tal que a′ᵢ = a_π(i) para todo i (A′ es una permutación de A); (2) a′₀ ≤ a′₁ ≤ … ≤ a′ₙ₋₁.
Definición. Una inversión de A es un par (i, j) con i < j y aᵢ > aⱼ. I(A) denota la cantidad de inversiones; 0 ≤ I(A) ≤ n(n−1)/2, y A está ordenado si y solo si I(A) = 0.`,
      correctness: `Lema. Al terminar el ciclo interno de la iteración i, A[min] = mín A[i..n−1].
Demostración. Invariante del ciclo interno: antes de examinar j, A[min] = mín A[i..j−1]. Vale para j = i+1 (min = i), y cada paso actualiza min solo si A[j] es estrictamente menor. ∎
Invariante. Antes de la iteración i, A[0..i−1] contiene los i menores elementos en orden, y A es una permutación de la entrada.
Demostración. Vacío para i = 0. Por el Lema, la iteración i lleva a la posición i el menor de los restantes, que es mayor o igual que todos los ya colocados. El intercambio conserva la permutación. ∎
Teorema. El algoritmo termina y ordena A.
Demostración. Los dos ciclos están acotados. Tras la iteración i = n−2, las posiciones 0..n−2 contienen los n−1 menores en orden; el que queda es el máximo y está en su lugar. ∎`,
      complexity: `Comparaciones. La iteración i hace exactamente n−1−i, sin importar los datos: Σ (n−1−i) = n(n−1)/2 = Θ(n²) en el mejor, el peor y el promedio.
Intercambios. A lo sumo uno por iteración: ≤ n−1, es decir, ≤ 2(n−1) escrituras, O(n).
Memoria extra: O(1).`,
      lowerBound: `Modelo: árbol de decisión por comparaciones. El algoritmo solo obtiene información de las claves comparando dos de ellas.
Teorema. Todo algoritmo determinista de ordenamiento por comparaciones hace Ω(n log n) comparaciones en el peor caso.
Demostración. Basta considerar entradas de n claves distintas. El algoritmo es un árbol binario: cada nodo interno es una comparación, cada rama un resultado y cada hoja la permutación que se aplica a la entrada. Dos órdenes relativos distintos de las claves requieren permutaciones distintas, así que llegan a hojas distintas. Hay al menos n! hojas. Un árbol binario de altura h tiene a lo sumo 2^h hojas, luego 2^h ≥ n!, es decir, h ≥ log₂(n!). Además, n! ≥ (n/2)^(n/2), porque al menos n/2 de sus factores son mayores o iguales que n/2. Por tanto h ≥ (n/2)·log₂(n/2) = Ω(n log n). ∎
Observación sobre movimientos. Si la entrada es una permutación con un solo ciclo, se necesitan al menos n−1 intercambios, porque cada intercambio aumenta como mucho en 1 la cantidad de ciclos y la permutación ordenada tiene n. En número de intercambios del peor caso, Selection Sort es óptimo.`,
      error: `No es estable: en [2a, 2b, 1] el primer intercambio deja 1, 2b, 2a. Tampoco aprovecha una entrada ya ordenada.`
    }
  });
})();

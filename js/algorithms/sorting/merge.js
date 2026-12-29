// Merge Sort
(function () {
  'use strict';
  const Algo = globalThis.Algo;
  const { drawBars } = AlgoLab.ui;
  const { numbers } = AlgoLab.inputs;

  function mergeSort(a, c, t) {
    const sort = (lo, hi) => {
      if (lo >= hi) return;
      const mid = (lo + hi) >> 1;
      t?.('split', `Se divide el tramo [${lo}..${hi}] por la posición ${mid}.`, { range: [lo, hi], pivot: [mid] });
      sort(lo, mid);
      sort(mid + 1, hi);
      const left = a.slice(lo, mid + 1);
      const right = a.slice(mid + 1, hi + 1);
      let i = 0, j = 0, k = lo;
      while (i < left.length && j < right.length) {
        c.comparisons++;
        const takeLeft = left[i] <= right[j];
        a[k] = takeLeft ? left[i++] : right[j++];
        c.writes++;
        t?.('combine', `Mezcla: se escribe ${a[k]} en la posición ${k}.`, { range: [lo, hi], active: [k] });
        k++;
      }
      while (i < left.length) { a[k++] = left[i++]; c.writes++; t?.('combine', `Se copia el resto izquierdo: ${a[k - 1]}.`, { range: [lo, hi], active: [k - 1] }); }
      while (j < right.length) { a[k++] = right[j++]; c.writes++; t?.('combine', `Se copia el resto derecho: ${a[k - 1]}.`, { range: [lo, hi], active: [k - 1] }); }
    };
    sort(0, a.length - 1);
  }

  Algo.SORTS.merge = mergeSort;

  AlgoLab.register({
    id: 'merge',
    name: 'Merge Sort',
    cat: 'Ordenamiento',
    level: 'medium',
    desc: 'Divide y vencerás con mezcla.',
    thumb: 'merge',
    color: '#22a565',
    sortable: true,
    input: { values: '12 7 18 5 11 9 15 3' },
    labels: { values: 'Datos (separados por espacios)' },
    random: true,
    parse: i => ({ values: numbers(i.values, 30) }),
    run: p => Algo.traceSort(mergeSort, p.values),
    stats: { comparisons: 'Comparaciones', writes: 'Escrituras' },
    code: [
      'si lo ≥ hi: retornar',
      ['medio ← (lo + hi) / 2', 'split'],
      'mergeSort(lo, medio)',
      'mergeSort(medio+1, hi)',
      ['mezclar(lo, medio, hi)', 'combine']
    ],
    draw: drawBars,
    notes: {
      problem: `Entrada: una sucesión A = (a₀, …, aₙ₋₁) de n números (n ≥ 1) en un arreglo.
Salida: el mismo arreglo, reordenado en el sitio como A′ = (a′₀, …, a′ₙ₋₁).
Postcondición: (1) existe una biyección π de {0, …, n−1} tal que a′ᵢ = a_π(i) para todo i (A′ es una permutación de A); (2) a′₀ ≤ a′₁ ≤ … ≤ a′ₙ₋₁.
Definición. Una inversión de A es un par (i, j) con i < j y aᵢ > aⱼ. I(A) denota la cantidad de inversiones; 0 ≤ I(A) ≤ n(n−1)/2, y A está ordenado si y solo si I(A) = 0.
Estabilidad (propiedad adicional): los elementos iguales conservan su orden relativo de entrada.`,
      correctness: `Lema (mezcla). Si A[lo..medio] y A[medio+1..hi] están ordenados, mezclar deja en A[lo..hi] sus elementos ordenados de forma estable.
Demostración. Sean L y R las copias de ambas mitades e i, j sus índices pendientes. Invariante: A[lo..k−1] contiene L[0..i−1] y R[0..j−1] ordenados, con k = lo+i+j, y todo lo escrito es ≤ todo lo pendiente. Como L y R están ordenados, el menor pendiente es L[i] o R[j]; se escribe el menor de los dos, y el de L en caso de empate, lo que conserva el invariante y la estabilidad. Cuando una copia se agota, el resto de la otra ya está ordenado y es ≥ todo lo escrito, así que se copia tal cual. ∎
Teorema. sort(lo, hi) termina y ordena A[lo..hi] sin modificar el resto.
Demostración. Inducción fuerte en s = hi−lo+1. Si s ≤ 1 ya está ordenado. Si s ≥ 2, medio = ⌊(lo+hi)/2⌋ cumple lo ≤ medio < hi, luego ambas mitades son no vacías y estrictamente menores que s (terminación). Por hipótesis quedan ordenadas, y el Lema completa el paso. ∎`,
      complexity: `Recurrencia. T(1) = Θ(1) y T(n) = T(⌈n/2⌉) + T(⌊n/2⌋) + Θ(n).
Teorema. T(n) = Θ(n log n) en todos los casos.
Demostración. En el árbol de recursión, el nivel d tiene tramos disjuntos, de modo que las mezclas de ese nivel cuestan a lo sumo c·n en total. Los tamaños se dividen por 2 (redondeando), así que hay ⌈log₂ n⌉ niveles con mezclas: T(n) = O(n log n). Los primeros ⌊log₂ n⌋ niveles cubren los n elementos con tramos de tamaño ≥ 2, y cada mezcla escribe todo su tramo: T(n) = Ω(n log n). ∎
Comparaciones. Una mezcla de tamaños p y q hace a lo sumo p+q−1.
Memoria extra: las copias L y R ocupan Θ(n) en la mezcla superior y se liberan al volver; la pila tiene profundidad O(log n). Total Θ(n).`,
      lowerBound: `Modelo: árbol de decisión por comparaciones. El algoritmo solo obtiene información de las claves comparando dos de ellas.
Teorema. Todo algoritmo determinista de ordenamiento por comparaciones hace Ω(n log n) comparaciones en el peor caso.
Demostración. Basta considerar entradas de n claves distintas. El algoritmo es un árbol binario: cada nodo interno es una comparación, cada rama un resultado y cada hoja la permutación que se aplica a la entrada. Dos órdenes relativos distintos de las claves requieren permutaciones distintas, así que llegan a hojas distintas. Hay al menos n! hojas. Un árbol binario de altura h tiene a lo sumo 2^h hojas, luego 2^h ≥ n!, es decir, h ≥ log₂(n!). Además, n! ≥ (n/2)^(n/2), porque al menos n/2 de sus factores son mayores o iguales que n/2. Por tanto h ≥ (n/2)·log₂(n/2) = Ω(n log n). ∎
Corolario. Merge Sort hace O(n log n) comparaciones, así que es asintóticamente óptimo en el modelo de comparaciones.`,
      error: `Su límite es la memoria adicional lineal.`
    }
  });
})();

// Quick Sort
(function () {
  'use strict';
  const Algo = globalThis.Algo;
  const { drawBars } = AlgoLab.ui;
  const { numbers } = AlgoLab.inputs;

  function quickSort(a, c, t) {
    const done = [];
    const swap = (i, j) => { if (i !== j) { [a[i], a[j]] = [a[j], a[i]]; c.writes += 2; } };
    const partition = (lo, hi) => {
      const p = a[hi];
      let i = lo;
      t?.('pivot', `Pivote = ${p} (último elemento de [${lo}..${hi}]).`, { range: [lo, hi], pivot: [hi], done });
      for (let j = lo; j < hi; j++) {
        c.comparisons++;
        t?.('compare', `¿${a[j]} < pivote ${p}?`, { range: [lo, hi], pivot: [hi], active: [j], done });
        if (a[j] < p) {
          swap(i, j);
          t?.('swap', `${a[i]} es menor: pasa a la zona izquierda.`, { range: [lo, hi], pivot: [hi], active: [i, j], done });
          i++;
        }
      }
      swap(i, hi);
      done.push(i);
      t?.('place', `El pivote ${p} queda en su posición definitiva (${i}).`, { range: [lo, hi], pivot: [i], done });
      return i;
    };
    const sort = (lo, hi) => {
      // Recurse on the smaller half and loop over the larger one.
      while (lo < hi) {
        t?.('call', `Se particiona el tramo [${lo}..${hi}].`, { range: [lo, hi], done });
        const p = partition(lo, hi);
        if (p - lo < hi - p) { t?.('left', `Se ordena el subarreglo izquierdo.`, { done }); sort(lo, p - 1); lo = p + 1; }
        else { t?.('right', `Se ordena el subarreglo derecho.`, { done }); sort(p + 1, hi); hi = p - 1; }
      }
      if (lo === hi) done.push(lo);
    };
    sort(0, a.length - 1);
  }

  Algo.SORTS.quick = quickSort;

  AlgoLab.register({
    id: 'quick',
    name: 'Quick Sort',
    cat: 'Ordenamiento',
    level: 'medium',
    desc: 'Particiona alrededor de un pivote.',
    thumb: 'quick',
    color: '#2e90fa',
    sortable: true,
    input: { values: '12 7 18 5 11 9 15 3' },
    labels: { values: 'Datos (separados por espacios)' },
    random: true,
    parse: i => ({ values: numbers(i.values, 30) }),
    run: p => Algo.traceSort(quickSort, p.values),
    stats: { comparisons: 'Comparaciones', writes: 'Escrituras' },
    code: [
      'quickSort(izq, der):',
      '  mientras izq < der:',
      ['    p ← particionar(izq, der)', 'call'],
      '    si p − izq < der − p:              // recursión solo en el lado menor',
      ['      quickSort(izq, p − 1); izq ← p + 1', 'left'],
      '    si no:',
      ['      quickSort(p + 1, der); der ← p − 1', 'right'],
      'particionar(izq, der):',
      ['  x ← A[der]; i ← izq', 'pivot'],
      '  para j ← izq hasta der−1',
      ['    si A[j] < x:', 'compare'],
      ['      si i ≠ j: intercambiar(A[i], A[j])', 'swap'],
      '      i ← i + 1',
      ['  si i ≠ der: intercambiar(A[i], A[der])', 'place'],
      '  retornar i'
    ],
    draw: drawBars,
    notes: {
      problem: `Entrada: una sucesión A = (a₀, …, aₙ₋₁) de n números (n ≥ 1) en un arreglo.
Salida: el mismo arreglo, reordenado en el sitio como A′ = (a′₀, …, a′ₙ₋₁).
Postcondición: (1) existe una biyección π de {0, …, n−1} tal que a′ᵢ = a_π(i) para todo i (A′ es una permutación de A); (2) a′₀ ≤ a′₁ ≤ … ≤ a′ₙ₋₁.
Definición. Una inversión de A es un par (i, j) con i < j y aᵢ > aⱼ. I(A) denota la cantidad de inversiones; 0 ≤ I(A) ≤ n(n−1)/2, y A está ordenado si y solo si I(A) = 0.
No se exige estabilidad.`,
      correctness: `Lema (partición). particionar(lo, hi), con pivote x = A[hi], reordena A[lo..hi] y devuelve p tal que A[p] = x, todo en A[lo..p−1] es < x y todo en A[p+1..hi] es ≥ x.
Demostración. Invariante antes de examinar j: A[lo..i−1] < x, A[i..j−1] ≥ x y A[hi] = x. Es vacío para i = j = lo. Si A[j] ≥ x, al avanzar j la segunda zona crece. Si A[j] < x, se intercambia A[j] con A[i] (el primero de la segunda zona, o él mismo si la zona es vacía) y avanzan i y j. Al salir, j = hi; intercambiar A[i] con A[hi] deja x en i. ∎
Corolario. p es una posición definitiva de x: hay exactamente p−lo elementos del tramo que deben precederlo.
Teorema. sort(lo, hi) termina y ordena A[lo..hi].
Demostración. Inducción fuerte en el tamaño del tramo. Con tamaño ≤ 1 es inmediato. Si no, tras particionar, ambos lados excluyen a p y son estrictamente menores. El código ordena recursivamente el lado menor y continúa el ciclo con el otro: eso equivale a una segunda llamada sobre él, correcta por hipótesis. Por el Lema, los dos lados ordenados con x en medio forman el tramo ordenado. ∎`,
      complexity: `Se cuentan comparaciones con el pivote.
Peor caso. Dos elementos se comparan solo cuando uno es pivote, y después el pivote queda excluido: cada par se compara a lo sumo una vez, ≤ n(n−1)/2. Si A está ordenado (claves distintas), el pivote es el máximo de cada tramo y se hacen (n−1) + (n−2) + … + 1 comparaciones. Luego Θ(n²).
Caso promedio. Sea la entrada una permutación uniforme de claves distintas z₁ < … < zₙ. Los movimientos de la partición dependen solo de qué posiciones contienen elementos menores que x, así que cada lado vuelve a ser una permutación uniforme de sus claves. Para i < j, sea Z = {zᵢ, …, zⱼ}. Z permanece en un mismo tramo hasta que se elige un pivote de Z, y ese pivote es uniforme en Z. zᵢ y zⱼ se comparan si y solo si ese primer pivote es zᵢ o zⱼ: probabilidad 2/(j−i+1). Por linealidad,
E[C] = Σ_{i<j} 2/(j−i+1) ≤ 2n·Σ_{k=2..n} 1/k ≤ 2n·ln n = O(n log n).
Junto con la cota mínima, E[C] = Θ(n log n).
Pila. Cada llamada recursiva recibe el lado menor, de tamaño ≤ (s−1)/2 < s/2 si el tramo mide s. La profundidad es ≤ log₂ n + 1 = O(log n) en todos los casos. Memoria extra: O(log n).`,
      lowerBound: `Modelo: árbol de decisión por comparaciones. El algoritmo solo obtiene información de las claves comparando dos de ellas.
Teorema. Todo algoritmo determinista de ordenamiento por comparaciones hace Ω(n log n) comparaciones en el peor caso.
Demostración. Basta considerar entradas de n claves distintas. El algoritmo es un árbol binario: cada nodo interno es una comparación, cada rama un resultado y cada hoja la permutación que se aplica a la entrada. Dos órdenes relativos distintos de las claves requieren permutaciones distintas, así que llegan a hojas distintas. Hay al menos n! hojas. Un árbol binario de altura h tiene a lo sumo 2^h hojas, luego 2^h ≥ n!, es decir, h ≥ log₂(n!). Además, n! ≥ (n/2)^(n/2), porque al menos n/2 de sus factores son mayores o iguales que n/2. Por tanto h ≥ (n/2)·log₂(n/2) = Ω(n log n). ∎
Para algoritmos aleatorizados, el número esperado de comparaciones en el peor caso también es Ω(n log n) (principio de Yao: la profundidad media de las hojas de un árbol binario con n! hojas es al menos log₂(n!)).`,
      error: `Con pivote fijo, una entrada ordenada es el peor caso. Elegir el pivote al azar elimina esa dependencia de la entrada, pero con muchos repetidos hace falta además una partición en tres partes.`
    }
  });
})();

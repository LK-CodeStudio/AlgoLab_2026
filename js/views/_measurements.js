// Formats and names shared by comparator, analysis and history.
AlgoLab.measures = {
  TYPES: { random: 'Aleatoria', sorted: 'Ordenada', reversed: 'Invertida', few: 'Muchos repetidos' },
  fmt: n => n.toLocaleString('es'),
  ms: n => (n < 10 ? n.toFixed(2) : n.toFixed(0)) + ' ms',
  sorts: () => AlgoLab.algorithms.filter(a => a.sortable),
  // Exponent k of f(n) ≈ c·n^k by least squares on (log n, log f).
  // Points below `min` are dropped (times near the clock resolution). null if fewer than 3 remain.
  exponent(sizes, values, min = 1) {
    const points = sizes.map((n, i) => [n, values[i]]).filter(p => p[1] >= min).map(p => p.map(Math.log));
    if (points.length < 3) return null;
    const mean = k => points.reduce((s, p) => s + p[k], 0) / points.length;
    const mx = mean(0), my = mean(1);
    return points.reduce((s, [x, y]) => s + (x - mx) * (y - my), 0) / points.reduce((s, [x]) => s + (x - mx) ** 2, 0);
  },
  // Comparisons only (fixed seeds, so reproducible), n from 100 to 10 000. Checked by the tests.
  EXPONENTS: {
    random: { bubble: 2.00, selection: 2.00, insertion: 2.00, merge: 1.17, quick: 1.20 },
    sorted: { bubble: 1.00, selection: 2.00, insertion: 1.00, merge: 1.14, quick: 2.00 },
    reversed: { bubble: 2.00, selection: 2.00, insertion: 2.00, merge: 1.15, quick: 2.00 },
    few: { bubble: 2.00, selection: 2.00, insertion: 1.99, merge: 1.16, quick: 1.95 }
  },
  WHY: {
    random: 'Concuerda con Θ(n²) para Bubble, Selection e Insertion y con Θ(n log n) para Merge y Quick: en este rango, n log n se ve como una potencia algo mayor que 1.',
    sorted: 'Es el mejor caso de Bubble e Insertion (lineal). Selection no depende de la entrada. Para Quick es el peor caso: el último elemento, usado como pivote, es el máximo y cada partición solo separa un elemento.',
    reversed: 'Es el peor caso de Bubble e Insertion, que hacen n(n−1)/2 comparaciones, igual que Selection. Quick también es cuadrático: el primer pivote es el mínimo y los tramos quedan muy desbalanceados. Merge no se altera.',
    few: 'Solo hay 5 valores distintos. La partición de Quick manda todos los iguales al pivote al mismo lado, así que las particiones se desbalancean y el crecimiento es casi cuadrático. Una partición en tres partes (menores, iguales, mayores) lo evitaría. Merge no se altera.'
  }
};

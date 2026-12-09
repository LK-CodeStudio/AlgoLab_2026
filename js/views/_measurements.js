// Formats and names shared by comparator, analysis and history.
AlgoLab.measures = {
  TYPES: { random: 'Aleatoria', sorted: 'Ordenada', reversed: 'Invertida', few: 'Muchos repetidos' },
  fmt: n => n.toLocaleString('es'),
  ms: n => (n < 10 ? n.toFixed(2) : n.toFixed(0)) + ' ms',
  sorts: () => AlgoLab.algorithms.filter(a => a.sortable)
};

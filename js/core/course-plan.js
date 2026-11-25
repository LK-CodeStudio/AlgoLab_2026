// The 24 lectures of the 2026 syllabus (https://matcom.github.io/algos/).
AlgoLab.coursePlan = [
  ['Parte I: Fundamentos', ['eficiencia:Eficiencia', 'oficio-algoritmico:El oficio algorítmico', 'correctitud:Correctitud', 'amortizado:Análisis amortizado', 'cotas-minimas:Cotas mínimas']],
  ['Parte II: Estrategias', ['divide-y-venceras:Divide y vencerás y recurrencias', 'fft:Transformada rápida de Fourier', 'las-vegas:Aleatorios I: Las Vegas', 'golosos:Golosos con argumentos de intercambio', 'matroides:Matroides', 'dp-arboles-subconjuntos:DP sobre árboles y subconjuntos', 'dp-optimizaciones:Optimizaciones de DP', 'dinic:Flujo máximo: Dinic', 'push-relabel:Flujo máximo: push-relabel', 'monte-carlo:Aleatorios II: Monte Carlo']],
  ['Parte III: Intratabilidad', ['p-np:P, NP y reducciones', 'cook-levin:Cook-Levin: SAT y 3-SAT', 'reducciones-grafos:Reducciones a grafos', 'reducciones-numeros:Reducciones a secuencias y números', 'exactos:Resolver exacto un NP-duro', 'aproximacion:Algoritmos de aproximación', 'tsp-lp:TSP métrico y redondeo de PL', 'esquemas:Esquemas de aproximación']],
  ['Cierre', ['epilogo:Problemas abiertos']]
];

AlgoLab.chapterUrl = number => {
  const slug = AlgoLab.coursePlan.flatMap(p => p[1])[number - 1].split(':')[0];
  return 'https://matcom.github.io/algos/' + (slug === 'epilogo' ? slug : 'chap-' + slug) + '.html';
};

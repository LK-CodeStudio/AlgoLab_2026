// DFS
(function () {
  'use strict';
  const Algo = globalThis.Algo;

  AlgoLab.register({
    id: 'dfs',
    name: 'DFS',
    cat: 'Grafos',
    level: 'medium',
    desc: 'Recorrido en profundidad.',
    thumb: 'graph',
    input: { start: 'A' },
    labels: { start: 'Nodo inicial' },
    options: { start: Algo.startOptions },
    parse: i => ({ start: i.start }),
    run: p => { const steps = []; Algo.traverse(Algo.GRAPH, p.start, 'dfs', s => steps.push(s)); return steps; },
    stats: { visited: 'Nodos visitados' },
    code: [
      ['pila ← [inicio]', 'home'],
      'mientras la pila no esté vacía',
      '  u ← desapilar()',
      ['  si u no está visitado: visitar(u)', 'visit'],
      '  para cada vecino v de u',
      ['    si v no visitado: apilar(v)', 'add']
    ],
    draw: Algo.drawGraph,
    notes: {
      correctness: `Solo se apilan vecinos de vértices alcanzados, así que todo lo visitado es alcanzable. Todo vecino de un visitado está visitado o en la pila; al vaciarse, el conjunto visitado es cerrado y contiene todo lo alcanzable.`,
      complexity: `Con listas de adyacencia: O(V + E); la pila puede tener O(E) entradas. Esta implementación recorre todas las aristas para hallar vecinos y cuesta del orden de O(V · E log E).`,
      lowerBound: `Ω(V + E) en el peor caso, igual que en BFS.`,
      error: `No da caminos mínimos: el primer camino hallado puede ser largo.`
    }
  });
})();

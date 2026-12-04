// BFS
(function () {
  'use strict';
  const Algo = globalThis.Algo;

  AlgoLab.register({
    id: 'bfs',
    name: 'BFS',
    cat: 'Grafos',
    level: 'medium',
    desc: 'Recorrido en anchura.',
    thumb: 'graph',
    input: { start: 'A' },
    labels: { start: 'Nodo inicial' },
    options: { start: Algo.startOptions },
    parse: i => ({ start: i.start }),
    run: p => { const steps = []; Algo.traverse(Algo.GRAPH, p.start, 'bfs', s => steps.push(s)); return steps; },
    stats: { visited: 'Nodos visitados' },
    code: [
      ['cola ← [inicio]', 'home'],
      'mientras la cola no esté vacía',
      '  u ← desencolar()',
      ['  si u no está visitado: visitar(u)', 'visit'],
      '  para cada vecino v de u',
      ['    si v no visitado ni en cola: encolar(v)', 'add']
    ],
    draw: Algo.drawGraph,
    notes: {
      correctness: `La cola contiene vértices de a lo sumo dos distancias consecutivas, d y d+1, en ese orden. Por inducción en d, se visitan todos los de distancia d antes que los de d+1 y cada uno con la distancia mínima. Cada vértice alcanzable entra una vez; como hay finitos, termina.`,
      complexity: `Con listas de adyacencia, cola eficiente y conjuntos: O(V + E). Esta implementación recorre todas las aristas para hallar vecinos y usa arreglos, por lo que cuesta del orden de O(V · E log E), aceptable en el grafo de ejemplo. Memoria O(V + E).`,
      lowerBound: `Ω(V + E) en el peor caso: una arista sin examinar podría llevar a un vértice no descubierto.`,
      error: `Con pesos distintos, menos aristas no significa menor costo: usa Dijkstra.`
    }
  });
})();

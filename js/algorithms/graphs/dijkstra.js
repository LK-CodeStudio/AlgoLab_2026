// Dijkstra
(function () {
  'use strict';
  const Algo = globalThis.Algo;
  const { neighbors } = Algo;

  // Teaching version: picks the minimum by scanning pending nodes (no heap).
  function dijkstra(graph, start, t) {
    const dist = {}, prev = {}, visited = [];
    for (const v in graph.nodes) dist[v] = Infinity;
    dist[start] = 0;
    let relaxations = 0;
    const emit = (line, msg, current) => t?.({
      line, msg, current, visited: visited.slice(),
      tree: Object.keys(prev).map(v => [prev[v], v]), dist: { ...dist },
      info: { Distancias: Object.keys(dist).map(v => `${v}:${dist[v] === Infinity ? '∞' : dist[v]}`).join('  ') },
      stats: { visited: visited.length, relaxations }
    });
    emit('home', `Distancia a ${start} = 0; las demás, ∞.`);
    const pending = Object.keys(graph.nodes);
    while (pending.length) {
      pending.sort((a, b) => dist[a] - dist[b]);
      const u = pending.shift();
      if (dist[u] === Infinity) break;
      visited.push(u);
      emit('choose', `${u} es el pendiente más cercano (distancia ${dist[u]}).`, u);
      for (const [v, w] of neighbors(graph, u)) {
        if (visited.includes(v)) continue;
        if (dist[u] + w < dist[v]) {
          dist[v] = dist[u] + w;
          prev[v] = u;
          relaxations++;
          emit('relax', `Se relaja ${u}–${v}: nueva distancia a ${v} = ${dist[v]}.`, u);
        }
      }
    }
    emit(null, 'Caminos mínimos calculados.');
    return { dist, prev };
  }

  Algo.dijkstra = dijkstra;

  AlgoLab.register({
    id: 'dijkstra',
    name: 'Dijkstra',
    cat: 'Grafos',
    level: 'hard',
    desc: 'Camino más corto con pesos no negativos.',
    thumb: 'graph',
    input: { start: 'A' },
    labels: { start: 'Nodo inicial' },
    options: { start: Algo.startOptions },
    parse: i => ({ start: i.start }),
    run: p => { const steps = []; dijkstra(Algo.GRAPH, p.start, s => steps.push(s)); return steps; },
    stats: { visited: 'Nodos visitados', relaxations: 'Relajaciones' },
    code: [
      ['d[inicio] ← 0; el resto ← ∞', 'home'],
      'mientras haya pendientes',
      ['  u ← pendiente con menor d', 'choose'],
      '  para cada vecino v de u',
      '    si d[u] + w(u,v) < d[v]',
      ['      d[v] ← d[u] + w(u,v); previo[v] ← u', 'relax']
    ],
    draw: Algo.drawGraph,
    notes: {
      correctness: `Precondición: pesos no negativos. Invariante: al extraer u, d[u] es la distancia real. Si hubiera un camino más corto, sea y su primer vértice no visitado; su antecesor ya fue visitado y relajó la arista, así que d[y] es como mucho la longitud de ese tramo, menor que d[u]. Entonces se habría extraído y antes: contradicción. Cada vuelta extrae un vértice, así que termina.`,
      complexity: `Con lista de adyacencia y mínimo lineal: O(V² + E). Con montículo binario: O((V + E) log V). Esta versión didáctica reordena los pendientes y recorre todas las aristas en cada vuelta: O(V² log V + V · E log E). Memoria O(V + E).`,
      lowerBound: `Ω(V + E) por tener que leer el grafo. Si además se exige el orden por distancia, ordenar impone Ω(n log n) en el modelo de comparaciones; sin esa exigencia, hay algoritmos recientes que superan esa barrera en grafos dirigidos (Duan y otros, 2025; citado).`,
      error: `Con pesos negativos falla. En un grafo dirigido con A→B 2, A→C 3 y C→B −2, fija d[B] = 2 antes de saber que por C cuesta 1.`
    }
  });
})();

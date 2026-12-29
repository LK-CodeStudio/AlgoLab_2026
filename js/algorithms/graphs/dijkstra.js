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
      problem: `Entrada: un grafo no dirigido G = (V, E), una función de pesos w : E → ℝ con w(e) ≥ 0 y un vértice s.
Definiciones. El peso de un camino es la suma de los pesos de sus aristas. δ(v) es el peso mínimo de un camino de s a v (∞ si no hay).
Salida: un valor d[v] y, para cada v ≠ s alcanzable, un predecesor previo[v].
Postcondición: d[v] = δ(v) para todo v ∈ V, y siguiendo previo desde v se obtiene, al revés, un camino de s a v de peso δ(v).`,
      correctness: `Sea S el conjunto de vértices ya extraídos.
Lema 1. Siempre d[v] ≥ δ(v).
Demostración. Todo valor finito de d[v] es el peso de un camino real: d[s] = 0 y cada relajación prolonga un camino por una arista. ∎
Invariante. (a) d[u] = δ(u) para todo u ∈ S; (b) para v ∉ S, d[v] = mín {d[u]+w(u,v) : u ∈ S, {u,v} ∈ E} (y d[s] = 0).
Demostración. Vale con S vacío. Sea u el pendiente extraído, con d[u] mínimo y finito, y supongamos δ(u) < d[u] (luego u ≠ s). Tómese un camino mínimo de s a u y sea y su primer vértice fuera de S, con predecesor x ∈ S (si y = s, d[y] = 0). Por (b) y (a), d[y] ≤ δ(x)+w(x,y) = δ(y). Como los pesos son no negativos, δ(y) ≤ δ(u). Entonces d[y] ≤ δ(u) < d[u], lo que contradice la elección de u. Esto prueba (a). Las relajaciones desde u restablecen (b). ∎
Teorema. Dijkstra cumple la postcondición.
Demostración. Cada iteración elimina un pendiente, así que termina. Si se detiene porque el mínimo es ∞, por (b) no hay aristas de S a los pendientes, que por tanto son inalcanzables y d = δ = ∞. Para los demás vale (a). La cadena previo sigue vértices extraídos antes, no tiene ciclos, y sus pesos suman d[v]. ∎
Observación. El único paso que usa w ≥ 0 es δ(y) ≤ δ(u).`,
      complexity: `Se ejecutan a lo sumo V extracciones y cada arista se examina desde sus extremos un número constante de veces.
Con arreglo y mínimo lineal: V·O(V) + O(E) = O(V²).
Con montículo binario: V extracciones y a lo sumo E disminuciones de clave, cada una O(log V): O((V+E) log V). Memoria auxiliar O(V).
Esta implementación: en cada iteración ordena los pendientes (O(V log V)), recorre todas las aristas para hallar vecinos y usa includes: O(V² log V + V·E) en total.`,
      lowerBound: `Teorema. Calcular todas las distancias requiere Ω(V+E) en el peor caso.
Demostración. La salida tiene V valores. Sea H cualquier grafo sobre v₁, …, v_k, y añádase s unido a cada vᵢ con peso i; las aristas de H pesan 2k. Entonces δ(vᵢ) = i. Si el algoritmo no lee el peso de alguna arista {vᵢ,vⱼ} de H, con i < j, el adversario lo cambia a 0: ahora δ(vⱼ) ≤ i < j y la salida anterior es incorrecta. Luego debe leer todas las aristas. ∎
Si además se exige el orden de los vértices por distancia, en el modelo de comparaciones se necesita Ω(V log V): una estrella con pesos distintos obliga a ordenarlos. Sin esa exigencia, existen algoritmos recientes que superan la barrera de ordenar en grafos dirigidos (Duan y otros, 2025; resultado citado).`,
      error: `Con pesos negativos falla. En un grafo dirigido con A→B 2, A→C 3 y C→B −2, fija d[B] = 2 antes de saber que por C cuesta 1.`
    }
  });
})();

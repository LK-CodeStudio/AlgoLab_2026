const { assert, test } = require('./util');
const A = globalThis.Algo;

test('BFS, DFS and Dijkstra', () => {
  assert.equal(A.traverse(A.GRAPH, 'A', 'bfs').join(''), 'ABCDEGF');
  assert.equal(A.traverse(A.GRAPH, 'A', 'dfs').length, 7);
  // Cross-check against Bellman-Ford
  const d = Object.fromEntries(Object.keys(A.GRAPH.nodes).map(v => [v, v === 'A' ? 0 : Infinity]));
  for (let k = 0; k < 7; k++)
    for (const [u, v, w] of A.GRAPH.edges) {
      d[v] = Math.min(d[v], d[u] + w);
      d[u] = Math.min(d[u], d[v] + w);
    }
  assert.deepEqual(A.dijkstra(A.GRAPH, 'A').dist, d);
});

// Sample graph, neighbors and drawing shared by BFS, DFS and Dijkstra.
(function () {
  'use strict';
  const Algo = globalThis.Algo;

  const GRAPH = {
    nodes: { A: [60, 160], B: [190, 60], C: [190, 260], D: [340, 60], E: [340, 260], F: [470, 160], G: [340, 160] },
    edges: [['A', 'B', 4], ['A', 'C', 2], ['B', 'C', 1], ['B', 'D', 5], ['C', 'E', 10], ['C', 'G', 8], ['D', 'G', 2], ['D', 'F', 6], ['E', 'F', 3], ['G', 'E', 2]]
  };

  function neighbors(graph, u) {
    const out = [];
    for (const [a, b, w] of graph.edges) {
      if (a === u) out.push([b, w]);
      else if (b === u) out.push([a, w]);
    }
    return out.sort((p, q) => p[0].localeCompare(q[0]));
  }

  function graph(s) {
      const g = GRAPH;
      const inTree = (a, b) => s.tree.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
      return `<svg viewBox="0 0 530 320" style="max-width:640px;margin:auto">
        ${g.edges.map(([a, b, w]) => {
          const [x1, y1] = g.nodes[a], [x2, y2] = g.nodes[b];
          return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${inTree(a, b) ? '#8b4dff' : '#3a427f'}" stroke-width="${inTree(a, b) ? 5 : 2}"/>
            <text class="dim" x="${(x1 + x2) / 2 + 5}" y="${(y1 + y2) / 2 - 5}">${w}</text>`;
        }).join('')}
        ${Object.entries(g.nodes).map(([n, [x, y]]) => `<circle cx="${x}" cy="${y}" r="21" fill="${s.current === n ? '#c24dff' : s.visited.includes(n) ? '#1d7a4d' : '#222a60'}" stroke="#7d86d8"/>
          <text x="${x}" y="${y + 5}" text-anchor="middle">${n}</text>
          ${s.dist ? `<text class="dim" x="${x}" y="${y + 37}" text-anchor="middle">d = ${s.dist[n] === Infinity ? '∞' : s.dist[n]}</text>` : ''}`).join('')}
      </svg><div class="muted">${Object.entries(s.info).map(([k, v]) => `<p><b>${k}:</b> ${v}</p>`).join('')}</div>`;
    }

  const startOptions = Object.fromEntries(Object.keys(GRAPH.nodes).map(n => [n, n]));
  Object.assign(Algo, { GRAPH, neighbors, drawGraph: graph, startOptions });
})();

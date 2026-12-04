// BFS and DFS share the scheme: only the queue becomes a stack.
(function () {
  'use strict';
  const Algo = globalThis.Algo;
  const { neighbors } = Algo;

  // BFS and DFS share the scheme; only the queue (FIFO) becomes a stack (LIFO).
  function traverse(graph, start, kind, t) {
    const bfs = kind === 'bfs';
    const frontier = [[start, null]], visited = [], tree = [];
    const name = bfs ? 'Cola' : 'Pila';
    const emit = (line, msg, current) => t?.({
      line, msg, current, visited: visited.slice(), tree: tree.slice(),
      info: { [name]: frontier.map(f => f[0]).join(', ') || '∅', Recorrido: visited.join(' → ') || '∅' },
      stats: { visited: visited.length }
    });
    emit('home', `Se inicia en ${start}.`);
    while (frontier.length) {
      const [u, parent] = bfs ? frontier.shift() : frontier.pop();
      if (visited.includes(u)) continue;
      visited.push(u);
      if (parent) tree.push([parent, u]);
      emit('visit', `Se visita ${u}.`, u);
      const next = neighbors(graph, u).map(n => n[0]).filter(v => !visited.includes(v));
      if (!bfs) next.reverse();
      for (const v of next) {
        if (bfs && frontier.some(f => f[0] === v)) continue;
        frontier.push([v, u]);
        emit('add', `Se agrega ${v} a la ${name.toLowerCase()}.`, u);
      }
    }
    emit(null, 'Recorrido completo.');
    return visited;
  }

  Algo.traverse = traverse;
})();

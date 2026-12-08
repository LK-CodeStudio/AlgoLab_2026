// Binary search tree
(function () {
  'use strict';
  const Algo = globalThis.Algo;
  const { numbers, number } = AlgoLab.inputs;

  function traceBST(values, target) {
    const nodes = [], steps = [];
    let root = null, comparisons = 0;
    const emit = (line, msg, current, found) => steps.push({
      line, msg, current, found, root, nodes: nodes.map(n => ({ ...n })), stats: { comparisons, size: nodes.length }
    });
    emit(null, 'Árbol vacío.');
    const walk = (v, insert) => {
      let cur = root, parent = null;
      while (cur !== null) {
        comparisons++;
        const n = nodes[cur];
        emit('compare', `${v} frente a ${n.v}: ${v === n.v ? 'iguales' : v < n.v ? 'ir a la izquierda' : 'ir a la derecha'}.`, cur);
        if (v === n.v) return { cur, parent };
        parent = cur;
        cur = v < n.v ? n.left : n.right;
      }
      if (insert) {
        const id = nodes.push({ v, left: null, right: null }) - 1;
        if (parent === null) root = id;
        else if (v < nodes[parent].v) nodes[parent].left = id;
        else nodes[parent].right = id;
        emit('insert', `Se inserta ${v}.`, id);
      }
      return { cur: null, parent };
    };
    values.forEach(v => walk(v, true));
    if (Number.isFinite(target)) {
      const { cur } = walk(target, false);
      emit('result', cur === null ? `${target} no está en el árbol.` : `${target} encontrado.`, cur, cur !== null);
    }
    return steps;
  }

  Algo.traceBST = traceBST;

  function tree(s) {
      const pos = [];
      let order = 0, depth = 0;
      (function place(id, d) {
        if (id === null) return;
        place(s.nodes[id].left, d + 1);
        pos[id] = [order++, d];
        depth = Math.max(depth, d);
        place(s.nodes[id].right, d + 1);
      })(s.root, 0);
      const W = Math.max(500, order * 48), x = id => (pos[id][0] + 0.5) * W / order, y = id => 30 + pos[id][1] * 62;
      if (!order) return '<p class="muted">Árbol vacío</p>';
      const edges = s.nodes.flatMap((n, id) => [n.left, n.right].filter(c => c !== null)
        .map(c => `<line x1="${x(id)}" y1="${y(id)}" x2="${x(c)}" y2="${y(c)}" stroke="#3a427f" stroke-width="2"/>`));
      return `<svg viewBox="0 0 ${W} ${depth * 62 + 60}" style="max-width:${W}px;margin:auto">${edges.join('')}
        ${s.nodes.map((n, id) => `<circle cx="${x(id)}" cy="${y(id)}" r="20" fill="${id === s.current ? (s.found ? '#1d7a4d' : '#c24dff') : '#222a60'}" stroke="#7d86d8"/>
          <text x="${x(id)}" y="${y(id) + 5}" text-anchor="middle">${n.v}</text>`).join('')}</svg>`;
    }

  AlgoLab.register({
    id: 'bst',
    name: 'Árbol binario de búsqueda',
    cat: 'Estructuras',
    level: 'medium',
    desc: 'Inserción y búsqueda ordenada.',
    thumb: 'tree',
    input: { values: '50 30 70 20 40 60 80', target: '60' },
    labels: { values: 'Datos (separados por espacios)', target: 'Valor buscado' },
    random: true,
    parse: i => ({ values: numbers(i.values, 30), target: number(i.target) }),
    run: p => traceBST(p.values, p.target),
    stats: { comparisons: 'Comparaciones', size: 'Elementos' },
    code: [
      'actual ← raíz',
      ['mientras actual ≠ nulo: comparar x', 'compare'],
      '  bajar a la izquierda o a la derecha',
      ['insertar x como hoja', 'insert'],
      ['retornar el resultado', 'result']
    ],
    draw: tree,
    notes: {
      correctness: `Invariante: en cada nodo, el subárbol izquierdo tiene claves menores y el derecho mayores. La búsqueda descarta solo el subárbol donde la clave no puede estar; la inserción añade una hoja en el lugar al que llega esa búsqueda y conserva el invariante. Cada paso baja un nivel, así que termina. Las claves repetidas se ignoran.`,
      complexity: `Buscar o insertar: O(h), con h la altura. Si está equilibrado, O(log n); en el peor caso O(n). Memoria O(n).`,
      lowerBound: `Por comparaciones, buscar entre n claves exige Ω(log n) en el peor caso.`,
      error: `Insertar claves ya ordenadas produce una cadena. Los árboles balanceados o los splay (O(log n) amortizado) lo evitan.`
    }
  });
})();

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
      problem: `Entrada: una sucesión de claves numéricas v₁, …, v_r que se insertan en un árbol inicialmente vacío, y una clave x.
Sea K el conjunto de claves distintas insertadas y n = |K|.
Salida: un árbol binario de búsqueda que almacena K y la respuesta a «¿x ∈ K?».
Definición. Un árbol binario es de búsqueda (ABB) si en todo nodo con clave k las claves del subárbol izquierdo son < k y las del derecho son > k. La altura h es la máxima cantidad de aristas de la raíz a una hoja (h = −1 si está vacío).`,
      correctness: `Lema (búsqueda). Si x está en el árbol, está en el subárbol del nodo actual.
Demostración. Vale en la raíz. Si x < k, la propiedad de ABB excluye a x del nodo y de su subárbol derecho, así que solo puede estar en el izquierdo. El caso x > k es simétrico. ∎
Corolario. La búsqueda responde correctamente: si llega a un nodo con clave x, la encontró; si llega a nulo, x no está. Termina porque cada paso baja un nivel.
Teorema (inserción). insertar(x) produce un ABB con claves K ∪ {x}.
Demostración. Si x ∈ K, la búsqueda lo halla y no se modifica nada. Si no, x se cuelga como hoja donde la búsqueda encontró nulo. En cada ancestro, x quedó del lado que la propiedad exige, según la comparación hecha al bajar; los demás subárboles no cambian. ∎
Por inducción en r, tras todas las inserciones se tiene un ABB que almacena K.`,
      complexity: `Buscar o insertar visita los nodos de un camino desde la raíz: a lo sumo h+1 comparaciones de claves, O(h+1) tiempo.
Cotas de la altura: ⌈log₂(n+1)⌉−1 ≤ h ≤ n−1.
Peor caso: claves insertadas en orden creciente forman una cadena, h = n−1, y construirla cuesta 0 + 1 + … + (n−1) = Θ(n²).
Árbol equilibrado: h = Θ(log n). Si las n claves se insertan en orden aleatorio uniforme, la altura esperada es O(log n) (resultado clásico, citado).
Memoria: Θ(n); la versión iterativa usa O(1) auxiliar.`,
      lowerBound: `Teorema. En cualquier ABB con n claves, alguna búsqueda exitosa hace al menos ⌈log₂(n+1)⌉ comparaciones de clave.
Demostración. Un árbol binario en el que toda búsqueda visita a lo sumo t nodos tiene como máximo 1 + 2 + … + 2^(t−1) = 2^t−1 nodos. Por tanto n ≤ 2^t−1. ∎
Para cualquier estructura basada en comparaciones, el mismo argumento sobre su árbol de decisión da Ω(log n) por búsqueda. Un ABB balanceado alcanza la cota; este, sin balanceo, no.`,
      error: `Insertar claves ya ordenadas produce una cadena. Los árboles balanceados o los splay (O(log n) amortizado) lo evitan.`
    }
  });
})();

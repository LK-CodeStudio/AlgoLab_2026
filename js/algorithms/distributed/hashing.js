// Consistent hashing
(function () {
  'use strict';
  const Algo = globalThis.Algo, Art = globalThis.Art;
  const { codeBlock, notes } = AlgoLab.player;

  const RING = 65536; // m = 2^16

  // FNV-1a with a final mix, to spread short strings like "k1" well.
  function hash(s) {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
    h ^= h >>> 16; h = Math.imul(h, 0x85ebca6b);
    h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35);
    h ^= h >>> 16;
    return (h >>> 0) % RING;
  }

  function buildRing(nodes, replicas) {
    const ring = [];
    for (const n of nodes) for (let r = 0; r < replicas; r++) ring.push({ node: n, pos: hash(r ? `${n}#${r}` : n) });
    return ring.sort((a, b) => a.pos - b.pos || a.node.localeCompare(b.node));
  }

  // Clockwise successor using binary search.
  function successor(ring, h) {
    let lo = 0, hi = ring.length;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (ring[mid].pos < h) lo = mid + 1; else hi = mid;
    }
    return ring[lo % ring.length];
  }

  function assign(keys, nodes, replicas = 1) {
    const ring = buildRing(nodes, replicas), map = {};
    if (ring.length) for (const k of keys) map[k] = successor(ring, hash(k)).node;
    return map;
  }

  // Standard deviation of the load divided by the mean (0 = perfect balance).
  function imbalance(map, nodes) {
    const load = nodes.map(n => Object.values(map).filter(v => v === n).length);
    const mean = load.reduce((s, x) => s + x, 0) / nodes.length;
    if (!mean) return 0;
    return Math.sqrt(load.reduce((s, x) => s + (x - mean) ** 2, 0) / nodes.length) / mean;
  }

  Object.assign(Algo, { RING, hash, buildRing, successor, assign, imbalance });

  const COLORS = ['#8b4dff', '#22c3ee', '#f5b83d', '#22a565', '#e0446e', '#2e90fa', '#e879f9', '#a3e635'];
  const ringState = { nodes: ['A', 'B', 'C', 'D'], keys: 8, replicas: 1, previous: null, event: 'Estado inicial con 4 nodos.' };

  function view(root) {
    const st = ringState;
    const names = Array.from({ length: st.keys }, (_, i) => 'k' + (i + 1));
    const map = Algo.assign(names, st.nodes, st.replicas);
    const ring = Algo.buildRing(st.nodes, st.replicas);
    const moved = st.previous ? names.filter(k => st.previous[k] !== undefined && st.previous[k] !== map[k]) : [];
    const color = n => COLORS[(n.charCodeAt(0) - 65) % COLORS.length];
    const point = (pos, r) => { const a = pos / Algo.RING * 2 * Math.PI - Math.PI / 2; return [250 + r * Math.cos(a), 220 + r * Math.sin(a)]; };

    root.innerHTML = `<nav class="crumb"><a href="#algorithms">‹ Laboratorio</a> / <b>Hashing consistente</b></nav>
      <header class="page"><div>
        <h1>Hashing consistente</h1><p class="muted">Distribución de claves en sistemas distribuidos</p></div>${Art.servers()}</header>
      <div class="grid split"><div class="card"><h2>Anillo de hashing (m = 2¹⁶)</h2>
        <svg viewBox="0 0 500 440" style="max-width:600px;margin:auto"><circle cx="250" cy="220" r="115" fill="url(#gHalo)" opacity=".25"/><circle cx="250" cy="220" r="160" fill="none" stroke="url(#gLine)" stroke-width="4" filter="url(#glow)"/>
          ${ring.map(v => { const [x, y] = point(v.pos, 160), [tx, ty] = point(v.pos, 188);
            return `<circle cx="${x}" cy="${y}" r="${st.replicas > 3 ? 5 : 15}" fill="${color(v.node)}" stroke="#ffffffaa" stroke-width="${st.replicas > 3 ? 0 : 2}" filter="url(#glow)"><title>Nodo ${v.node} en ${v.pos}</title></circle>
              ${st.replicas > 3 ? '' : `<text x="${tx}" y="${ty + 4}" text-anchor="middle">${v.node}</text>`}`; }).join('')}
          ${names.map(k => { const h = Algo.hash(k), [x, y] = point(h, 130), [tx, ty] = point(h, 108);
            return `<circle cx="${x}" cy="${y}" r="5" fill="${color(map[k])}" stroke="${moved.includes(k) ? '#fff' : 'none'}" stroke-width="3"><title>${k}: hash ${h} → nodo ${map[k]}</title></circle>
              ${st.keys <= 16 ? `<text class="dim" x="${tx}" y="${ty + 4}" text-anchor="middle">${k}</text>` : ''}`; }).join('')}
          <text x="250" y="224" text-anchor="middle">sentido horario ↻</text></svg>
        <p class="muted">Cada clave pertenece al primer nodo que aparece en sentido horario. Borde blanco: clave reasignada.</p></div>
        <div class="stack-col">
          <div class="grid g2" style="margin:0">
            <div class="card stat"><b>${st.nodes.length}</b><span class="muted">Nodos</span></div>
            <div class="card stat"><b>${st.keys}</b><span class="muted">Claves</span></div>
            <div class="card stat"><b>${moved.length}</b><span class="muted">Reasignadas (${(moved.length / st.keys * 100).toFixed(1)} %)</span></div>
            <div class="card stat"><b>${Algo.imbalance(map, st.nodes).toFixed(2)}</b><span class="muted">Desbalance (desv. / media)</span></div>
          </div>
          <div class="card"><h2>Controles del experimento</h2><div class="row">
            <button class="primary" id="add" ${st.nodes.length >= 8 ? 'disabled' : ''}>+ Añadir nodo</button>
            <button id="remove" ${st.nodes.length <= 1 ? 'disabled' : ''}>− Eliminar nodo</button>
            <label>Claves<select id="nkeys">${[8, 16, 100, 1000].map(n => `<option ${n === st.keys ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
            <label>Nodos virtuales<select id="replicas">${[1, 3, 10, 100].map(n => `<option ${n === st.replicas ? 'selected' : ''}>${n}</option>`).join('')}</select></label>
          </div></div>
          <div class="card why"><h2>${Art.icon('bulb')} ¿Qué está ocurriendo?</h2><p>${st.event}</p>
            <p>${moved.length ? `Solo cambian de nodo ${moved.length} de ${st.keys} claves${moved.length <= 8 ? ` (${moved.join(', ')})` : ''}; el resto permanece donde estaba.` : 'Ninguna clave ha cambiado de nodo.'}</p>
            <p class="muted">Con hash(k) mod N, cambiar N movería la mayoría de las claves. Más nodos virtuales suelen equilibrar la carga.</p></div>
        </div></div>
      <div class="grid g2"><div class="card scroll"><h2>Distribución de claves</h2><table><tr><th>Nodo</th><th>Claves</th><th>Porcentaje</th></tr>
        ${st.nodes.map(n => { const mine = names.filter(k => map[k] === n);
          return `<tr><td><span class="key" style="background:${color(n)}"></span>${n}</td><td>${mine.length <= 16 ? mine.join(', ') || '—' : mine.length + ' claves'}</td><td>${(mine.length / st.keys * 100).toFixed(1)} %</td></tr>`; }).join('')}</table></div>
        <div class="card"><h2>Pseudocódigo — Asignación</h2>${codeBlock(['asignarClave(k):', '  h ← hash(k) mod 2^16', ['  n ← sucesor(h)   // búsqueda binaria', 'successor'], '  retornar n'], 'successor')}
          </div></div>${notes(AlgoLab.find('hashing'))}`;

    const change = (event, mutate) => { st.previous = map; mutate(); st.event = event; view(root); };
    root.querySelector('#add').onclick = () => {
      const name = [...'ABCDEFGH'].find(n => !st.nodes.includes(n));
      change(`Se añade el nodo ${name}.`, () => st.nodes.push(name));
    };
    root.querySelector('#remove').onclick = () => {
      const name = st.nodes[st.nodes.length - 1];
      change(`Se elimina el nodo ${name}.`, () => st.nodes.pop());
    };
    root.querySelector('#nkeys').onchange = e => { st.keys = +e.target.value; st.previous = null; st.event = 'Se cambió la cantidad de claves.'; view(root); };
    root.querySelector('#replicas').onchange = e => change(`Cada nodo tiene ahora ${e.target.value} posiciones en el anillo.`, () => { st.replicas = +e.target.value; });
  }

  AlgoLab.register({
    id: 'hashing',
    name: 'Hashing consistente',
    cat: 'Distribuidos',
    level: 'hard',
    desc: 'Distribución de claves en sistemas distribuidos.',
    thumb: 'ring',
    view,
    notes: {
      problem: `Sea M = 2¹⁶ y el anillo ℤ_M = {0, …, M−1} recorrido en sentido creciente (horario). Sean N un conjunto no vacío de nodos, K un conjunto de claves, r ≥ 1 el número de réplicas y h una función hash en ℤ_M.
Cada nodo a ∈ N ocupa los puntos h(a, 1), …, h(a, r). El conjunto de puntos se ordena por (posición, nombre del nodo).
Definición. El sucesor de una clave c es el primer punto de ese orden con posición ≥ h(c); si no existe, el primer punto del orden.
Salida: la asignación A : K → N, donde A(c) es el nodo del sucesor de c.
Propiedad deseada (monotonía): al pasar de N a N ∪ {b}, ninguna clave cambia entre dos nodos antiguos.`,
      correctness: `Lema (búsqueda binaria). sucesor devuelve el punto de la definición.
Demostración. Invariante sobre el anillo ordenado R de tamaño L: todas las posiciones en R[0..lo−1] son < h(c) y todas en R[hi..L−1] son ≥ h(c). Cada paso reduce hi−lo y conserva el invariante. Al terminar, lo = hi es el primer índice con posición ≥ h(c), o L si no hay; en ese caso lo mod L = 0. ∎
Teorema (monotonía). Sea A′ la asignación tras añadir b. Para toda clave c, A′(c) = A(c) o A′(c) = b.
Demostración. El nuevo conjunto de puntos contiene al anterior y conserva su orden relativo. El primer punto a partir de h(c) es el de antes o un punto de b situado delante. ∎
Corolario. Al eliminar b, solo cambian de nodo las claves c con A(c) = b: es el teorema leído al revés.`,
      complexity: `Sea L = r·|N| el número de puntos.
Construir el anillo: L cálculos de hash y ordenar, O(L log L).
Localizar una clave: O(log L) comparaciones, porque cada paso de la búsqueda binaria divide el intervalo a la mitad. Hay que sumar el cálculo de h, proporcional a la longitud de la clave.
Asignar todas: O(L log L + |K| log L). Memoria O(L + |K|).
La vista de la app reconstruye todo en cada cambio; el cálculo del desbalance cuesta O(|N|·|K|).`,
      lowerBound: `Teorema. Sea n = |N|. Si tras añadir b este debe recibir q claves, al menos q claves cambian de nodo; con reparto equitativo, q ≈ |K|/(n+1).
Demostración. Las q claves de b estaban antes en otro nodo, porque b no existía. ∎
Por monotonía, el anillo mueve exactamente las claves que recibe b: no hace movimientos superfluos.
Proposición. En el modelo ideal (posiciones uniformes e independientes, sin colisiones), la cantidad esperada de claves movidas es |K|/(n+1).
Demostración. Tras añadir b hay n+1 nodos cuyos puntos son intercambiables, así que cada uno recibe una clave dada con probabilidad 1/(n+1). Se suma sobre K. ∎
Es una igualdad en esperanza: una ejecución concreta puede estar desequilibrada.`,
      error: `Límite: con una sola réplica los arcos son muy desiguales; los nodos virtuales suelen repartir mejor. Con hash(k) mod N, al pasar de N a N+1 se mueve en esperanza una fracción N/(N+1) de las claves.`
    }
  });
})();

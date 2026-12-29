// Lecture 13: Maximum flow (Dinic)
(function () {
  'use strict';
  const { esc, node, line } = AlgoLab.ui;
  const { words, need } = AlgoLab.inputs;
  const { recorder } = AlgoLab;

  // ───── L13. Maximum flow: Dinic ─────
  // edges: [u, v, capacity]. Edge 2i is the original and 2i+1 its residual twin.
  function dinic(edges, s, t, broken = false) {
    const [steps, emit] = recorder(), stats = { flow: 0, phases: 0 };
    const names = [...new Set([s, ...edges.flatMap(e => [e[0], e[1]]), t])];
    const adj = Object.fromEntries(names.map(v => [v, []])), to = [], cap = [], distances = [];
    for (const [u, v, c] of edges) { adj[u].push(to.length); to.push(v); cap.push(c); adj[v].push(to.length); to.push(u); cap.push(0); }
    let level = {}, it = {};
    const snap = (ln, msg, path = []) => emit(ln, msg, { names, edges, flows: edges.map((_, i) => cap[2 * i + 1]), level: { ...level }, path: path.slice(), s, t }, stats);
    const push = (u, limit, path) => {
      if (u === t) return limit;
      while (it[u] < adj[u].length) {
        const e = adj[u][it[u]], v = to[e];
        if (cap[e] > 0 && level[v] === level[u] + 1) {
          path.push(e);
          const y = push(v, Math.min(limit, cap[e]), path);
          if (y > 0) { cap[e] -= y; cap[e ^ 1] += y; if (broken) it[u]++; return y; }
          path.pop();
        }
        it[u]++;
      }
      return 0;
    };
    snap('home', 'Red inicial: todas las aristas sin flujo.');
    for (;;) {
      level = { [s]: 0 };
      const queue = [s];
      for (let k = 0; k < queue.length; k++) for (const e of adj[queue[k]]) if (cap[e] > 0 && level[to[e]] === undefined) { level[to[e]] = level[queue[k]] + 1; queue.push(to[e]); }
      if (level[t] === undefined) break;
      stats.phases++;
      distances.push(level[t]);
      snap('levels', `Fase ${stats.phases}: BFS en la red residual. ${t} está a distancia ${level[t]}.`);
      it = Object.fromEntries(names.map(v => [v, 0]));
      for (;;) {
        const path = [], y = push(s, Infinity, path);
        if (!y) break;
        stats.flow += y;
        snap('augment', `Se envían ${y} unidades por ${[s, ...path.map(e => to[e])].join(' → ')}${path.some(e => e % 2) ? ' (deshaciendo flujo anterior)' : ''}.`, path);
      }
    }
    // Oracle: brute-force minimum cut.
    const others = names.filter(v => v !== s && v !== t);
    let cut = Infinity;
    for (let mask = 0; mask < 1 << others.length; mask++) {
      const side = new Set([s, ...others.filter((_, i) => mask >> i & 1)]);
      cut = Math.min(cut, edges.reduce((sum, [u, v, c]) => sum + (side.has(u) && !side.has(v) ? c : 0), 0));
    }
    const growing = distances.every((d, i) => !i || d > distances[i - 1]);
    snap('end', `${t} ya no es alcanzable. Flujo ${stats.flow}; corte mínimo por fuerza bruta: ${cut}. Distancias por fase: ${distances.join(', ') || '—'}${growing ? ' (estrictamente crecientes).' : ': ¡NO crecen siempre!'}`);
    return { steps, value: stats.flow, cut, distances };
  }

  globalThis.Algo.dinic = dinic;

  AlgoLab.register({
    id: 'dinic',
    name: 'Flujo máximo (Dinic)',
    cat: 'Curso',
    chapter: 13,
    desc: 'Enviar la mayor cantidad de flujo de s a t respetando las capacidades.',
    thumb: 'graph',
    input: { edges: 's-a:3 s-b:9 b-a:2 a-c:3 a-d:9 b-c:9 c-t:4 d-t:7', variant: 'ok' },
    labels: { edges: 'Aristas u-v:capacidad (fuente s, sumidero t)', variant: 'Versión' },
    options: { variant: { ok: 'Dinic', broken: 'Avanzar el puntero de más (error plantado)' } },
    parse: i => {
      const edges = words(i.edges).map(x => { const m = x.match(/^(\w{1,2})-(\w{1,2}):(\d{1,4})$/); need(m && m[1] !== m[2], `«${x}» no tiene la forma u-v:capacidad.`); return [m[1], m[2], +m[3]]; });
      const names = new Set(edges.flatMap(e => e.slice(0, 2)));
      need(edges.length <= 24 && names.size <= 12 && names.has('s') && names.has('t'), 'Máximo 24 aristas y 12 vértices, con una fuente s y un sumidero t.');
      return { edges, broken: i.variant === 'broken' };
    },
    run: p => dinic(p.edges, 's', 't', p.broken).steps,
    stats: { flow: 'Flujo', phases: 'Fases' },
    code: [
      'def construir_niveles(red, s):         # BFS: distancias en aristas residuales',
      '    nivel = {s: 0}; cola = [s]',
      '    for u in cola:',
      '        for e in ady[u]:',
      '            v = destino[e]',
      '            if cap[e] > 0 and v not in nivel:',
      '                nivel[v] = nivel[u] + 1; cola.append(v)',
      '    return nivel',
      'def empujar(u, limite):                # envía flujo por un camino de niveles',
      '    if u == t: return limite',
      '    while it[u] < len(ady[u]):',
      '        e = ady[u][it[u]]; v = destino[e]',
      '        if cap[e] > 0 and nivel[v] == nivel[u] + 1:',
      '            y = empujar(v, min(limite, cap[e]))',
      '            if y > 0:',
      '                cap[e] -= y; cap[e ^ 1] += y',
      '                if roto: it[u] += 1     # ERROR PLANTADO: e aún puede tener capacidad',
      '                return y                # Dinic correcto: el puntero no avanza',
      '        it[u] += 1                      # e ya no sirve en esta fase',
      '    return 0',
      ['def dinic(red, s, t):', 'home'],
      '    total = 0',
      '    while True:',
      ['        nivel = niveles(red, s)         # BFS en la red residual', 'levels'],
      '        if t not in nivel: break',
      '        it = {v: 0 for v in red}',
      ['        while (y := empujar(s, INF)) > 0: total += y', 'augment'],
      ['    return total', 'end']
    ],
    draw: s => {
      // Columns by distance from s in the original network (positions never change).
      const depth = { [s.s]: 0 }, queue = [s.s];
      for (let k = 0; k < queue.length; k++) for (const [u, v] of s.edges) if (u === queue[k] && depth[v] === undefined && v !== s.t) { depth[v] = depth[u] + 1; queue.push(v); }
      const last = Math.max(...Object.values(depth)) + 1, columns = {};
      s.names.forEach(v => { const c = v === s.t ? last : depth[v] ?? 1; (columns[c] ||= []).push(v); });
      const pos = {};
      Object.entries(columns).forEach(([c, list]) => list.forEach((v, i) => { pos[v] = [40 + c * 560 / last, (i + 1) * 340 / (list.length + 1) + (c % 2 ? 0 : 8)]; }));
      return `<svg viewBox="0 0 640 370">${s.edges.map(([u, v, c], i) => {
        const [x1, y1] = pos[u], [x2, y2] = pos[v], len = Math.hypot(x2 - x1, y2 - y1) || 1, ux = (x2 - x1) / len, uy = (y2 - y1) / len;
        const color = s.path.includes(2 * i) ? '#f5b83d' : s.path.includes(2 * i + 1) ? '#e0446e' : s.flows[i] === c ? '#8b4dff' : '#3a427f';
        const a = [x1 + ux * 20 - uy * 3, y1 + uy * 20 + ux * 3], b = [x2 - ux * 22 - uy * 3, y2 - uy * 22 + ux * 3];
        return `${line(a, b, color, s.path.includes(2 * i) || s.path.includes(2 * i + 1) ? 4 : 2)}
          <polygon fill="${color}" points="${b} ${b[0] - ux * 10 - uy * 5},${b[1] - uy * 10 + ux * 5} ${b[0] - ux * 10 + uy * 5},${b[1] - uy * 10 - ux * 5}"/>
          <text x="${a[0] + (b[0] - a[0]) * .38}" y="${a[1] + (b[1] - a[1]) * .38 - 5}" text-anchor="middle">${s.flows[i]}/${c}</text>`;
      }).join('')}
        ${s.names.map(v => node(...pos[v], esc(v), v === s.s || v === s.t ? '#2563b8' : '#222a60', s.level[v] === undefined ? '' : 'nivel ' + s.level[v])).join('')}</svg>
        <p class="muted">flujo/capacidad. Amarillo: camino de aumento. Rojo: flujo que se deshace. Violeta: saturada.</p>`;
    },
    notes: {
      problem: `Entrada: una red (V, E, c, s, t): grafo dirigido, capacidades c(e) ∈ ℕ, fuente s y sumidero t ≠ s.
Definición. Un flujo es f : E → ℝ con 0 ≤ f(e) ≤ c(e) y, para todo v ≠ s,t, flujo entrante = flujo saliente. Su valor |f| es el flujo neto que sale de s.
Salida: un flujo de valor máximo.
Red residual: cada arista e = (u,v) aporta el arco (u,v) con capacidad c(e)−f(e) y el arco inverso (v,u) con capacidad f(e). Un corte es S ⊆ V con s ∈ S y t ∉ S; su capacidad c(S) es la suma de c(e) sobre las aristas que salen de S.`,
      correctness: `Lema 1. Aumentar en y ≤ (mínima capacidad residual) a lo largo de un camino residual s–t produce un flujo de valor |f|+y.
Demostración. La elección de y respeta 0 ≤ f ≤ c. En cada vértice interior entran y y salen y unidades netas; en s el neto saliente crece en y. ∎
Lema 2. Para todo flujo f y corte S: |f| ≤ c(S).
Demostración. Sumando la conservación sobre S, |f| = f(salientes de S) − f(entrantes a S) ≤ c(S) − 0. ∎
Lema 3. Si t no es alcanzable en la residual, f es máximo.
Demostración. Sea S el conjunto alcanzable desde s. Las aristas que salen de S están saturadas y las que entran tienen flujo 0, así que |f| = c(S). Por el Lema 2, ningún flujo lo supera. ∎
Fases. nivel(v) es la distancia BFS desde s en la residual al empezar la fase. Un arco es admisible si tiene capacidad > 0 y nivel(cabeza) = nivel(cola)+1.
Lema 4. Al terminar una fase no queda ningún camino s–t formado por arcos admisibles (flujo bloqueante).
Demostración. Durante la fase los arcos admisibles solo pierden capacidad: los aumentos crean capacidad en los inversos, que bajan un nivel y no son admisibles. Se avanza el puntero it[u] solo si el arco está saturado, no sube de nivel, o desde su cabeza no hay camino admisible a t; ninguna de las tres cosas puede revertirse en la fase. La fase acaba cuando s agota su lista. ∎
Lema 5 (distancia). nivel(t) crece estrictamente de una fase a la siguiente.
Demostración. Sea d = nivel(t). Tras la fase, cada arco residual (u,v) entre vértices alcanzables existía al inicio, con nivel(v) ≤ nivel(u)+1, o es el inverso de un arco admisible, con nivel(v) = nivel(u)−1. Los vértices antes inalcanzables lo siguen siendo, porque ningún aumento los tocó. Luego todo camino s–t tiene longitud ≥ d, y solo mide d si todos sus arcos suben un nivel, es decir, si eran admisibles al inicio y conservan capacidad. El Lema 4 lo impide. ∎
Teorema. Dinic termina y devuelve un flujo máximo.
Demostración. Por el Lema 5 hay a lo sumo |V|−1 fases; cada una es finita porque cada aumento entero sube |f| y |f| está acotado. Al parar, t no es alcanzable: se aplica el Lema 3. ∎
Corolario (flujo máximo, corte mínimo): máx |f| = mín c(S), y con capacidades enteras el flujo hallado es entero.`,
      complexity: `Sean V = |V| y E = |E|, con E ≥ V−1.
BFS: O(V+E) por fase.
Aumentos: cada uno satura el arco cuello de botella, que no recupera capacidad en la fase; hay a lo sumo E arcos admisibles, luego ≤ E aumentos.
Trabajo de empujar: cada camino exitoso tiene menos de V arcos, O(VE) en total; cada intento fallido avanza un puntero, y los punteros suman a lo sumo 2E avances.
Teorema. Una fase cuesta O(VE) y el algoritmo O(V²E).
Demostración. O(V+E) + O(VE) + O(E) = O(VE), por a lo sumo V−1 fases. ∎
Memoria O(V+E). El corte por fuerza bruta, O(2^V·E), y las copias de la traza son de la app.`,
      lowerBound: `Teorema. Hallar el valor del flujo máximo requiere Ω(E) lecturas en el peor caso.
Demostración. Considérese s → aᵢ (capacidad M), aᵢ → bⱼ (capacidad 1) y bⱼ → t (capacidad M), con M grande. El flujo máximo es la cantidad de aristas intermedias. Si no se lee la capacidad de una de ellas, el adversario la cambia a 0: la respuesta correcta baja en 1 sin alterar lo leído. ∎
Con los V vértices por inicializar, Ω(V+E). Dinic no alcanza esa cota: existen algoritmos de tiempo casi lineal (Chen, Kyng, Liu, Peng, Probst Gutenberg y Sachdeva, 2022; citado).`,
      error: `Avanzar el puntero tras un empuje descarta aristas que aún tienen capacidad: la fase ya no es bloqueante. El valor final sigue siendo correcto, pero falla el lema de la distancia. Prueba s-a:4 a-b:2 a-c:2 b-d:1 b-e:1 c-d:1 c-e:1 d-t:2 e-t:2: Dinic usa 1 fase y la variante 4, todas a distancia 4.`
    }
  });
})();

// Lecture 18: 3-SAT ≤ₚ Independent set
(function () {
  'use strict';
  const { node, line } = AlgoLab.ui;
  const { words, need } = AlgoLab.inputs;
  const { recorder } = AlgoLab;

  // ───── L18. 3-SAT ≤p independent set ─────
  // phi: clauses of three integers; x_i is i and ¬x_i is -i.
  function reduceSAT(phi, naive = false) {
    const [steps, emit] = recorder(), stats = { vertices: 0, edges: 0 };
    const literal = l => (l < 0 ? '¬x' : 'x') + Math.abs(l);
    const V = [], E = [];
    let chosen = [];
    const snap = (ln, msg) => emit(ln, msg, { V: V.slice(), E: E.slice(), chosen: chosen.slice(), literal }, stats);
    const link = (a, b) => { if (a !== b && !E.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) { E.push([a, b]); stats.edges++; } };
    const add = (l, j) => { V.push({ l, j }); stats.vertices++; return V.length - 1; };
    phi.forEach((clause, j) => {
      const ids = clause.map(l => {
        if (naive) { const k = V.findIndex(v => v.l === l); return k < 0 ? add(l, j) : k; }
        return add(l, j);
      });
      ids.forEach((a, i) => ids.slice(i + 1).forEach(b => link(a, b)));
      snap(naive ? 'naive' : 'triangle', `Cláusula ${j + 1}: (${clause.map(literal).join(' ∨ ')}). Sus vértices forman un triángulo.`);
    });
    V.forEach((u, a) => V.slice(a + 1).forEach((v, d) => { if (u.l === -v.l) { link(a, a + 1 + d); snap('conflict', `Arista de conflicto entre ${literal(u.l)} y ${literal(v.l)}.`); } }));
    const adjacent = (a, b) => E.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
    const search = (from, set) => {
      if (set.length === phi.length) return set;
      for (let v = from; v < V.length; v++) if (set.every(u => !adjacent(u, v))) { const r = search(v + 1, [...set, v]); if (r) return r; }
      return null;
    };
    const found = search(0, []);
    chosen = found || [];
    snap('search', found ? `Hay un conjunto independiente de tamaño ${phi.length}: ${found.map(v => literal(V[v].l)).join(', ')}.` : `No existe un conjunto independiente de tamaño ${phi.length}.`);
    // Oracle: try every assignment.
    const vars = [...new Set(phi.flat().map(Math.abs))].sort((a, b) => a - b);
    let model = null;
    for (let mask = 0; mask < 1 << vars.length && !model; mask++) {
      const a = Object.fromEntries(vars.map((x, i) => [x, !!(mask >> i & 1)]));
      if (phi.every(c => c.some(l => a[Math.abs(l)] === l > 0))) model = a;
    }
    const assignment = found && Object.fromEntries(vars.map(x => [x, found.some(v => V[v].l === x)]));
    const agree = !!found === !!model;
    snap('verify', `${found ? `Asignación leída del conjunto: ${vars.map(x => `x${x}=${assignment[x] ? 'V' : 'F'}`).join(', ')}. ` : ''}La fórmula ${model ? 'ES' : 'NO es'} satisfacible según la fuerza bruta. ${agree ? 'La reducción responde bien.' : '¡La reducción se equivoca!'}`);
    return { steps, found: !!found, satisfiable: !!model, assignment };
  }

  globalThis.Algo.reduceSAT = reduceSAT;

  AlgoLab.register({
    id: 'sat',
    name: '3-SAT ≤ₚ Conjunto independiente',
    cat: 'Curso',
    chapter: 18,
    desc: 'Transformar una fórmula 3-CNF con m cláusulas en un grafo que tiene un independiente de tamaño m si y solo si la fórmula es satisfacible.',
    thumb: 'transform',
    input: { phi: '1 -2 3 / -1 2 3 / -1 -2 -3', variant: 'ok' },
    labels: { phi: 'Cláusulas de 3 literales separadas por «/» (-2 es ¬x2)', variant: 'Construcción' },
    options: { variant: { ok: 'Un vértice por aparición', naive: 'Un vértice por literal (intento fallido)' } },
    parse: i => {
      const phi = String(i.phi).split('/').map(c => words(c).map(Number));
      need(phi.length >= 1 && phi.length <= 8 && phi.every(c => c.length === 3 && c.every(l => Number.isInteger(l) && l !== 0 && Math.abs(l) <= 8) && new Set(c.map(Math.abs)).size === 3), 'De 1 a 8 cláusulas, cada una con 3 literales de variables distintas (1 a 8).');
      return { phi, naive: i.variant === 'naive' };
    },
    run: p => reduceSAT(p.phi, p.naive).steps,
    stats: { vertices: 'Vértices', edges: 'Aristas' },
    code: [
      'def reducir_a_independiente(phi):',
      '    V, E = [], []',
      '    for j, clausula in enumerate(phi):',
      '        T = []',
      '        for l in clausula:',
      ['            if un_vertice_por_literal and l in V: T.append(V[l])    # variante', 'naive'],
      '            else: T.append(nuevo_vertice(literal=l, clausula=j))',
      ['        E += pares(T)                              # triángulo completo', 'triangle'],
      '    for u, v in pares(V):',
      ['        if u.literal == -v.literal: E += [(u, v)]  # conflicto', 'conflict'],
      '    return V, E, len(phi)',
      'def independiente(desde, S):               # fuerza bruta',
      '    if len(S) == m: return S',
      '    for v in V[desde:]:',
      '        if not any(adyacentes(u, v) for u in S):',
      '            R = independiente(v + 1, S + [v])',
      '            if R is not None: return R',
      '    return None',
      ['S = independiente(0, [])', 'search'],
      'sat = any(satisface(a, phi) for a in asignaciones(phi))       # oráculo',
      ['if S is not None:', 'verify'],
      '    for x in variables(phi):',
      '        a[x] = True if (x in literales(S)) else False',
      '    # Literales negativos hacen a[|l|] = False'
    ],
    draw: s => {
      const n = s.V.length, clauses = [...new Set(s.V.map(v => v.j))], cols = Math.min(4, clauses.length);
      const pos = s.V.map((v, i) => {
        const c = clauses.indexOf(v.j), mine = s.V.map((u, k) => u.j === v.j ? k : -1).filter(k => k >= 0), at = mine.indexOf(i);
        const angle = at / Math.max(3, mine.length) * 2 * Math.PI - Math.PI / 2;
        return [(c % cols + .5) * 640 / cols + 52 * Math.cos(angle), 100 + Math.floor(c / cols) * 180 + 52 * Math.sin(angle) + (c % 2) * 24];
      });
      return `<svg viewBox="0 0 640 ${Math.ceil(clauses.length / cols) * 180 + 40}">${s.E.map(([a, b]) => line(pos[a], pos[b], s.V[a].l === -s.V[b].l ? '#e0446e' : '#8b4dff', 2)).join('')}
        ${s.V.map((v, i) => node(...pos[i], s.literal(v.l), s.chosen.includes(i) ? '#1d7a4d' : '#222a60')).join('')}</svg>
        <p class="muted">${n} vértices. Violeta: misma cláusula. Rojo: conflicto x / ¬x. Verde: conjunto independiente.</p>`;
    },
    notes: {
      correctness: `Se prueba que φ es satisfacible si y solo si G tiene un conjunto independiente de tamaño m.
Ida: con una asignación que satisface φ, se toma en cada cláusula una aparición de un literal verdadero. Hay a lo sumo una por triángulo y nunca x junto a ¬x: es independiente.
Vuelta: un independiente S de tamaño m toma exactamente un vértice de cada triángulo y no contiene x y ¬x a la vez. Haciendo verdaderos los literales de S (el resto, arbitrario), cada cláusula queda satisfecha.`,
      complexity: `3m vértices, 3m aristas de triángulos y a lo sumo C(3m, 2) en total: la construcción es O(m²), polinomial. Decidir el independiente y el oráculo de la app usan fuerza bruta exponencial; no forman parte de la reducción.`,
      lowerBound: `Como 3-SAT es NP-completo (Cook-Levin) y la reducción es polinomial, Conjunto Independiente es NP-duro; además está en NP, porque un conjunto se verifica en tiempo polinomial. Es NP-completo: no tiene algoritmo polinomial salvo que P = NP.`,
      error: `Con un vértice por literal, la fórmula 1 2 3 / 1 2 -3 es satisfacible, pero sus cuatro vértices son adyacentes dos a dos y no hay independiente de tamaño 2. Un mismo literal debe poder ser testigo de varias cláusulas: por eso hay un vértice por aparición.`
    }
  });
})();

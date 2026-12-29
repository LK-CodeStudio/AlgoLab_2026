// Lecture 11: Independent set on a tree (DP)
(function () {
  'use strict';
  const { node, line } = AlgoLab.ui;
  const { words, need } = AlgoLab.inputs;
  const { recorder } = AlgoLab;

  // ───── L11. Maximum-weight independent set on a tree ─────
  function treeMIS(weights, parents, greedy = false) {
    const [steps, emit] = recorder(), stats = { total: 0 };
    const n = weights.length, children = weights.map(() => []), take = Array(n).fill(null), skip = Array(n).fill(null), chosen = [];
    parents.forEach((p, i) => children[p].push(i + 1));
    const snap = (ln, msg, current = null) => emit(ln, msg, { weights, parents, take: take.slice(), skip: skip.slice(), chosen: chosen.slice(), current }, stats);
    const solve = v => {
      children[v].forEach(solve);
      take[v] = weights[v] + children[v].reduce((s, c) => s + skip[c], 0);
      skip[v] = children[v].reduce((s, c) => s + Math.max(take[c], skip[c]), 0);
      snap('compute', `Vértice ${v + 1}: tomarlo vale ${take[v]}, no tomarlo vale ${skip[v]}.`, v);
    };
    const build = (v, parentTaken) => {
      const use = !parentTaken && take[v] > skip[v];
      if (use) { chosen.push(v); stats.total += weights[v]; }
      snap('rebuild', `Reconstrucción: ${use ? 'se toma' : 'no se toma'} el vértice ${v + 1}.`, v);
      children[v].forEach(c => build(c, use));
    };
    solve(0);
    const optimum = Math.max(take[0], skip[0]);
    if (!greedy) build(0, false);
    else {
      const blocked = new Set();
      [...weights.keys()].sort((a, b) => weights[b] - weights[a]).forEach(v => {
        if (blocked.has(v)) return;
        chosen.push(v); stats.total += weights[v];
        [v, ...children[v], parents[v - 1]].forEach(u => blocked.add(u));
        snap('greedy', `Variante golosa: se toma ${v + 1} (peso ${weights[v]}) y se bloquean sus vecinos.`, v);
      });
    }
    snap('end', `Peso obtenido: ${stats.total}. Óptimo: ${optimum}. ${stats.total === optimum ? 'Coinciden.' : '¡La variante NO es óptima!'}`);
    return { steps, result: stats.total, optimum, chosen };
  }

  globalThis.Algo.treeMIS = treeMIS;

  AlgoLab.register({
    id: 'tree',
    name: 'Conjunto independiente en un árbol (DP)',
    cat: 'Curso',
    chapter: 11,
    desc: 'Elegir vértices no adyacentes de un árbol maximizando la suma de pesos.',
    thumb: 'tree',
    input: { weights: '4 9 3 5 6 4 2', parents: '1 1 2 2 3 3', variant: 'dp' },
    labels: { weights: 'Pesos de los vértices 1..n', parents: 'Padre de los vértices 2..n', variant: 'Método' },
    options: { variant: { dp: 'Programación dinámica', greedy: 'Goloso por mayor peso (variante)' } },
    parse: i => {
      const weights = words(i.weights).map(Number), parents = words(i.parents).map(p => p - 1);
      need(weights.length >= 1 && weights.length <= 15 && weights.every(w => w >= 0), 'Escribe de 1 a 15 pesos no negativos.');
      need(parents.length === weights.length - 1 && parents.every((p, k) => Number.isInteger(p) && p >= 0 && p <= k), 'Da un padre por cada vértice 2..n, siempre con número menor que el hijo.');
      return { weights, parents, greedy: i.variant === 'greedy' };
    },
    run: p => treeMIS(p.weights, p.parents, p.greedy).steps,
    stats: { total: 'Peso elegido' },
    code: [
      'def resolver(v):',
      '    for h in hijos[v]: resolver(h)',
      '    toma[v] = w[v] + sum(deja[h] for h in hijos[v])',
      ['    deja[v] = sum(max(toma[h], deja[h]) for h in hijos[v])', 'compute'],
      'def reconstruir(v, padre_tomado):                 # construye la solución óptima',
      '    usar = not padre_tomado and toma[v] > deja[v]',
      ['    if usar: S.add(v)', 'rebuild'],
      '    for h in hijos[v]: reconstruir(h, usar)',
      'resolver(raíz)',
      'S = set()',
      'if not goloso: reconstruir(raíz, False)',
      'else:                                  # variante',
      '    for v in ordenados_por_peso_desc(V):',
      '        if v not in bloqueados:',
      ['            S.add(v); bloqueados |= {v} | vecinos(v)', 'greedy'],
      ['return sum(w[v] for v in S)            # óptimo: max(toma[raíz], deja[raíz])', 'end']
    ],
    draw: s => {
      const kids = s.weights.map(() => []), pos = [];
      s.parents.forEach((p, i) => kids[p].push(i + 1));
      let leaves = 0, deep = 0;
      (function place(v, d) {
        deep = Math.max(deep, d);
        kids[v].forEach(c => place(c, d + 1));
        pos[v] = [kids[v].length ? kids[v].reduce((a, c) => a + pos[c][0], 0) / kids[v].length : 45 + 90 * leaves++, 30 + d * 80];
      })(0, 0);
      const W = Math.max(500, leaves * 90);
      return `<svg viewBox="0 0 ${W} ${deep * 80 + 80}" style="max-width:${W}px;margin:auto">${s.parents.map((p, i) => line(pos[p], pos[i + 1])).join('')}
        ${s.weights.map((w, v) => node(pos[v][0], pos[v][1], `${v + 1}:${w}`, s.chosen.includes(v) ? '#1d7a4d' : s.current === v ? '#c24dff' : '#222a60', s.take[v] === null ? '' : `${s.take[v]} / ${s.skip[v]}`)).join('')}</svg>
        <p class="muted">Dentro: vértice:peso. Debajo: valor si se toma / si no se toma.</p>`;
    },
    notes: {
      problem: `Entrada: un árbol T = (V,E) de n ≥ 1 vértices con raíz ρ y pesos w : V → ℝ, w ≥ 0.
Definición. I ⊆ V es independiente si no contiene los dos extremos de ninguna arista.
Salida: un conjunto independiente I que maximiza w(I) = Σ_{v∈I} w(v).
Notación: T_v es el subárbol con raíz v; H(v) son los hijos de v.`,
      correctness: `Definiciones. toma(v) = máximo peso de un independiente de T_v que contiene a v; deja(v) = máximo peso de uno que no lo contiene.
Teorema 1. toma(v) = w(v) + Σ_{h∈H(v)} deja(h), y deja(v) = Σ_{h∈H(v)} máx(toma(h), deja(h)).
Demostración. Inducción en la altura de T_v. En una hoja, toma = w(v) y deja = 0. En general, las aristas de T_v son las de los T_h y las {v,h}. Un independiente de T_v es la unión de sus partes en cada T_h, más quizá v, y no hay aristas entre subárboles distintos. Si contiene a v, ningún hijo puede estar y cada parte es un independiente de T_h sin h, elegible por separado: se suman los deja(h). Si no contiene a v, cada parte es libre: se suman los máximos. ∎
Teorema 2. reconstruir(ρ, falso) devuelve un independiente de peso máx(toma(ρ), deja(ρ)), que es el óptimo.
Demostración. Afirmación: reconstruir(v, t) produce un independiente óptimo de T_v, con la restricción de excluir v si t es verdadero. Inducción en la altura. Si t es falso y toma(v) > deja(v), se toma v y cada hijo se resuelve con t verdadero, alcanzando w(v) + Σ deja(h) = toma(v). En otro caso no se toma v y cada hijo se resuelve con t falso, alcanzando Σ máx(toma(h), deja(h)) = deja(v), que es el óptimo permitido. La independencia se respeta porque un hijo de un vértice tomado nunca se toma. ∎
La terminación es inmediata: cada llamada baja en el árbol.`,
      complexity: `Cada vértice se resuelve una vez y se reconstruye una vez, y cada arista interviene un número constante de veces:
Σ_v O(1 + |H(v)|) = O(n + (n−1)) = Θ(n).
Memoria Θ(n) para las tablas y O(altura) de pila, que es O(n) en el peor caso.
La traza de la app copia las tablas en cada paso y cuesta Θ(n²).`,
      lowerBound: `Teorema. Para todo n ≥ 2, un algoritmo determinista correcto necesita leer los n pesos en el peor caso: Ω(n).
Demostración (adversario). El árbol es una estrella con centro ρ y n−1 hojas. El adversario responde 1 al leer una hoja y n−1.5 al leer el centro. Supóngase que el algoritmo termina sin leer algún peso; se muestran dos entradas compatibles con lo leído cuyos óptimos son únicos y distintos.
Si falta una hoja u: con w(u) = 1 el óptimo son las hojas (n−1 > n−1.5); con w(u) = 0 es el centro (n−1.5 > n−2).
Si falta el centro: con w(ρ) = n−1.5 el óptimo son las hojas; con w(ρ) = n es el centro.
El algoritmo devuelve lo mismo en las dos, así que falla en una. ∎
La programación dinámica alcanza Θ(n) y es óptima.`,
      error: `El goloso por mayor peso falla con pesos 3 2 2 y padres 1 1: toma la raíz (3), pero las dos hojas suman 4.`
    }
  });
})();

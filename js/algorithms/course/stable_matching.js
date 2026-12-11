// Lecture 3: Stable matching (Gale-Shapley)
(function () {
  'use strict';
  const { table } = AlgoLab.ui;
  const { words, need } = AlgoLab.inputs;
  const { recorder } = AlgoLab;

  // ───── L3. Stable matching (Gale-Shapley) ─────
  function galeShapley(prefA, prefB) {
    const [steps, emit] = recorder(), stats = { proposals: 0 };
    const n = prefA.length, next = Array(n).fill(0), partner = Array(n).fill(null), free = [...Array(n).keys()];
    const snap = (ln, msg, a = null, b = null) => emit(ln, msg, { partner: partner.slice(), next: next.slice(), free: free.slice(), a, b }, stats);
    snap('home', 'Todos los proponentes están libres.');
    while (free.length) {
      const a = free.shift(), b = prefA[a][next[a]++];
      stats.proposals++;
      snap('propose', `a${a + 1} propone a b${b + 1}.`, a, b);
      const current = partner[b];
      if (current === null) { partner[b] = a; snap('free', `b${b + 1} estaba libre y acepta.`, a, b); }
      else if (prefB[b].indexOf(a) < prefB[b].indexOf(current)) { partner[b] = a; free.push(current); snap('replace', `b${b + 1} prefiere a a${a + 1}: a${current + 1} queda libre.`, a, b); }
      else { free.push(a); snap('reject', `b${b + 1} prefiere seguir con a${current + 1}: rechaza.`, a, b); }
    }
    snap('end', 'No quedan proponentes libres: emparejamiento terminado.');
    return { steps, partner };
  }

  globalThis.Algo.galeShapley = galeShapley;

  AlgoLab.register({
    id: 'stable-matching',
    name: 'Emparejamiento estable (Gale-Shapley)',
    cat: 'Curso',
    chapter: 3,
    desc: 'Emparejar dos grupos de n sin pares que se prefieran entre sí.',
    thumb: 'transform',
    input: { a: '1 2 3 / 2 1 3 / 1 2 3', b: '2 1 3 / 1 2 3 / 1 2 3' },
    labels: { a: 'Preferencias de a1 / a2 / …', b: 'Preferencias de b1 / b2 / …' },
    parse: i => {
      const read = s => String(s).split('/').map(r => words(r).map(v => v - 1));
      const a = read(i.a), b = read(i.b), n = a.length;
      need(n >= 2 && n <= 6 && b.length === n && [...a, ...b].every(r => r.length === n && [...Array(n).keys()].every(k => r.includes(k))), 'Cada lista debe ordenar los números 1..n (n de 2 a 6), separando listas con «/».');
      return { a, b };
    },
    run: p => galeShapley(p.a, p.b).steps,
    stats: { proposals: 'Propuestas' },
    code: [
      'def gale_shapley(pref_a, pref_b):',
      ['    libres = deque(range(n))', 'home'],
      '    while libres:',
      '        a = libres.popleft()',
      ['        b = pref_a[a][siguiente[a]]; siguiente[a] += 1', 'propose'],
      '        if pareja[b] is None:',
      ['            pareja[b] = a', 'free'],
      '        elif rango[b][a] < rango[b][pareja[b]]:',
      ['            libres.append(pareja[b]); pareja[b] = a', 'replace'],
      '        else:',
      ['            libres.append(a)', 'reject'],
      ['    return pareja', 'end']
    ],
    draw: (s, p) => `${table(['Proponente', 'Preferencias', 'Pareja'], p.a.map((r, a) => { const b = s.partner.indexOf(a);
      return [`a${a + 1}`, r.map((x, k) => `<span style="${s.a === a && s.b === x ? 'color:var(--amber);font-weight:700' : k < s.next[a] ? 'opacity:.45' : ''}">b${x + 1}</span>`).join(' › '), b < 0 ? 'libre' : 'b' + (b + 1)]; }))}
      ${table(['Receptor', 'Preferencias', 'Pareja'], p.b.map((r, b) => [`b${b + 1}`, r.map(x => 'a' + (x + 1)).join(' › '), s.partner[b] === null ? 'libre' : 'a' + (s.partner[b] + 1)]))}
      <p class="muted">Cola de libres: ${s.free.map(a => 'a' + (a + 1)).join(', ') || '∅'}</p>`,
    notes: {
      correctness: `Terminación: cada iteración hace una propuesta nueva (nadie repite destinatario), así que hay a lo sumo n².
Perfecto: un receptor que recibe una propuesta queda emparejado para siempre. Si un proponente libre hubiera agotado su lista, los n receptores estarían emparejados con n proponentes distintos, contradicción.
Estabilidad: supongamos que (a, b) bloquea. Como a prefiere b a su pareja final, ya le propuso, y b lo rechazó o lo dejó por alguien mejor. Las parejas de b solo mejoran, así que b prefiere su pareja final a a. Contradicción.`,
      complexity: `A lo sumo n(n−1)+1 propuestas. Con la tabla rango, construida en Θ(n²), cada propuesta cuesta O(1) (versión de Python; la traza de la app usa búsqueda lineal). Total Θ(n²) en el peor caso, contando la tabla; memoria Θ(n²).`,
      lowerBound: `Todo algoritmo que halle un emparejamiento estable debe consultar Ω(n²) entradas de las listas en el peor caso (Ng y Hirschberg, 1990; resultado citado, no demostrado aquí). Gale-Shapley es por tanto óptimo.`,
      error: `Límite, no error: el resultado favorece a quien propone. Con a = «1 2 / 2 1» y b = «2 1 / 1 2», si propone el grupo a se obtiene a1–b1, a2–b2. Intercambiando los dos campos (propone b) se obtiene b1–a2, b2–a1. Ambos son estables.`
    }
  });
})();

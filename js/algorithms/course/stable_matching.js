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
    input: { a: '1 2 3 / 1 2 3 / 1 2 3', b: '2 1 3 / 1 2 3 / 1 2 3' },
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
      problem: `Entrada: dos conjuntos disjuntos A (proponentes) y B (receptores), con |A| = |B| = n, y para cada persona un orden total estricto de preferencia sobre el otro conjunto.
Definiciones. Un emparejamiento perfecto es una biyección μ : A → B. Un par (a,b) lo bloquea si b ≠ μ(a), a prefiere b a μ(a) y b prefiere a a μ⁻¹(b). μ es estable si ningún par lo bloquea.
Salida: un emparejamiento perfecto y estable.`,
      correctness: `Lema 1. Una vez que un receptor recibe una propuesta, queda emparejado hasta el final, y sus parejas sucesivas son cada vez mejores para él.
Demostración. Acepta la primera y solo cambia cuando prefiere al nuevo proponente. ∎
Lema 2 (terminación). Hay a lo sumo n² iteraciones y un proponente libre siempre tiene a quién proponer.
Demostración. Cada iteración es una propuesta nueva, porque siguiente[a] solo crece. Si un a libre hubiera agotado su lista, los n receptores habrían recibido propuesta y, por el Lema 1, estarían emparejados con n proponentes distintos de a: imposible, pues solo quedan n−1. ∎
Teorema 1. La salida es un emparejamiento perfecto y estable.
Demostración. Al terminar no hay proponentes libres y las parejas son siempre disjuntas: es perfecto. Si (a,b) bloqueara, como a prefiere b a μ(a) y propone en orden, ya habría propuesto a b. b lo rechazó o lo abandonó por alguien mejor y, por el Lema 1, prefiere μ⁻¹(b) a a. Contradicción. ∎
Definición. b es alcanzable para a si algún emparejamiento estable los une.
Teorema 2 (óptimo para quien propone). Cada a recibe su mejor pareja alcanzable, sin importar el orden de la cola.
Demostración. Supongamos que no, y considérese el primer momento en que un receptor b rechaza (o abandona) a un a para quien es alcanzable. b se queda con a′, a quien prefiere a a. Sea μ′ estable con μ′(a) = b y sea b′ = μ′(a′). Como fue el primer rechazo de una pareja alcanzable, a′ no ha sido rechazado por b′, así que prefiere b a b′. Entonces (a′,b) bloquea μ′. Contradicción. ∎`,
      complexity: `Lema. Hay a lo sumo n(n−1)+1 propuestas.
Demostración. Si un proponente llega a su última opción, los otros n−1 receptores ya lo rechazaron y están emparejados con los otros n−1 proponentes; la última opción está libre y el algoritmo termina con esa propuesta. Así, a lo sumo uno hace n propuestas y los demás n−1: (n−1)(n−1)+n = n(n−1)+1. ∎
Con la tabla rango[b][a] (construida en Θ(n²)), comparar dos pretendientes es O(1); con cola e índices, cada iteración es O(1). Total Θ(n²) en el peor caso, contando la tabla. Memoria Θ(n²).
Nota: la versión JavaScript de la app usa indexOf en lugar de la tabla, O(n) por comparación, por lo que su peor caso es O(n³).`,
      lowerBound: `Cota trivial: la salida tiene n pares, Ω(n).
Teorema (Ng y Hirschberg, 1990; citado, no demostrado aquí). Todo algoritmo que halle un emparejamiento estable, accediendo a las listas mediante consultas, necesita Ω(n²) consultas en el peor caso.
Como la entrada tiene 2n² datos, Gale-Shapley con tabla de rangos es asintóticamente óptimo.`,
      error: `Límite, no error: el resultado favorece a quien propone. Con a = «1 2 / 2 1» y b = «2 1 / 1 2», si propone el grupo a se obtiene a1–b1, a2–b2. Intercambiando los dos campos (propone b) se obtiene b1–a2, b2–a1. Ambos son estables.`
    }
  });
})();

// Lecture 9: Optimal caching (Belady)
(function () {
  'use strict';
  const { esc } = AlgoLab.ui;
  const { need } = AlgoLab.inputs;
  const { recorder } = AlgoLab;

  // ───── L9. Caching: Belady, LRU, FIFO ─────
  function cache(seq, k, policy, window = 3) {
    const [steps, emit] = recorder(), stats = { misses: 0, hits: 0 };
    const mem = new Set(), last = {}, inserted = {};
    const nextUse = (t, y, limit) => { for (let s = t + 1; s < Math.min(seq.length, limit); s++) if (seq[s] === y) return s; return limit; };
    const argmax = (list, key) => list.reduce((a, b) => key(b) > key(a) ? b : a);
    const victim = t => {
      const list = [...mem].sort();
      if (policy === 'lru') return argmax(list, y => -last[y]);
      if (policy === 'fifo') return argmax(list, y => -inserted[y]);
      return argmax(list, y => nextUse(t, y, policy === 'window' ? t + 1 + window : Infinity));
    };
    seq.forEach((x, t) => {
      let msg, out = null;
      const miss = !mem.has(x);
      if (miss) {
        stats.misses++;
        if (mem.size === k) { out = victim(t); mem.delete(out); }
        mem.add(x); inserted[x] = t;
        msg = `Fallo: se trae ${x}${out ? ` y se desaloja ${out}` : ''}.`;
      } else { stats.hits++; msg = `Acierto: ${x} ya está en la caché.`; }
      last[x] = t;
      emit(miss ? (out ? 'evict' : 'load') : 'hit', msg, { seq, t, mem: [...mem], miss, k }, stats);
    });
    return { steps, misses: stats.misses };
  }

  globalThis.Algo.cache = cache;

  AlgoLab.register({
    id: 'cache',
    name: 'Caché óptimo (Belady)',
    cat: 'Curso',
    chapter: 9,
    desc: 'Caché de k lugares: minimizar los fallos al servir una sucesión de pedidos.',
    thumb: 'search',
    input: { seq: 'abcadabcdabe', k: '3', policy: 'belady' },
    labels: { seq: 'Pedidos (una letra cada uno)', k: 'Tamaño k', policy: 'Regla de desalojo' },
    options: { k: { 2: 2, 3: 3, 4: 4 }, policy: { belady: 'Belady', lru: 'LRU', fifo: 'FIFO', window: 'Belady con ventana de 3 (error plantado)' } },
    parse: i => { const seq = [...String(i.seq).replace(/\s/g, '')]; need(seq.length >= 1 && seq.length <= 30, 'Escribe de 1 a 30 pedidos.'); return { seq, k: +i.k, policy: i.policy }; },
    run: p => cache(p.seq, p.k, p.policy).steps,
    stats: { misses: 'Fallos', hits: 'Aciertos' },
    code: [
      'def regla(seq, t, cache):              # retorna el elemento a desalojar',
      '    C = sorted(cache)                   # empates: orden alfabético',
      '    if politica == "LRU":  return min(C, key=ultimo_uso)',
      '    if politica == "FIFO": return min(C, key=momento_de_entrada)',
      '    limite = t + 4 if politica == "ventana" else INF    # ventana de 3',
      '    def proximo(y):',
      '        for s in range(t + 1, min(len(seq), limite)):',
      '            if seq[s] == y: return s',
      '        return limite                   # no se vuelve a ver',
      '    return max(C, key=proximo)          # Belady: el que más tarda',
      'for t, x in enumerate(seq):',
      '    if x in cache:',
      ['        continue                        # acierto', 'hit'],
      '    if len(cache) == k:',
      ['        cache.remove(regla(seq, t, cache)); cache.add(x)', 'evict'],
      ['    else: cache.add(x)', 'load']
    ],
    draw: s => `<div class="cells">${s.seq.map((x, k) => `<div class="cell ${k === s.t ? (s.miss ? 'bad' : 'done') : k < s.t ? 'out' : ''}">${k}<b>${esc(x)}</b></div>`).join('')}</div>
      <h2>Caché</h2><div class="slots">${Array.from({ length: s.k }, (_, i) => `<div class="cell ${s.mem[i] === s.seq[s.t] ? 'active' : ''}"><b>${esc(s.mem[i] ?? '·')}</b></div>`).join('')}</div>`,
    notes: {
      problem: `Entrada: una sucesión de pedidos x₁, …, x_m sobre un universo de páginas y un entero k ≥ 1 (capacidad). La caché empieza vacía.
Una planificación decide qué páginas cargar y desalojar, con a lo sumo k en caché, de modo que x_t esté en caché al servir el pedido t. Su coste es la cantidad de cargas.
Objetivo: hallar una planificación de coste mínimo, conociendo toda la sucesión (versión fuera de línea).
Definición. Una planificación es reducida si solo carga x_t, y solo cuando falta.
Regla de Belady: ante un fallo con la caché llena, desalojar la página cuyo próximo pedido es el más lejano (o que no se vuelve a pedir).`,
      correctness: `Lema 1. Toda planificación S se puede convertir en una reducida sin aumentar el coste.
Demostración. Toda carga no pedida se pospone hasta que la página se pida; si antes se desaloja o no se pide nunca, se cancela. Las cargas no aumentan y la capacidad se respeta, porque cada página ocupa su lugar más tarde. ∎
Lema 2 (intercambio). Sea S reducida que coincide con Belady en los primeros j pedidos. Existe S′ reducida que coincide con Belady en los primeros j+1, con coste(S′) ≤ coste(S).
Demostración. Solo hay que tratar el caso en que en el pedido j+1 Belady desaloja e y S desaloja f ≠ e. S′ desaloja e. Quedan las cachés X∪{e} en S y X∪{f} en S′, con |X| = k−1. Por la elección de Belady, el próximo pedido de f es anterior al de e (o ninguna se vuelve a pedir). S′ imita a S hasta que ocurra uno de estos casos:
(a) Falta una página ajena a {e,f} y S desaloja e: S′ desaloja f. Las cachés se igualan.
(b) Falta una página ajena a {e,f} y S desaloja g ∈ X: S′ también desaloja g; la relación se mantiene, con un X nuevo.
(c) Se pide f: S falla y S′ acierta. Si S desaloja e, se igualan. Si desaloja h ∈ X, S′ desaloja h y carga e: se igualan, y esa carga de S′ compensa la de S.
El pedido de e no puede llegar antes que (c). Una vez igualadas, S′ copia a S. Así coste(S′) ≤ coste(S). El Lema 1 vuelve reducida a S′ sin cambiar los primeros j+1 pasos. ∎
Teorema. La regla de Belady es óptima.
Demostración. Partiendo de una óptima reducida y aplicando el Lema 2 para j = 0, 1, …, m−1, se obtiene una óptima que coincide con Belady en todos los pedidos. ∎
El desempate alfabético no afecta: solo hay empate entre páginas que no se vuelven a pedir, y el argumento sigue valiendo.`,
      complexity: `Un acierto es O(1) con un conjunto hash.
Esta implementación: en cada desalojo ordena las k páginas y busca hacia adelante el próximo uso de cada una: O(k log k + k·m). Total O(m·k·(m + log k)) = O(k·m²). La historia y las copias de la traza son de la visualización.
Implementación eficiente: se precalcula en una pasada de derecha a izquierda prox[t], el siguiente pedido de x_t, y se guarda la caché en un montículo de máximos por próximo uso. Cada pedido cuesta O(log k): total O(m log k) esperado, con memoria O(m+k).`,
      lowerBound: `Cota fuera de línea: hay que leer los m pedidos, Ω(m), porque un pedido no leído puede ser una página nueva que obliga a una carga.
Teorema (límite de las reglas en línea). Con k+1 páginas, para todo algoritmo determinista que no conozca el futuro existe una sucesión en la que falla siempre, mientras Belady falla a lo sumo k + ⌈m/k⌉ veces.
Demostración. El adversario pide siempre la página que falta en la caché del algoritmo: m fallos. En Belady, tras las primeras cargas, cuando desaloja e las otras k−1 páginas de la caché se piden antes que e, así que entre ese fallo y el siguiente hay al menos k pedidos. ∎
Luego ninguna regla en línea determinista tiene razón competitiva menor que k (asintóticamente). LRU es k-competitiva (Sleator y Tarjan, 1985; citado).`,
      error: `Belady con ventana de 3 decide sin ver los usos lejanos. Con k = 3 y pedidos baeceeda da 6 fallos frente a 5. El intercambio necesita saber que f se pide antes que e, y la ventana no puede garantizarlo.`
    }
  });
})();

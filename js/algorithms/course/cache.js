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
      correctness: `Argumento de intercambio. Basta considerar planificaciones que solo cargan lo pedido cuando falta. Afirmación: si una óptima S coincide con Belady en los primeros j pedidos, hay otra S' no peor que coincide en j+1.
Si difieren en j+1, Belady desaloja e y S desaloja f ≠ e. S' desaloja e y luego imita a S; sus cachés difieren solo en que S tiene e y S' tiene f. Mientras no se pida e ni f, S' hace lo mismo que S; si S desaloja e, S' desaloja f y se igualan. Por la elección de Belady, f se pide antes que e (o ninguno vuelve). Al pedirse f, S falla y desaloja algún h: si h = e, las cachés se igualan; si no, S' desaloja h y carga e (ese movimiento extra se puede posponer sin añadir fallos). S' nunca falla más que S. Por inducción en j, Belady es óptimo.`,
      complexity: `Esta versión busca hacia adelante el próximo uso de cada uno de los k elementos: O(km) por fallo y O(km²) en total para m pedidos. Precalculando los próximos usos y usando un montículo se logra O(m log k). Memoria: O(k) para la caché, más O(m) de la historia o de las copias.`,
      lowerBound: `Ω(m): hay que leer cada pedido. En línea (sin conocer el futuro) ninguna regla iguala siempre a Belady; LRU es k-competitiva (Sleator y Tarjan, 1985; resultado citado).`,
      error: `Belady con ventana de 3 decide sin ver los usos lejanos. Con k = 3 y pedidos baeceeda da 6 fallos frente a 5. El intercambio necesita saber que f se pide antes que e, y la ventana no puede garantizarlo.`
    }
  });
})();

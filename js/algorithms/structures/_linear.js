// Stack and queue: same trace and same drawing.
(function () {
  'use strict';
  const Algo = globalThis.Algo;
  const { cell } = AlgoLab.ui;

  // ───────────── Structures ─────────────
  // Operations: numbers = insert; "x" = extract.
  function traceLinear(kind, ops) {
    const items = [], steps = [];
    let count = 0;
    const stack = kind === 'stack';
    const emit = (line, msg, hl) => steps.push({ line, msg, items: items.slice(), hl, stats: { size: items.length, operations: count } });
    emit(null, stack ? 'Pila vacía (LIFO).' : 'Cola vacía (FIFO).');
    for (const op of ops) {
      count++;
      if (op === 'x') {
        if (!items.length) { emit('empty', 'La estructura está vacía: no hay nada que extraer.'); continue; }
        const v = stack ? items.pop() : items.shift();
        emit('extract', `${stack ? 'pop' : 'dequeue'}() devuelve ${v}.`);
      } else {
        items.push(op);
        emit('insert', `${stack ? 'push' : 'enqueue'}(${op}).`, items.length - 1);
      }
    }
    return steps;
  }

  function linear(s, params, algo) {
      const stack = algo.id === 'stack';
      return `<p class="muted">${stack ? 'El último en entrar (arriba) es el primero en salir.' : 'Frente a la izquierda, final a la derecha.'}</p>
        <div class="slots ${stack ? 'pile' : ''}">${s.items.map((v, i) => cell(v, i === s.hl ? 'active' : '')).join('') || '<span class="muted">(vacía)</span>'}</div>`;
    }

  Object.assign(Algo, { traceLinear, drawLinear: linear });
})();

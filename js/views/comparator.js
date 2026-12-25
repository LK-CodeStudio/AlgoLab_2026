// Comparator for two sorting algorithms.
(function () {
  'use strict';
  const Algo = globalThis.Algo, Art = globalThis.Art, store = AlgoLab.store;
  const { head, options } = AlgoLab.ui;
  const { TYPES, fmt, ms, sorts } = AlgoLab.measures;

  const cmp = { a: 'bubble', b: 'quick', n: 1000, type: 'random', reps: null, result: null };
  function compare(view) {
    const names = Object.fromEntries(sorts().map(s => [s.id, s.name]));
    const r = cmp.result;
    const bars = () => {
      const max = Math.max(...r.rows.map(x => x.time), 0.001);
      return `<div class="columns">${r.rows.map(x => `<div class="column"><b>${ms(x.time)}</b><i style="height:${Math.max(2, x.time / max * 150)}px;--c:${AlgoLab.find(x.id).color}"></i><span>${AlgoLab.find(x.id).name}</span></div>`).join('')}</div>`;
    };
    view.innerHTML = `${head('Comparador experimental', 'Ejecuta dos algoritmos sobre exactamente los mismos datos.', Art.flask())}
      <div class="grid split"><form class="card stack-col" id="form">
        <div class="grid g2" style="margin:0"><label>Algoritmo A<select name="a">${options(names, cmp.a)}</select></label>
        <label>Algoritmo B<select name="b">${options(names, cmp.b)}</select></label></div>
        <div class="grid g3" style="margin:0"><label>Tamaño de entrada<select name="n">${options({ 100: '100', 1000: '1 000', 5000: '5 000', 10000: '10 000' }, cmp.n)}</select></label>
        <label>Tipo de entrada<select name="type">${options(TYPES, cmp.type)}</select></label>
        <label>Repeticiones<select name="reps">${options({ 1: 1, 5: 5, 10: 10, 30: 30 }, cmp.reps ?? store.settings.reps)}</select></label></div>
        <button class="primary" id="run">Ejecutar experimento ▶</button></form>
        <div class="card"><h2>Tiempo medio de ejecución</h2>${r ? bars() : '<p class="muted">Ejecuta un experimento para ver los resultados.</p>'}</div></div>
      ${r ? `<div class="card scroll"><h2>Resultados (n = ${fmt(r.n)}, entrada ${TYPES[r.type].toLowerCase()}, ${r.reps} repeticiones)</h2>
        <table><tr><th>Algoritmo</th><th>Comparaciones</th><th>Escrituras</th><th>Tiempo</th></tr>
        ${r.rows.map(x => `<tr><td>${AlgoLab.find(x.id).name}</td><td>${fmt(x.comparisons)}</td><td>${fmt(x.writes)}</td><td>${ms(x.time)}</td></tr>`).join('')}</table>
        <p class="muted">El tiempo depende del equipo y del navegador; las comparaciones no. Escrituras: asignaciones en el arreglo (un intercambio son 2); no cuentan las copias auxiliares de Merge. Guardado en «Mis experimentos».</p></div>` : ''}`;
    view.querySelector('#form').onsubmit = e => {
      e.preventDefault();
      const f = Object.fromEntries(new FormData(e.target));
      Object.assign(cmp, f, { n: +f.n, reps: +f.reps });
      const button = view.querySelector('#run');
      button.textContent = 'Midiendo…'; button.disabled = true;
      setTimeout(() => {
        const order = cmp.reps % 2 ? [cmp.a, cmp.b] : [cmp.b, cmp.a];
        const rows = order.map(id => ({ id, ...Algo.benchmark(id, cmp.n, cmp.type, cmp.reps) }));
        rows.sort((x, y) => x.id === cmp.a ? -1 : y.id === cmp.a ? 1 : 0);
        cmp.result = { n: cmp.n, type: cmp.type, reps: cmp.reps, rows, date: new Date().toISOString() };
        store.experiments = [cmp.result, ...store.experiments].slice(0, 50);
        store.save();
        if (location.hash === '#comparator') compare(view);
      }, 30);
    };
  }

  AlgoLab.page({ id: 'comparator', icon: 'compare', name: 'Comparador', order: 5, render: compare });
})();

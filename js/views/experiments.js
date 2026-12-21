// Experiment history and CSV export.
(function () {
  'use strict';
  const store = AlgoLab.store;
  const { head } = AlgoLab.ui;
  const { TYPES } = AlgoLab.measures;

  function history(view) {
    const rows = store.experiments.flatMap(e => e.rows.map(r => [new Date(e.date).toLocaleString('es'), AlgoLab.find(r.id).name, e.n, TYPES[e.type], e.reps, r.comparisons, r.writes ?? '—', r.time.toFixed(3)]));
    const header = ['Fecha', 'Algoritmo', 'n', 'Entrada', 'Repeticiones', 'Comparaciones', 'Escrituras', 'Tiempo (ms)'];
    view.innerHTML = `${head('Mis experimentos', 'Historial de comparaciones guardado en este navegador.')}
      ${rows.length ? `<p class="row" style="margin-bottom:12px"><button id="copy">Copiar como CSV</button><button id="clear">Borrar historial</button><span id="note" class="muted"></span></p>
        <textarea id="csv" hidden rows="8" style="width:100%"></textarea>
        <div class="card scroll"><table><tr>${header.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(v => `<td>${v}</td>`).join('')}</tr>`).join('')}</table></div>`
        : '<div class="card"><p>Todavía no hay experimentos. <a class="btn" href="#comparator">Ir al comparador</a></p></div>'}`;
    if (!rows.length) return;
    view.querySelector('#copy').onclick = async () => {
      const csv = [header, ...rows].map(r => r.map(v => `"${v}"`).join(',')).join('\n');
      try { await navigator.clipboard.writeText(csv); view.querySelector('#note').textContent = 'CSV copiado.'; }
      catch { const box = view.querySelector('#csv'); box.hidden = false; box.value = csv; box.select(); }
    };
    const clear = view.querySelector('#clear');
    clear.onclick = () => {
      if (clear.dataset.sure) { store.experiments = []; store.save(); history(view); }
      else { clear.dataset.sure = 1; clear.textContent = 'Pulsa otra vez para confirmar'; }
    };
  }

  AlgoLab.page({ id: 'experiments', icon: 'saved', name: 'Mis experimentos', order: 7, render: history });
})();

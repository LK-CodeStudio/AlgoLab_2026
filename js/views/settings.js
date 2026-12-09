// Preferences.
(function () {
  'use strict';
  const store = AlgoLab.store;
  const { head, options } = AlgoLab.ui;

  function config(view) {
    view.innerHTML = `${head('Configuración', 'Preferencias guardadas en este navegador.')}
      <div class="card row"><label>Velocidad inicial<select name="speed">${options({ 0.5: '0.5×', 1: '1×', 2: '2×', 4: '4×', 8: '8×' }, store.settings.speed)}</select></label>
      <label>Repeticiones por experimento<select name="reps">${options({ 1: 1, 5: 5, 10: 10, 30: 30 }, store.settings.reps)}</select></label></div>`;
    view.querySelectorAll('select').forEach(s => s.onchange = () => { store.settings[s.name] = +s.value; store.save(); });
  }

  AlgoLab.page({ id: 'settings', icon: 'gear', name: 'Configuración', order: 8, render: config });
})();

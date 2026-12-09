// Empirical analysis: charts, exponent and conclusions.
(function () {
  'use strict';
  const Algo = globalThis.Algo;
  const { head, options } = AlgoLab.ui;
  const { TYPES, fmt, ms, sorts } = AlgoLab.measures;

  const CONCLUSIONS = `Las comparaciones usan entradas generadas con semillas fijas, así que son reproducibles. Exponentes medidos (n de 100 a 10 000):
• Entrada aleatoria: Bubble, Selection e Insertion ≈ 2.00; Merge ≈ 1.17; Quick ≈ 1.20. Concuerda con Θ(n²) y Θ(n log n): en este rango, n log n se ve como una potencia algo mayor que 1.
• Entrada ordenada: Bubble e Insertion ≈ 1.00 (su mejor caso); Selection ≈ 2.00 (no depende de la entrada); Merge ≈ 1.14; Quick ≈ 2.00 (el último elemento como pivote es el peor posible).
El tiempo en milisegundos depende del equipo; las comparaciones no. Una medición ilustra el análisis, pero no lo demuestra.`;

  // SVG line chart; in log-log, each line's slope is the growth exponent.
  function chart(sizes, series, log, unit) {
    const W = 760, H = 340, L = 80, R = 20, T = 14, B = 40;
    const values = series.flatMap(s => s.values).map(v => log ? Math.max(v, 0.01) : v);
    let lo = log ? Math.floor(Math.log10(Math.min(...values))) : 0;
    let hi = log ? Math.ceil(Math.log10(Math.max(...values))) : Math.max(...values, 0.01) * 1.05;
    if (hi <= lo) hi = lo + 1;
    const x = n => L + (log ? Math.log(n / sizes[0]) / Math.log(sizes.at(-1) / sizes[0]) : (n - sizes[0]) / (sizes.at(-1) - sizes[0])) * (W - L - R);
    const y = v => H - B - ((log ? Math.log10(Math.max(v, 0.01)) : v) - lo) / (hi - lo) * (H - T - B);
    const ticks = log ? Array.from({ length: hi - lo + 1 }, (_, i) => 10 ** (lo + i)) : [0, 1, 2, 3, 4].map(i => hi * i / 4);
    const short = v => new Intl.NumberFormat('es', { notation: 'compact', maximumFractionDigits: 2 }).format(v);
    return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${unit} según el tamaño de entrada">
      ${ticks.map(v => `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" stroke="#2b3170"/><text class="dim" x="${L - 8}" y="${y(v) + 4}" text-anchor="end">${short(v)}</text>`).join('')}
      ${sizes.map(n => !log && n < 1000 ? '' : `<text class="dim" x="${x(n)}" y="${H - B + 18}" text-anchor="middle">${fmt(n)}</text>`).join('')}
      <text class="dim" x="${(W + L) / 2}" y="${H - 4}" text-anchor="middle">Tamaño de entrada (n)</text>
      ${series.map(s => `<polygon fill="${AlgoLab.find(s.id).color}" opacity=".1" points="${x(sizes[0])},${H - B} ${s.values.map((v, i) => `${x(sizes[i])},${y(v)}`).join(' ')} ${x(sizes.at(-1))},${H - B}"/><polyline filter="url(#glow)" fill="none" stroke="${AlgoLab.find(s.id).color}" stroke-width="2.5" points="${s.values.map((v, i) => `${x(sizes[i])},${y(v)}`).join(' ')}"/>
        ${s.values.map((v, i) => `<circle cx="${x(sizes[i])}" cy="${y(v)}" r="4" fill="${AlgoLab.find(s.id).color}"><title>${AlgoLab.find(s.id).name}, n = ${fmt(sizes[i])}: ${fmt(Math.round(v * 100) / 100)} ${unit}</title></circle>`).join('')}`).join('')}
    </svg>`;
  }

  // Exponent k of f(n) ≈ c·n^k by least squares on (log n, log f).
  function exponent(sizes, values) {
    const px = sizes.map(Math.log), py = values.map(v => Math.log(Math.max(v, 1)));
    const mean = a => a.reduce((s, v) => s + v, 0) / a.length;
    const mx = mean(px), my = mean(py);
    return px.reduce((s, v, i) => s + (v - mx) * (py[i] - my), 0) / px.reduce((s, v) => s + (v - mx) ** 2, 0);
  }

  const study = { ids: ['bubble', 'merge', 'quick'], type: 'random', metric: 'comparisons', log: true, data: null };
  const SIZES = [100, 300, 1000, 3000, 10000];
  function analysis(view) {
    const d = study.data, unit = study.metric === 'time' ? 'ms' : 'comparaciones';
    let output = '<div class="card"><p class="muted">Elige los algoritmos y pulsa «Medir». Se prueban tamaños de 100 a 10 000.</p></div>';
    if (d) {
      const series = d.rows.map(r => ({ id: r.id, values: r.points.map(p => p[study.metric]) }));
      const best = d.rows.reduce((a, b) => a.points.at(-1).time <= b.points.at(-1).time ? a : b);
      output = `<div class="card"><h2>${study.metric === 'time' ? 'Tiempo de ejecución' : 'Comparaciones'} — entrada ${TYPES[d.type].toLowerCase()} ${study.log ? '(escala log-log)' : '(escala lineal)'}</h2>
          <p class="legend">${series.map(s => `<span><i style="background:${AlgoLab.find(s.id).color}"></i>${AlgoLab.find(s.id).name}</span>`).join('')}</p>${chart(SIZES, series, study.log, unit)}</div>
        <div class="card scroll" style="margin-top:14px"><h2>Datos medidos (${unit})</h2><table><tr><th>Algoritmo</th>${SIZES.map(n => `<th>n = ${fmt(n)}</th>`).join('')}<th>Exponente empírico</th></tr>
          ${d.rows.map(r => `<tr><td>${AlgoLab.find(r.id).name}</td>${r.points.map(p => `<td>${study.metric === 'time' ? p.time.toFixed(2) : fmt(p.comparisons)}</td>`).join('')}<td>n^${exponent(SIZES, r.points.map(p => p.comparisons)).toFixed(2)}</td></tr>`).join('')}</table></div>
        <div class="card why" style="margin-top:14px"><h2>Conclusiones</h2>
          <p style="white-space:pre-wrap">${CONCLUSIONS}</p>
          <p class="muted">El exponente es un ajuste de las comparaciones en escala log-log. No es una demostración. Los tiempos muy pequeños están limitados por el reloj del navegador.</p></div>`;
    }
    view.innerHTML = `${head('Análisis de resultados', 'Contrasta la complejidad teórica con la medida.')}
      <form class="card row" id="form" style="margin-bottom:14px">
        ${sorts().map(s => `<label style="display:flex;gap:5px;align-items:center"><input type="checkbox" name="ids" value="${s.id}" ${study.ids.includes(s.id) ? 'checked' : ''}>${s.name}</label>`).join('')}
        <label>Entrada<select name="type">${options(TYPES, study.type)}</select></label>
        <label>Métrica<select name="metric">${options({ comparisons: 'Comparaciones', time: 'Tiempo' }, study.metric)}</select></label>
        <label>Escala<select name="log">${options({ true: 'Log-log', false: 'Lineal' }, study.log)}</select></label>
        <button class="primary" id="run">Medir ▶</button></form>${output}`;
    const form = view.querySelector('#form');
    const read = () => { const f = new FormData(form); Object.assign(study, { ids: f.getAll('ids'), type: f.get('type'), metric: f.get('metric'), log: f.get('log') === 'true' }); };
    form.onchange = e => { read(); if ((e.target.name === 'metric' || e.target.name === 'log') && study.data) analysis(view); };
    form.onsubmit = e => {
      e.preventDefault(); read();
      if (!study.ids.length) return;
      const button = view.querySelector('#run');
      button.textContent = 'Midiendo…'; button.disabled = true;
      setTimeout(() => {
        study.data = { type: study.type, rows: study.ids.map(id => ({ id, points: SIZES.map(n => Algo.benchmark(id, n, study.type, 3)) })) };
        if (location.hash === '#analysis') analysis(view);
      }, 30);
    };
  }

  AlgoLab.page({ id: 'analysis', icon: 'chart', name: 'Análisis', order: 6, render: analysis });
})();

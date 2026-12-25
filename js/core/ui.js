// Reusable HTML and SVG pieces.
(function () {
  'use strict';

  const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));
  const legend = items => `<div class="legend">${items.map(([color, text]) => `<span><i style="background:var(--${color})"></i>${text}</span>`).join('')}</div>`;
  const cell = (value, cls = '', label = '') => `<div class="cell ${cls}">${label === '' ? '' : label}<b>${esc(value)}</b></div>`;
  const table = (head, rows) => `<div class="scroll"><table><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(v => `<td>${v}</td>`).join('')}</tr>`).join('')}</table></div>`;
  const node = (x, y, label, fill, note = '') => `<circle cx="${x}" cy="${y}" r="20" fill="${fill}" stroke="#7d86d8"/><text x="${x}" y="${y + 5}" text-anchor="middle">${label}</text>${note ? `<text class="dim" x="${x}" y="${y + 35}" text-anchor="middle">${note}</text>` : ''}`;
  const line = (p, q, color = '#3a427f', width = 2) => `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${color}" stroke-width="${width}"/>`;

  function bars(s) {
      const min = Math.min(0, ...s.arr);
      const max = Math.max(0, ...s.arr);
      const scale = Math.max(Math.abs(min), Math.abs(max), 1);
      const signed = min < 0;
      const { active = [], pivot = [], done = [], range } = s.hl;
      return `<div class="bars ${signed ? 'signed' : ''}">${s.arr.map((v, i) => {
        let cls = done.includes(i) ? 'done' : '';
        if (pivot.includes(i)) cls = 'pivot';
        if (active.includes(i)) cls = 'active';
        if (range && (i < range[0] || i > range[1])) cls += ' out';
        const height = Math.max(2, Math.abs(v) / scale * (signed ? 44 : 88));
        const position = signed ? (v < 0 ? 'top:50%' : 'bottom:50%') : 'bottom:0';
        return `<div class="bar ${cls}"><i style="${position};height:${height}%"></i><span>${v}</span></div>`;
      }).join('')}</div>${legend([['blue', 'Pendiente'], ['amber', 'Comparando'], ['violet', 'Pivote / clave'], ['green', 'En su posición']])}`;
    }

  function cells(s) {
      const { active = [], pivot = [], done = [], range } = s.hl;
      return `<div class="cells">${s.arr.map((v, i) => cell(v,
        done.includes(i) ? 'done' : active.includes(i) || pivot.includes(i) ? 'active' : range && (i < range[0] || i > range[1]) ? 'out' : '', i)).join('')}</div>`;
    }

  const options = (map, selected) => Object.entries(map).map(([v, label]) => `<option value="${v}" ${String(v) === String(selected) ? 'selected' : ''}>${label}</option>`).join('');
  const head = (title, sub, art = '') => `<header class="page"><div><h1>${title}</h1><p class="muted">${sub}</p></div>${art}</header>`;

  AlgoLab.levels = { easy: 'Fácil', medium: 'Medio', hard: 'Difícil' };
  AlgoLab.ui = { options, head, esc, legend, cell, table, node, line, drawBars: bars, drawCells: cells };
})();

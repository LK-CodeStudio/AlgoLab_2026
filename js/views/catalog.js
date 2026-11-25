// Catalog with filters and search box.
(function () {
  'use strict';
  const Art = globalThis.Art, CAT = AlgoLab.algorithms, filter = AlgoLab.filter;
  const { head, esc } = AlgoLab.ui;

  const algoCard = a => `<a class="card algo" href="#lab-${a.id}">${Art.thumb(a)}<h2>${a.name}</h2><p class="muted">${a.desc}</p>
    <div class="foot"><span class="badge ${a.level || ''}">${AlgoLab.levels[a.level] || 'Conf. ' + a.chapter}</span><span>Explorar →</span></div></a>`;

  function catalog(view) {
    const cats = ['Todos', ...new Set(CAT.map(a => a.cat))];
    view.innerHTML = `${head('Algoritmos', 'Encuentra el algoritmo que quieres estudiar.')}
      <input type="text" id="q" placeholder="Buscar por nombre o descripción…" aria-label="Buscar" value="${esc(filter.q)}">
      <p class="row" style="margin:12px 0">${cats.map(c => `<button data-cat="${c}" class="${c === filter.cat ? 'on' : ''}">${c}</button>`).join('')}</p>
      <div class="grid g3" id="list"></div>`;
    const plain = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
    const list = () => {
      const found = CAT.filter(a => (filter.cat === 'Todos' || a.cat === filter.cat) && plain(a.name + ' ' + a.desc).includes(plain(filter.q)));
      view.querySelector('#list').innerHTML = found.map(algoCard).join('') || '<p class="muted">Sin resultados.</p>';
    };
    view.querySelector('#q').oninput = e => { filter.q = e.target.value; list(); };
    view.querySelectorAll('button[data-cat]').forEach(b => b.onclick = () => { filter.cat = b.dataset.cat; catalog(view); });
    list();
  }

  AlgoLab.page({ id: 'algorithms', icon: 'algo', name: 'Algoritmos', order: 3, render: catalog });
})();

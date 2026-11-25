// Home page.
(function () {
  'use strict';
  const Art = globalThis.Art, CAT = AlgoLab.algorithms;

  const CAT_ICON = { Ordenamiento: 'sort', 'Búsqueda': 'search', Grafos: 'graph', Estructuras: 'cube', Distribuidos: 'ring', Curso: 'course' };
  AlgoLab.filter = { cat: 'Todos', q: '' };

  function home(view) {
    const cats = [...new Set(CAT.map(a => a.cat))];
    const stats = [[CAT.length, 'Algoritmos', 'cube'], [cats.length, 'Categorías', 'algo'], [AlgoLab.store.experiments.length, 'Experimentos', 'lab'], [CAT.filter(a => a.sortable).length, 'Comparables', 'chart']];
    view.innerHTML = `<form class="topsearch" id="find">${Art.icon('search')}<input type="search" name="q" placeholder="Buscar en AlgoLab…" aria-label="Buscar en AlgoLab"></form>
      <div class="hero"><div><h1>¡Bienvenido a AlgoLab!</h1><p>Explora, ejecuta y comprende algoritmos<br>de forma interactiva.</p>
        <p style="margin-top:18px"><a class="btn primary" href="#algorithms">Explorar algoritmos →</a></p></div>${Art.laptop()}</div>
      <div class="grid g4">${stats.map(([n, t, ic]) => `<div class="card stat tile">${Art.icon(ic)}<div><b>${n}</b><span class="muted">${t}</span></div></div>`).join('')}</div>
      <h2>Explorar por categoría</h2><div class="grid g3">${cats.map(c => `<a class="card algo category" href="#algorithms" data-cat="${c}">${Art.icon(CAT_ICON[c])}<h2>${c}</h2>
        <span class="muted">${CAT.filter(a => a.cat === c).length} algoritmos</span></a>`).join('')}</div>`;
    view.querySelector('#find').onsubmit = e => { e.preventDefault(); Object.assign(AlgoLab.filter, { q: e.target.q.value, cat: 'Todos' }); location.hash = 'algorithms'; };
    view.querySelectorAll('[data-cat]').forEach(a => a.onclick = () => { Object.assign(AlgoLab.filter, { cat: a.dataset.cat, q: '' }); });
  }

  AlgoLab.page({ id: 'home', icon: 'home', name: 'Inicio', order: 1, render: home });
})();

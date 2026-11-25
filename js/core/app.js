// Router: menu and page switching based on the URL hash.
(function () {
  'use strict';
  const view = document.getElementById('view');
  const { player, store, algorithms, pages } = AlgoLab;

  const LAB = { id: 'laboratory', icon: 'lab', name: 'Laboratorio', order: 4 };
  let lastLab = 'quick';

  function route() {
    const hash = location.hash.slice(1) || 'home';
    player.leave();
    let current;
    const algo = hash.startsWith('lab-') ? AlgoLab.find(hash.slice(4)) : hash === LAB.id ? AlgoLab.find(lastLab) || algorithms[0] : null;
    if (algo) {
      lastLab = algo.id;
      current = LAB.id;
      if (algo.view) algo.view(view); else player.lab(view, algo, store.settings);
    } else {
      const page = pages.find(p => p.id === hash) || pages[0];
      current = page.id;
      page.render(view);
    }
    document.getElementById('nav').innerHTML = [...pages, LAB].sort((a, b) => a.order - b.order)
      .map(p => `<a href="#${p.id}" class="${p.id === current ? 'on' : ''}">${globalThis.Art.icon(p.icon)}<span>${p.name}</span></a>`).join('');
    scrollTo(0, 0);
  }
  addEventListener('hashchange', route);
  route();
})();

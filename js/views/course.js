// Labs ordered by lecture.
(function () {
  'use strict';
  const CAT = AlgoLab.algorithms;
  const { head } = AlgoLab.ui;

  function course(view) {
    let n = 0;
    view.innerHTML = head('Curso', 'Laboratorios organizados según el libro de Diseño y Análisis de Algoritmos de MATCOM.') +
      AlgoLab.coursePlan.map(([part, list]) => `<div class="card" style="margin-bottom:14px"><h2>${part}</h2><table>${list.map(item => {
        const [, title] = item.split(':'), number = ++n, labs = CAT.filter(a => a.chapter === number);
        return `<tr><td style="width:40px">${number}</td><td><a target="_blank" rel="noopener" href="${AlgoLab.chapterUrl(number)}">${title} ↗</a></td>
          <td style="width:55%">${labs.map(a => `<a class="btn" href="#lab-${a.id}">▶ ${a.name}</a>`).join(' ') || '<span class="muted">sin laboratorio todavía</span>'}</td></tr>`;
      }).join('')}</table></div>`).join('');
  }

  AlgoLab.page({ id: 'course', icon: 'course', name: 'Curso', order: 2, render: course });
})();

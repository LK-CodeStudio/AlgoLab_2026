// Step-by-step player. It knows no particular algorithm.
(function () {
  'use strict';
  const Art = globalThis.Art;
  const { esc, options } = AlgoLab.ui;

  // A step names a tag; the line carrying it is highlighted.
  const codeBlock = (lines, tag) => `<ol class="code">${lines.map((l, i) => {
    const [text, own] = Array.isArray(l) ? l : [l];
    return `<li class="${own && own === tag ? 'on' : ''}"><span>${i + 1}</span>${esc(text)}</li>`;
  }).join('')}</ol>`;

  const FIELDS = [['correctness', 'Correctitud', '¿Cuál es la precondición y la postcondición? ¿Qué se mantiene cierto en cada paso y qué garantiza que termina?'],
    ['complexity', 'Complejidad', '¿Qué operación cuentas? ¿Cuántas veces se ejecuta en el peor caso y cuánta memoria extra usa?'],
    ['lowerBound', 'Cota mínima', '¿Qué tiene que hacer obligatoriamente cualquier algoritmo para este problema?'],
    ['error', 'Error o límite', '¿Con qué entrada falla la variante? ¿Qué paso de la demostración deja de valer?']];
  // Highlights the lead-in of each definition, theorem and proof.
  const LEAD = /^((?:Definici(?:ón|ones)|Teorema|Lema|Corolario|Proposición|Observación|Invariante|Demostración|Entrada|Salida|Postcondición|Modelo|Terminación)(?: [^.:\n]{0,60})?[.:])/gm;
  const formal = text => `<span style="white-space:pre-wrap">${esc(text).replace(LEAD, '<strong>$1</strong>')}</span>`;
  function notes(algo) {
    const own = algo.notes || {};
    const book = algo.chapter ? `<p><a class="btn" target="_blank" rel="noopener" href="${AlgoLab.chapterUrl(algo.chapter)}">Leer la conferencia ${algo.chapter} ↗</a></p>` : '';
    const sections = [
      `<details class="portfolio-section"><summary>Problema</summary><div class="portfolio-content"><div><p>${esc(algo.desc)}</p>${own.problem ? `<p>${formal(own.problem)}</p>` : ''}</div></div></details>`,
      ...FIELDS.map(([k, title, hint]) => `<details class="portfolio-section"><summary>${title}</summary><div class="portfolio-content"><div><p>${own[k] ? formal(own[k]) : `<span class="badge hard">Pendiente: lo escribes tú</span><br><span class="muted">${hint}</span>`}</p></div></div></details>`)
    ];
    return `<section class="card portfolio" aria-label="Ficha del portafolio"><h2>Ficha del portafolio</h2>${sections.join('')}${book}</section>`;
  }

  const sectionAnimations = new WeakMap();
  function togglePortfolioSection(event) {
    const summary = event.target.closest('.portfolio-section > summary');
    if (!summary) return;
    event.preventDefault();

    const section = summary.parentElement;
    const content = section.querySelector('.portfolio-content');
    const opening = !section.open;
    const currentHeight = opening ? 0 : content.getBoundingClientRect().height;
    const currentOpacity = opening ? 0 : Number.parseFloat(getComputedStyle(content).opacity);
    sectionAnimations.get(section)?.cancel();

    if (matchMedia('(prefers-reduced-motion: reduce)').matches || typeof content.animate !== 'function') {
      section.open = opening;
      content.style.removeProperty('height');
      content.style.removeProperty('opacity');
      return;
    }

    content.style.height = `${currentHeight}px`;
    content.style.opacity = String(currentOpacity);
    content.style.overflow = 'hidden';
    if (opening) section.open = true;
    const targetHeight = opening ? content.scrollHeight : 0;
    const animation = content.animate(
      [{ height: `${currentHeight}px`, opacity: currentOpacity }, { height: `${targetHeight}px`, opacity: opening ? 1 : 0 }],
      { duration: 520, easing: 'cubic-bezier(0.4, 0, 0.2, 1)' }
    );
    sectionAnimations.set(section, animation);
    animation.onfinish = () => {
      if (sectionAnimations.get(section) !== animation) return;
      if (!opening) section.open = false;
      content.style.removeProperty('height');
      content.style.removeProperty('opacity');
      content.style.removeProperty('overflow');
      sectionAnimations.delete(section);
    };
  }
  if (typeof document !== 'undefined') document.addEventListener('click', togglePortfolioSection);

  const saved = {};   // inputs typed by the user, per algorithm
  let timer = null, keys = null;
  function stop() { clearInterval(timer); timer = null; }

  function lab(root, algo, settings) {
    stop();
    const input = saved[algo.id] || (saved[algo.id] = { ...algo.input });
    let params, steps, index = 0, speed = settings.speed;

    root.innerHTML = `<nav class="crumb"><a href="#algorithms">‹ Laboratorio</a> / <b>${algo.name}</b><span class="pill" id="state">En pausa</span></nav>
      <header class="page"><div>
        <h1>${algo.name}</h1><p class="muted">${algo.desc}</p><span class="badge ${algo.level || ''}">${AlgoLab.levels[algo.level] || 'Conferencia ' + algo.chapter}</span></div>${algo.art ? Art[algo.art]() : Art.thumb(algo)}</header>
      <form class="card row" id="form" style="margin-bottom:14px">
        ${Object.keys(algo.input).map(k => {
          const opts = algo.options?.[k];
          return `<label class="${opts || k === 'target' ? '' : 'grow'}">${algo.labels[k]}
          ${opts ? `<select name="${k}">${options(opts, input[k])}</select>` : `<input type="text" name="${k}" value="${esc(input[k])}">`}</label>`;
        }).join('')}
        <button class="primary">Aplicar</button>
        ${algo.random ? '<button type="button" id="random">Aleatorio</button>' : ''}
        <span id="error" style="color:#ff8fab" role="alert"></span>
      </form>
      <div class="grid split">
        <div class="stack-col">
          <div class="card viz" id="viz"></div>
          <div class="card"><div class="controls">
              <button data-go="first" title="Inicio" aria-label="Inicio">${Art.icon('first')}</button><button data-go="prev" title="Anterior (←)" aria-label="Anterior (←)">${Art.icon('prev')}</button>
              <button class="primary" id="play" title="Espacio">${Art.icon('play')} Ejecutar</button>
              <button data-go="next" title="Siguiente (→)" aria-label="Siguiente (→)">${Art.icon('next')}</button><button data-go="last" title="Final" aria-label="Final">${Art.icon('last')}</button>
              <label>Velocidad<select id="speed">${[0.5, 1, 2, 4, 8].map(v => `<option value="${v}" ${v === speed ? 'selected' : ''}>${v}×</option>`).join('')}</select></label>
              <span class="muted" id="count"></span></div>
            <input type="range" class="scrub" id="scrub" min="0" aria-label="Paso"></div>
          <div class="card why"><h2>${Art.icon('bulb')} ¿Qué está ocurriendo?</h2><p id="msg" aria-live="polite"></p></div>
        </div>
        <div class="stack-col">
          <div class="grid g2" id="stats" style="margin:0"></div>
          <div class="card"><h2>Pseudocódigo</h2><div id="code"></div></div>
        </div>
      </div>${notes(algo)}`;

    const $ = id => root.querySelector('#' + id);
    const show = i => {
      index = Math.max(0, Math.min(steps.length - 1, i));
      const s = steps[index];
      $('viz').innerHTML = algo.draw(s, params, algo);
      $('msg').textContent = s.msg;
      $('code').innerHTML = codeBlock(algo.code, s.line);
      $('stats').innerHTML = Object.entries(s.stats).map(([k, v]) => `<div class="card stat"><b>${v}</b><span class="muted">${algo.stats[k]}</span></div>`).join('');
      $('count').textContent = `Paso ${index + 1} de ${steps.length}`;
      $('scrub').value = index;
    };
    const pause = () => { stop(); $('play').innerHTML = Art.icon('play') + ' Ejecutar'; $('state').textContent = 'En pausa'; $('state').classList.remove('live'); };
    const play = () => {
      if (timer) return pause();
      if (index === steps.length - 1) show(0);
      $('play').innerHTML = Art.icon('pause') + ' Pausa'; $('state').textContent = 'En ejecución'; $('state').classList.add('live');
      timer = setInterval(() => { show(index + 1); if (index === steps.length - 1) pause(); }, 900 / speed);
    };
    const load = () => {
      pause();
      try {
        params = algo.parse(input);
        steps = algo.run(params);
        $('error').textContent = '';
        $('scrub').max = steps.length - 1;
        show(0);
      } catch (err) { $('error').textContent = err.message; }
    };

    $('form').onsubmit = e => { e.preventDefault(); Object.assign(input, Object.fromEntries(new FormData(e.target))); load(); };
    if ($('random')) $('random').onclick = () => {
      input.values = globalThis.Algo.makeInput(10, 'random', Math.floor(Math.random() * 1e9)).join(' ');
      root.querySelector('[name=values]').value = input.values;
      const target = root.querySelector('[name=target]');
      if (target) { const list = input.values.split(' '); input.target = target.value = list[Math.floor(Math.random() * list.length)]; }
      load();
    };
    $('play').onclick = play;
    $('scrub').oninput = e => { pause(); show(+e.target.value); };
    $('speed').onchange = e => { speed = +e.target.value; if (timer) { pause(); play(); } };
    const go = { first: () => show(0), prev: () => show(index - 1), next: () => show(index + 1), last: () => show(steps.length - 1) };
    root.querySelectorAll('[data-go]').forEach(b => b.onclick = () => { pause(); go[b.dataset.go](); });
    keys = e => {
      if (/^(INPUT|SELECT|BUTTON|A)$/i.test(e.target.tagName) || !steps) return;
      if (e.key === 'ArrowRight') { pause(); go.next(); }
      else if (e.key === 'ArrowLeft') { pause(); go.prev(); }
      else if (e.key === ' ') { e.preventDefault(); play(); }
    };
    // An invalid saved input falls back to the sample one.
    try { algo.parse(input); } catch { Object.assign(input, algo.input); }
    load();
  }

  if (typeof addEventListener === 'function') addEventListener('keydown', e => keys?.(e));
  AlgoLab.player = { lab, notes, codeBlock, leave() { stop(); keys = null; } };
})();

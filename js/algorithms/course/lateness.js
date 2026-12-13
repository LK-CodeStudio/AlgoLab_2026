// Lecture 9: Minimizing maximum lateness
(function () {
  'use strict';
  const { table } = AlgoLab.ui;
  const { words, need } = AlgoLab.inputs;
  const { recorder } = AlgoLab;

  const RULES = { deadline: j => j.d, shortest: j => j.t, slack: j => j.d - j.t };
  const lateness = order => order.reduce((s, j) => { s.end += j.t; s.max = Math.max(s.max, s.end - j.d); return s; }, { end: 0, max: 0 }).max;

  function schedule(jobs, rule) {
    const [steps, emit] = recorder(), stats = { max: 0 };
    const order = jobs.slice().sort((a, b) => RULES[rule](a) - RULES[rule](b) || a.id - b.id), done = [];
    emit('sort', `Las tareas se ordenan según la regla elegida: ${order.map(j => j.id).join(', ')}.`, { done: [], order }, stats);
    let end = 0;
    for (const j of order) {
      const start = end;
      end += j.t;
      const late = Math.max(0, end - j.d);
      stats.max = Math.max(stats.max, late);
      done.push({ ...j, start, end, late });
      emit('serve', `Tarea ${j.id}: termina en ${end}, plazo ${j.d}, retraso ${late}.`, { done: done.slice(), order }, stats);
    }
    const permute = a => a.length < 2 ? [a] : a.flatMap((x, i) => permute([...a.slice(0, i), ...a.slice(i + 1)]).map(p => [x, ...p]));
    const optimum = Math.min(...permute(jobs).map(lateness));
    emit('end', `Retraso máximo: ${stats.max}. Óptimo (probando todos los órdenes): ${optimum}. ${stats.max === optimum ? 'Se alcanza el óptimo.' : '¡La regla NO es óptima aquí!'}`, { done: done.slice(), order }, stats);
    return { steps, result: stats.max, optimum };
  }

  globalThis.Algo.schedule = schedule;

  AlgoLab.register({
    id: 'lateness',
    name: 'Minimizar el retraso máximo',
    cat: 'Curso',
    chapter: 9,
    desc: 'Una máquina, tareas con duración y plazo; minimizar el mayor retraso.',
    thumb: 'columns',
    input: { jobs: '1/8 3/3 2/6 4/10', rule: 'deadline' },
    labels: { jobs: 'Tareas duración/plazo (máx. 7)', rule: 'Regla golosa' },
    options: { rule: { deadline: 'Plazo más cercano', shortest: 'La más corta primero', slack: 'Menor holgura' } },
    parse: i => {
      const jobs = words(i.jobs).map((s, k) => { const [t, d] = s.split('/').map(Number); return { id: k + 1, t, d }; });
      need(jobs.length >= 1 && jobs.length <= 7 && jobs.every(j => j.t > 0 && Number.isFinite(j.d)), 'Escribe de 1 a 7 tareas como duración/plazo, p. ej. 3/10.');
      return { jobs, rule: i.rule };
    },
    run: p => schedule(p.jobs, p.rule).steps,
    stats: { max: 'Retraso máximo' },
    code: [
      'def planificar(tareas, regla):',
      ['    orden = sorted(tareas, key=regla)', 'sort'],
      '    fin, L = 0, 0',
      '    for t, d in orden:',
      ['        fin += t; L = max(L, fin - d)', 'serve'],
      ['    return L', 'end']
    ],
    draw: s => {
      const total = s.order.reduce((a, j) => a + j.t, 0), w = 600 / total;
      return `<svg viewBox="0 0 620 110">${s.done.map(j => `<rect x="${10 + j.start * w}" y="20" width="${j.t * w - 2}" height="44" rx="5" fill="${j.late ? '#e0446e' : '#2563b8'}"/>
        <text x="${10 + (j.start + j.t / 2) * w}" y="47" text-anchor="middle">${j.id}</text><text class="dim" x="${10 + j.end * w}" y="84" text-anchor="end">${j.end}</text>`).join('')}</svg>
        ${table(['Tarea', 'Duración', 'Plazo', 'Retraso'], s.order.map(j => [j.id, j.t, j.d, s.done.find(d => d.id === j.id)?.late ?? '—']))}`;
    },
    notes: {
      correctness: `Argumento de intercambio. Hay un óptimo sin tiempos muertos. Llamemos inversión a una tarea i situada antes que j con di > dj. Si hay inversiones, hay una entre tareas adyacentes. Al intercambiarlas, j termina antes; i termina donde antes terminaba j (instante f), y su retraso max(0, f − di) no supera max(0, f − dj). Las demás no cambian: L no aumenta y hay una inversión menos. Repitiendo se llega a un óptimo sin inversiones. Todos los órdenes sin inversiones solo difieren entre tareas de igual plazo y tienen el mismo L (la última del bloque termina en el mismo instante). Luego el orden por plazo es óptimo.`,
      complexity: `Ordenar O(n log n) más un recorrido O(n): total O(n log n); memoria O(n). El óptimo que muestra la app prueba los n! órdenes y sirve solo para verificar.`,
      lowerBound: `Ω(n): hay que leer cada tarea, porque alargar mucho una no leída cambia el retraso máximo. No demuestro que Ω(n log n) sea necesaria para producir un orden óptimo.`,
      error: `«La más corta primero» falla con 1/100 10/10: retraso 1 frente a 0. «Menor holgura» falla con 1/2 5/5: retraso 4 frente a 1. En ambos casos queda una inversión cuyo intercambio mejora la solución.`
    }
  });
})();

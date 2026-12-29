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
      problem: `Entrada: n ≥ 1 tareas; la tarea i tiene duración tᵢ > 0 y plazo dᵢ. Hay una sola máquina, disponible desde el instante 0, que ejecuta una tarea a la vez y sin interrumpirla.
Una planificación asigna a cada i un inicio sᵢ ≥ 0, sin solapamientos. Finaliza en fᵢ = sᵢ+tᵢ.
Retraso: ℓᵢ = máx(0, fᵢ − dᵢ). Retraso máximo: L = máx_i ℓᵢ.
Salida: una planificación que minimiza L.
Definición. Una inversión es un par (i,j) con i antes que j y dᵢ > dⱼ.`,
      correctness: `Lema 1. Hay una planificación óptima sin tiempos muertos.
Demostración. Adelantar una tarea hasta el final de la anterior no aumenta ningún fᵢ, ni por tanto L. ∎
Lema 2. Si una planificación sin tiempos muertos tiene una inversión, tiene una entre tareas consecutivas.
Demostración. Si cada tarea consecutiva tuviera plazo ≥ el anterior, por transitividad no habría ninguna inversión. ∎
Lema 3. Intercambiar una inversión consecutiva (i,j) elimina exactamente una inversión y no aumenta L.
Demostración. Las demás tareas no cambian sus instantes de fin. j termina antes, así que ℓⱼ no crece. i pasa a terminar en f, el antiguo fin de j, y su nuevo retraso es máx(0, f−dᵢ) ≤ máx(0, f−dⱼ), porque dᵢ > dⱼ; el término derecho es el antiguo ℓⱼ ≤ L. ∎
Lema 4. Todas las planificaciones sin inversiones ni tiempos muertos tienen el mismo L.
Demostración. Solo difieren en el orden dentro de cada bloque de igual plazo d. El bloque ocupa el mismo intervalo en todas, y su mayor retraso es el de su última tarea, que termina al final del intervalo. ∎
Teorema. Ordenar por plazo no decreciente y ejecutar sin pausas minimiza L.
Demostración. Tómese una óptima sin tiempos muertos (Lema 1). Aplicando los Lemas 2 y 3 un número finito de veces (a lo sumo n(n−1)/2) se obtiene otra óptima sin inversiones. Por el Lema 4, la planificación golosa tiene ese mismo L. ∎`,
      complexity: `Ordenar por plazo: O(n log n) comparaciones. Recorrer acumulando el fin y el máximo: O(n).
Total O(n log n) en tiempo y O(n) de memoria.
El óptimo que muestra la app prueba los n! órdenes y solo sirve para verificar.`,
      lowerBound: `Teorema 1. Calcular el L óptimo requiere leer las n tareas: Ω(n).
Demostración. Sea R el valor respondido sin haber leído la tarea i. El adversario le da plazo 0 y duración mayor que R. Entonces en toda planificación ℓᵢ ≥ tᵢ > R, y la respuesta R es incorrecta. ∎
Teorema 2. Producir un orden óptimo requiere Ω(n log n) comparaciones en el modelo en que los plazos solo se comparan entre sí.
Demostración. Considérense las entradas con tᵢ = 1 y plazos que forman una permutación de {1, …, n}. L = 0 es posible, y solo con un orden: la tarea de plazo 1 debe ir primera, la de plazo 2 segunda, etc. Hay n! entradas con n! salidas distintas, así que el árbol de decisión tiene al menos n! hojas y altura ≥ log₂(n!) = Ω(n log n). ∎
La regla golosa es óptima en ese modelo. Con plazos enteros pequeños, un ordenamiento por conteo, fuera del modelo, baja la cota a O(n).`,
      error: `«La más corta primero» falla con 1/100 10/10: retraso 1 frente a 0. «Menor holgura» falla con 1/2 5/5: retraso 4 frente a 1. En ambos casos queda una inversión cuyo intercambio mejora la solución.`
    }
  });
})();

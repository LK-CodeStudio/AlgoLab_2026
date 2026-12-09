// Lecture 2: Closest pair of points
(function () {
  'use strict';
  const { line } = AlgoLab.ui;
  const { words, need } = AlgoLab.inputs;
  const { recorder } = AlgoLab;

  const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);

  function closestPair(points, neighbors = 7) {
    const [steps, emit] = recorder(), stats = { distances: 0 };
    let best = null, delta = Infinity;
    const Q = points.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const snap = (ln, msg, extra = {}) => emit(ln, msg, { points: Q, best, delta, ...extra }, stats);
    const measure = (p, q, ln, extra) => {
      stats.distances++;
      const d = dist(p, q);
      if (d < delta) { delta = d; best = [p, q]; }
      snap(ln, `Distancia (${p}) – (${q}) = ${d.toFixed(1)}. Mejor hasta ahora: ${delta.toFixed(1)}.`, { pair: [p, q], ...extra });
      return d;
    };
    const rec = part => {
      const range = [part[0][0], part.at(-1)[0]];
      if (part.length <= 3) {
        let local = Infinity;
        part.forEach((p, i) => part.slice(i + 1).forEach(q => { local = Math.min(local, measure(p, q, 'base', { range })); }));
        return local;
      }
      const mid = part.length >> 1, x = part[mid][0];
      snap('split', `Se divide por la recta x = ${x}.`, { cut: x, range });
      const d = Math.min(rec(part.slice(0, mid)), rec(part.slice(mid)));
      let local = d;
      const strip = part.filter(p => Math.abs(p[0] - x) < d).sort((a, b) => a[1] - b[1]);
      snap('strip', `Franja central de semiancho δ = ${d.toFixed(1)} con ${strip.length} puntos.`, { cut: x, band: d, range });
      strip.forEach((p, i) => strip.slice(i + 1, i + 1 + neighbors).forEach(q => { local = Math.min(local, measure(p, q, 'neighbor', { cut: x, band: d, range })); }));
      return local;
    };
    const result = rec(Q);
    let optimum = Infinity;
    points.forEach((p, i) => points.slice(i + 1).forEach(q => { optimum = Math.min(optimum, dist(p, q)); }));
    snap('end', `Resultado: ${result.toFixed(2)}. Fuerza bruta: ${optimum.toFixed(2)}. ${Math.abs(result - optimum) < 1e-9 ? 'Coinciden.' : '¡NO coinciden!'}`);
    return { steps, result, optimum };
  }

  globalThis.Algo.closestPair = closestPair;

  AlgoLab.register({
    id: 'closest-pair',
    name: 'Par de puntos más cercano',
    cat: 'Curso',
    chapter: 2,
    desc: 'Dados n puntos del plano, hallar los dos a menor distancia.',
    thumb: 'graph',
    input: { points: '5,8 12,40 20,15 28,33 35,5 41,27 47,45 50,20 58,38 63,9 70,30 78,18 84,42 92,12', neighbors: '7' },
    labels: { points: 'Puntos x,y (0–100 en x, 0–50 en y)', neighbors: 'Vecinos revisados en la franja' },
    options: { neighbors: { 1: '1 (variante)', 3: '3 (variante)', 7: '7 (algoritmo del libro)' } },
    parse: i => {
      const points = words(String(i.points).replace(/\s*,\s*/g, ':')).map(p => p.split(':').map(Number));
      need(points.length >= 2 && points.length <= 30 && points.every(p => p.length === 2 && p.every(Number.isFinite)), 'Escribe de 2 a 30 puntos como x,y separados por espacios.');
      need(points.every(([x, y]) => x >= 0 && x <= 100 && y >= 0 && y <= 50), 'x entre 0 y 100; y entre 0 y 50.');
      return { points, neighbors: +i.neighbors };
    },
    run: p => closestPair(p.points, p.neighbors).steps,
    stats: { distances: 'Distancias calculadas' },
    code: [
      'def par_mas_cercano(P, vecinos=7):',
      '    Q = sorted(P)                  # por x',
      ['    if len(Q) <= 3: return fuerza_bruta(Q)', 'base'],
      ['    medio = len(Q) // 2', 'split'],
      '    d = min(rec(Q[:medio]), rec(Q[medio:]))',
      '    x = Q[medio][0]',
      ['    S = sorted((p for p in Q if abs(p[0]-x) < d), key=y)', 'strip'],
      '    for i, p in enumerate(S):',
      ['        for q in S[i+1:i+1+vecinos]: d = min(d, dist(p, q))', 'neighbor'],
      ['    return d', 'end']
    ],
    draw: s => {
      const at = p => [p[0] * 6 + 20, 320 - p[1] * 6];
      return `<svg viewBox="0 0 640 340">
        ${s.band !== undefined ? `<rect x="${(s.cut - s.band) * 6 + 20}" y="0" width="${s.band * 12}" height="340" fill="#8b4dff" opacity=".15"/>` : ''}
        ${s.cut !== undefined ? line([s.cut * 6 + 20, 0], [s.cut * 6 + 20, 340], '#8b4dff') : ''}
        ${s.best ? line(at(s.best[0]), at(s.best[1]), '#22a565', 4) : ''}${s.pair ? line(at(s.pair[0]), at(s.pair[1]), '#f5b83d', 2) : ''}
        ${s.points.map(p => `<circle cx="${at(p)[0]}" cy="${at(p)[1]}" r="5" fill="${s.range && (p[0] < s.range[0] || p[0] > s.range[1]) ? '#3a427f' : '#2e90fa'}"><title>${p}</title></circle>`).join('')}</svg>`;
    },
    notes: {
      correctness: `Precondición: al menos 2 puntos. Postcondición: se devuelve la distancia mínima entre dos de ellos.
Inducción en |Q|. Con |Q| ≤ 3 se prueban todos los pares. Si |Q| > 3, se divide por la recta x = xm en dos mitades estrictamente menores (por eso termina); el par óptimo está en la izquierda, en la derecha o cruza. Por hipótesis de inducción, d es el mínimo de los dos primeros casos.
Si un par cruzado está a distancia < d, ambos puntos distan menos de d de la recta, así que están en la franja S. Ordenada S por y, sea p el de menor posición; el otro, q, cumple y(q) − y(p) < d y está en un rectángulo de 2d × d sobre p. Cada cuadrado d × d de ese rectángulo pertenece a una mitad, cuyos puntos distan entre sí al menos d, y por tanto contiene a lo sumo 4. Hay a lo sumo 8 puntos contando p: q está entre los 7 siguientes.`,
      complexity: `Esta implementación ordena la franja por y en cada llamada: T(n) = 2T(n/2) + O(n log n) = O(n log² n). Manteniendo la lista ordenada por y, el paso de combinar es O(n) y T(n) = O(n log n). Memoria: O(n).
La comprobación final por fuerza bruta, O(n²), es solo verificación.`,
      lowerBound: `Ω(n log n) en el modelo de árboles de decisión algebraicos, por reducción desde distinción de elementos: dados a1..an se crean los puntos (ai, 0); la distancia mínima es 0 si y solo si hay repetidos, y la transformación cuesta O(n). Con azar y función piso (rejilla) se logra O(n) esperado, fuera de ese modelo.`,
      error: `Revisar un solo vecino es incorrecto. Puntos 54,18 47,28 44,21 42,0 45,30 52,29: la variante devuelve 5.10 y el mínimo es 2.83. La demostración solo garantiza que q está entre los 7 siguientes, no que sea el inmediato. Con 3 vecinos no encontré contraejemplo en pruebas aleatorias, pero el argumento de arriba no lo demuestra.`
    }
  });
})();

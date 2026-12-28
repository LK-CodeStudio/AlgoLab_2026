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
      snap(ln, `${extra.message ? `${extra.message} ` : ''}Distancia (${p}) – (${q}) = ${d.toFixed(1)}. Mejor hasta ahora: ${delta.toFixed(1)}.`, { pair: [p, q], ...extra });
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
      const strip = part.filter(p => Math.abs(p[0] - x) < d).sort((a, b) => a[1] - b[1] || a[0] - b[0]);
      snap('strip', `Franja central de semiancho δ = ${d.toFixed(1)} con ${strip.length} puntos; se ordenan por y.`, { cut: x, band: d, range, strip, neighbors });
      for (let i = 0; i < strip.length; i++) {
        const last = Math.min(strip.length, i + neighbors + 1);
        for (let j = i + 1; j < last; j++) {
          const p = strip[i], q = strip[j], offset = j - i;
          local = Math.min(local, measure(p, q, 'neighbor', {
            cut: x, band: d, range, strip, stripIndex: i, neighborIndex: j,
            neighbors,
            message: `En la franja ordenada por y, p = (${p}) compara con el siguiente ${offset} (máximo ${neighbors} siguientes): q = (${q}).`
          }));
        }
      }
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
      const strip = s.strip || [];
      const order = strip.length ? `<div class="closest-strip-order">
        <strong>Franja ordenada por y (cada punto mira hasta ${s.neighbors || 7} posiciones siguientes):</strong>
        <ol>${strip.map((p, i) => {
          const classes = [
            i === s.stripIndex ? 'current' : '',
            s.stripIndex !== undefined && i > s.stripIndex && i <= s.stripIndex + s.neighbors ? 'window' : '',
            i === s.neighborIndex ? 'compared' : ''
          ].filter(Boolean).join(' ');
          return `<li class="${classes}"><span>${i + 1}</span><b>(${p[0]}, ${p[1]})</b></li>`;
        }).join('')}</ol>
        ${s.stripIndex !== undefined ? `<p>Ventana de candidatos: posiciones ${s.stripIndex + 2}–${Math.min(strip.length, s.stripIndex + s.neighbors + 1)}; pareja actual marcada.</p>` : ''}
      </div>` : '';
      return `<svg viewBox="0 0 640 340">
        ${s.band !== undefined ? `<rect x="${(s.cut - s.band) * 6 + 20}" y="0" width="${s.band * 12}" height="340" fill="#8b4dff" opacity=".15"/>` : ''}
        ${s.cut !== undefined ? line([s.cut * 6 + 20, 0], [s.cut * 6 + 20, 340], '#8b4dff') : ''}
        ${s.best ? line(at(s.best[0]), at(s.best[1]), '#22a565', 4) : ''}${s.pair ? line(at(s.pair[0]), at(s.pair[1]), '#f5b83d', 2) : ''}
        ${s.points.map(p => {
          const i = strip.indexOf(p);
          const fill = s.range && (p[0] < s.range[0] || p[0] > s.range[1]) ? '#3a427f'
            : i === s.stripIndex ? '#f5b83d'
              : i === s.neighborIndex ? '#22a565'
                : i >= 0 ? '#a78bfa' : '#2e90fa';
          return `<circle cx="${at(p)[0]}" cy="${at(p)[1]}" r="5" fill="${fill}"><title>${p}</title></circle>`;
        }).join('')}</svg>${order}`;
    },
    notes: {
      problem: `Entrada: una sucesión P de n ≥ 2 puntos del plano.
Distancia euclídea: dist(p,q) = √((p_x−q_x)² + (p_y−q_y)²).
Salida: el valor δ* = mín {dist(pᵢ,pⱼ) : i < j} y un par que lo alcanza. Puntos repetidos cuentan como distintos, y en ese caso δ* = 0.`,
      correctness: `Teorema. rec(Q) devuelve la distancia mínima entre dos puntos de Q, para Q ordenado por x con |Q| ≥ 2.
Demostración. Inducción fuerte en |Q|. Base: con |Q| ≤ 3 se prueban todos los pares. Paso: con |Q| ≥ 4 ambas mitades L y R tienen al menos 2 puntos y son estrictamente menores (terminación). Sea x_m la abscisa del primer punto de R; todo punto de L tiene x ≤ x_m y todo punto de R tiene x ≥ x_m. Por hipótesis, d = mín(rec(L), rec(R)) es el mínimo de los pares contenidos en una mitad. Falta ver que todo par cruzado p ∈ L, q ∈ R con dist(p,q) < d se examina.
Lema 1. p y q están en la franja S = {z ∈ Q : |z_x − x_m| < d}.
Demostración. x_m − p_x ≤ q_x − p_x ≤ dist(p,q) < d, y análogamente para q. ∎
Lema 2 (empaquetamiento). Un cuadrado cerrado de lado d > 0 contiene a lo sumo 4 puntos a distancia mutua ≥ d.
Demostración. Se divide en cuatro cuadrados de lado d/2, de diámetro d/√2 < d: cada uno contiene a lo sumo un punto. ∎
Lema 3. Si S está ordenada por y, los dos puntos del par distan a lo sumo 7 posiciones.
Demostración. Sea u el que aparece primero y v el otro, con 0 ≤ v_y − u_y < d. Los puntos de S entre u y v están en el rectángulo [x_m−d, x_m+d] × [u_y, u_y+d], formado por un cuadrado para L y otro para R. Por el Lema 2 cada uno tiene a lo sumo 4 puntos de su mitad (que distan entre sí ≥ d). Hay a lo sumo 8 contando u, luego v está entre los 7 siguientes. ∎
Si d = 0 no hay par que mejorar. Así, el valor devuelto es el mínimo de los tres casos, que cubren todos los pares, y siempre es la distancia de un par real. ∎`,
      complexity: `Sea T(n) el coste de rec sobre n puntos. Cada llamada divide, filtra la franja (O(n)), la ordena por y (O(n log n)) y calcula a lo sumo 7·|S| distancias (O(n)).
Teorema. T(n) = 2T(n/2) + O(n log n) = O(n log² n).
Demostración. El nivel k del árbol de recursión tiene 2^k subproblemas de tamaño ≈ n/2^k, con coste total O(n log(n/2^k)). Sumando sobre log₂ n niveles se obtiene O(n log² n). ∎
Mejora: si cada llamada devuelve además sus puntos ordenados por y, se obtiene el orden de Q por mezcla en O(n); entonces T(n) = 2T(n/2) + O(n) = O(n log n).
Memoria extra: O(n). La fuerza bruta final, O(n²), es solo verificación de la app.`,
      lowerBound: `Modelo: árbol de decisión algebraico.
Teorema. Hallar el par más cercano requiere Ω(n log n).
Demostración. Distinción de elementos (¿son distintos a₁, …, aₙ?) requiere Ω(n log n) en este modelo (Ben-Or, 1983; citado). Dada una instancia, se construyen en O(n) los puntos (aᵢ, 0). Hay un repetido si y solo si δ* = 0. Si el par más cercano se hallara en o(n log n), también se decidiría la distinción en o(n log n). ∎
El algoritmo con mezcla por y es óptimo en este modelo; la versión de la app queda a un factor log n. Con azar y función piso (rejilla), fuera del modelo, se logra O(n) esperado (citado).`,
      error: `Revisar un solo vecino es incorrecto. Puntos 54,18 47,28 44,21 42,0 45,30 52,29: la variante devuelve 5.10 y el mínimo es 2.83. La demostración solo garantiza que q está entre los 7 siguientes, no que sea el inmediato. Con 3 vecinos no encontré contraejemplo en pruebas aleatorias, pero el argumento de arriba no lo demuestra.`
    }
  });
})();

// Lecture 3: Majority element (Boyer-Moore)
(function () {
  'use strict';
  const { esc } = AlgoLab.ui;
  const { words, need } = AlgoLab.inputs;
  const { recorder } = AlgoLab;

  function majority(A, verify = true) {
    const [steps, emit] = recorder(), stats = { count: 0 };
    let cand = null;
    const snap = (ln, msg, i, extra = {}) => emit(ln, msg, { A, i, cand, ...extra }, stats);
    A.forEach((x, i) => {
      if (stats.count === 0) { cand = x; stats.count = 1; snap('candidate', `Contador en 0: ${x} pasa a ser candidato.`, i); }
      else if (x === cand) { stats.count++; snap('goUp', `${x} coincide con el candidato: sube el contador.`, i); }
      else { stats.count--; snap('cancel', `${x} ≠ ${cand}: se cancelan.`, i); }
    });
    const times = cand === null ? 0 : A.filter(x => x === cand).length;
    const isMajority = cand !== null && 2 * times > A.length;
    const truth = A.find(x => 2 * A.filter(y => y === x).length > A.length) ?? null;
    const result = verify ? (isMajority ? cand : null) : (stats.count > 0 ? cand : null);
    snap('end', `${verify ? `Verificación: ${cand ?? 'no hay candidato'} aparece ${times} de ${A.length} veces.` : 'Atajo: se confía en el contador.'} Respuesta: ${result ?? 'no hay mayoría'}. ${result === truth ? 'Es correcta.' : '¡Es INCORRECTA!'}`, -1, { times, isMajority });
    return { steps, result, truth };
  }

  globalThis.Algo.majority = majority;

  AlgoLab.register({
    id: 'majority',
    name: 'Mayoría (Boyer-Moore)',
    cat: 'Curso',
    chapter: 3,
    desc: 'Elemento que aparece más de n/2 veces, comparando solo por igualdad.',
    thumb: 'search',
    input: { items: 'B B A C A A B A A', variant: 'verify' },
    labels: { items: 'Elementos', variant: 'Versión' },
    options: { variant: { verify: 'Con segunda pasada', shortcut: 'Atajo sin verificar (error plantado)' } },
    parse: i => { const A = words(i.items); need(A.length >= 1 && A.length <= 30, 'Escribe de 1 a 30 elementos.'); return { A, verify: i.variant === 'verify' }; },
    run: p => majority(p.A, p.verify).steps,
    stats: { count: 'Contador' },
    code: [
      'def mayoria(A):',
      '    candidato, c = None, 0',
      '    for x in A:',
      '        if c == 0:',
      ['            candidato, c = x, 1', 'candidate'],
      '        elif x == candidato:',
      ['            c += 1', 'goUp'],
      '        else:',
      ['            c -= 1', 'cancel'],
      ['    return candidato if 2 * A.count(candidato) > len(A) else None', 'end']
    ],
    draw: s => `<div class="cells">${s.A.map((x, k) => `<div class="cell ${k === s.i ? 'active' : x === s.cand ? 'done' : ''}">${k}<b>${esc(x)}</b></div>`).join('')}</div>
      <h2>Candidato: ${esc(s.cand ?? '—')}</h2>
      ${s.line === 'end'
        ? `<div class="majority-result ${s.isMajority ? 'majority-yes' : 'majority-no'}" role="status">
            <strong>${s.cand === null ? 'No hay mayoría' : s.isMajority ? 'Sí es mayoría' : 'No es mayoría'}</strong>
            <span>${s.times} de ${s.A.length} apariciones; se requiere más de ${s.A.length}/2.</span>
          </div>`
        : `<p class="muted">Contador de cancelación: ${s.stats.count}</p>`}`,
    notes: {
      problem: `Entrada: una sucesión A[0..n−1], n ≥ 1, de elementos sobre los que solo se puede preguntar si dos son iguales (no hay orden ni hash).
Definición. m es mayoritario si |{i : A[i] = m}| > n/2. Hay a lo sumo uno, porque dos sumarían más de n apariciones.
Salida: el elemento mayoritario si existe; si no, «no hay mayoría».`,
      correctness: `Invariante. Tras procesar un prefijo, sus posiciones se pueden dividir en c posiciones «libres», todas con el valor del candidato, y el resto agrupado en parejas de valores distintos.
Demostración. Inducción en la longitud del prefijo. Vacío: c = 0. Sea x el nuevo elemento. Si c = 0, todo está emparejado; x pasa a candidato y queda libre (c = 1). Si c > 0 y x es el candidato, x queda libre (c+1). Si c > 0 y x es distinto, se empareja x con una posición libre (c−1). En los tres casos se conserva la partición. ∎
Teorema 1. Si existe un mayoritario m, al final es el candidato.
Demostración. Supóngase que no lo es (o c = 0). Las posiciones libres no contienen m y cada pareja contiene a lo sumo una m. Entonces m aparece a lo sumo ⌊n/2⌋ veces. Contradicción. ∎
Teorema 2. El algoritmo completo es correcto.
Demostración. La segunda pasada cuenta las apariciones del candidato y lo devuelve solo si superan n/2. Si hay mayoría, es el candidato (Teorema 1) y se devuelve; si no la hay, ningún elemento pasa la prueba. Termina porque son dos recorridos finitos. ∎
El recíproco del Teorema 1 es falso: que haya candidato no implica que haya mayoría.`,
      complexity: `Primera pasada: n iteraciones, con a lo sumo una prueba de igualdad por iteración (ninguna cuando c = 0). Segunda pasada: n pruebas.
Total: a lo sumo 2n−1 pruebas y Θ(n) tiempo en todos los casos.
Memoria extra: un candidato y un contador, O(1) celdas (O(log n) bits para el contador).`,
      lowerBound: `Teorema. Todo algoritmo determinista que use pruebas de igualdad necesita Ω(n) pruebas en el peor caso.
Demostración (adversario). Se ejecuta el algoritmo con todos los elementos iguales a a; debe responder a. Supongamos que las pruebas involucran a lo sumo ⌊n/2⌋ posiciones. El adversario sustituye las posiciones no involucradas, que son al menos ⌈n/2⌉, por valores nuevos y distintos. Todas las pruebas realizadas dan lo mismo, así que la respuesta sigue siendo a, pero a aparece a lo sumo ⌊n/2⌋ veces: es incorrecta. Luego se involucran al menos ⌊n/2⌋+1 posiciones y, como cada prueba involucra dos, se hacen al menos ⌈(⌊n/2⌋+1)/2⌉ pruebas. ∎
Boyer-Moore es óptimo en orden, con memoria constante.`,
      error: `El atajo devuelve el candidato si c > 0. Con A B C responde C, que no es mayoría. El invariante solo dice «si hay mayoría, es el candidato»; la recíproca es falsa.`
    }
  });
})();

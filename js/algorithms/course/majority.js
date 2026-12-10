// Lecture 3: Majority element (Boyer-Moore)
(function () {
  'use strict';
  const { esc } = AlgoLab.ui;
  const { words, need } = AlgoLab.inputs;
  const { recorder } = AlgoLab;

  function majority(A, verify = true) {
    const [steps, emit] = recorder(), stats = { count: 0 };
    let cand = null;
    const snap = (ln, msg, i) => emit(ln, msg, { A, i, cand }, stats);
    A.forEach((x, i) => {
      if (stats.count === 0) { cand = x; stats.count = 1; snap('candidate', `Contador en 0: ${x} pasa a ser candidato.`, i); }
      else if (x === cand) { stats.count++; snap('goUp', `${x} coincide con el candidato: sube el contador.`, i); }
      else { stats.count--; snap('cancel', `${x} ≠ ${cand}: se cancelan.`, i); }
    });
    const times = A.filter(x => x === cand).length;
    const truth = A.find(x => 2 * A.filter(y => y === x).length > A.length) ?? null;
    const result = verify ? (2 * times > A.length ? cand : null) : (stats.count > 0 ? cand : null);
    snap('end', `${verify ? `Verificación: ${cand} aparece ${times} de ${A.length} veces.` : 'Atajo: se confía en el contador.'} Respuesta: ${result ?? 'no hay mayoría'}. ${result === truth ? 'Es correcta.' : '¡Es INCORRECTA!'}`, -1);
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
    draw: s => `<div class="cells">${s.A.map((x, k) => `<div class="cell ${k === s.i ? 'active' : x === s.cand ? 'done' : ''}">${k}<b>${esc(x)}</b></div>`).join('')}</div><h2>Candidato: ${esc(s.cand ?? '—')}</h2>`,
    notes: {
      correctness: `Invariante: tras procesar un prefijo, este se puede separar en c copias del candidato sin emparejar y el resto emparejado en parejas de elementos distintos.
Inicio: prefijo vacío, c = 0. Paso: si c = 0, todo estaba emparejado y x queda como única copia libre; si x es el candidato, hay una copia libre más; si no, x se empareja con una copia libre (existe, pues c > 0).
Al final, supongamos que m aparece más de n/2 veces y no es el candidato. Los elementos libres no son m y cada pareja contiene a lo sumo un m, así que m aparece a lo sumo n/2 veces: contradicción. Por tanto, si hay mayoría es el candidato, y la segunda pasada decide si lo es. Termina porque son dos recorridos finitos.`,
      complexity: `Primera pasada: n iteraciones, a lo sumo una comparación por iteración. Segunda: n comparaciones. Total Θ(n) y O(1) de memoria extra.`,
      lowerBound: `Ω(n). Sea una entrada con todos los elementos iguales a a. Si el algoritmo responde a habiendo comparado a lo sumo ⌊n/2⌋ posiciones, el adversario sustituye las no comparadas (al menos la mitad) por valores nuevos y distintos. Las comparaciones dan lo mismo, pero a ya no es mayoría. Hay que examinar más de n/2 posiciones, y cada comparación examina a lo sumo dos.`,
      error: `El atajo devuelve el candidato si c > 0. Con A B C responde C, que no es mayoría. El invariante solo dice «si hay mayoría, es el candidato»; la recíproca es falsa.`
    }
  });
})();

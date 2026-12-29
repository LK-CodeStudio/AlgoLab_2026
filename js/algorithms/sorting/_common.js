// Sorting utilities: tracing and measuring.
(function () {
  'use strict';
  const Algo = globalThis.Algo;

  Algo.SORTS = {};

  function traceSort(fn, input) {
    const a = input.slice(), c = { comparisons: 0, writes: 0 }, steps = [];
    const t = (line, msg, hl = {}) => steps.push({
      line, msg, arr: a.slice(), stats: { ...c },
      hl: {
        active: hl.active, pivot: hl.pivot, range: hl.range, done: hl.done && hl.done.slice(),
        merge: hl.merge && {
          ...hl.merge,
          left: hl.merge.left.slice(),
          right: hl.merge.right.slice(),
          output: hl.merge.output.slice()
        }
      }
    });
    t(null, 'Arreglo inicial.');
    fn(a, c, t);
    t(null, 'Arreglo ordenado.', { done: a.map((_, i) => i) });
    return steps;
  }

  function seeded(seed) {
    return () => {
      seed = (seed + 0x6d2b79f5) | 0;
      let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
      return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeInput(n, type, seed = 1) {
    const rnd = seeded(seed);
    const a = Array.from({ length: n }, () => Math.floor(rnd() * n * 10));
    if (type === 'sorted') a.sort((x, y) => x - y);
    if (type === 'reversed') a.sort((x, y) => y - x);
    if (type === 'few') return a.map(v => v % 5);
    return a;
  }

  // Real mean time in ms; comparisons and writes are averaged.
  // A write is one assignment into the array being sorted (a swap is two).
  function benchmark(id, n, type, reps, now = () => performance.now()) {
    let time = 0, comparisons = 0, writes = 0;
    const warmup = makeInput(Math.min(n, 100), type, 0);
    Algo.SORTS[id](warmup, { comparisons: 0, writes: 0 }, null);
    for (let r = 0; r < reps; r++) {
      const a = makeInput(n, type, r + 1), c = { comparisons: 0, writes: 0 };
      const t0 = now();
      Algo.SORTS[id](a, c, null);
      time += now() - t0;
      comparisons += c.comparisons;
      writes += c.writes;
    }
    return { time: time / reps, comparisons: Math.round(comparisons / reps), writes: Math.round(writes / reps) };
  }

  Object.assign(Algo, { traceSort, makeInput, benchmark });
})();

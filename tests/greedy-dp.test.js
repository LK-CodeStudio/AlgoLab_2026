const { assert, test, rnd, many } = require('./util');
const A = globalThis.Algo;

test('course: earliest deadline is optimal; shortest first is not always', () => {
  many(n => { const r = A.schedule(Array.from({ length: Math.min(n, 6) }, (_, i) => ({ id: i + 1, t: 1 + rnd(5), d: 1 + rnd(15) })), 'deadline'); assert.equal(r.result, r.optimum); });
  const bad = A.schedule([{ id: 1, t: 1, d: 100 }, { id: 2, t: 10, d: 10 }], 'shortest');
  assert.ok(bad.result > bad.optimum);
});

test('course: Belady never misses more than LRU or FIFO', () => many(() => {
  const seq = Array.from({ length: 15 }, () => 'abcde'[rnd(5)]), best = A.cache(seq, 3, 'belady').misses;
  for (const p of ['lru', 'fifo', 'window']) assert.ok(best <= A.cache(seq, 3, p).misses);
}));

test('course: tree DP', () => many(n => {
  const w = Array.from({ length: n }, () => rnd(10)), parents = Array.from({ length: n - 1 }, (_, i) => rnd(i + 1));
  let best = 0;
  for (let m = 0; m < 1 << n; m++)
    if (parents.every((p, i) => !(m >> p & 1 && m >> (i + 1) & 1))) best = Math.max(best, w.reduce((s, x, v) => s + (m >> v & 1) * x, 0));
  const r = A.treeMIS(w, parents);
  assert.equal(r.result, best);
  assert.equal(r.optimum, best);
}));

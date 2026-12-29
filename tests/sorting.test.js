const { assert, test } = require('./util');
const A = globalThis.Algo;
const num = (x, y) => x - y;

test('the 5 sorts agree with the reference order', () => {
  for (const [id, sort] of Object.entries(A.SORTS))
    for (const type of ['random', 'sorted', 'reversed', 'few'])
      for (const n of [0, 1, 2, 7, 64, 500]) {
        const input = A.makeInput(n, type, n + 3), a = input.slice();
        sort(a, { comparisons: 0, writes: 0 }, null);
        assert.deepEqual(a, input.slice().sort(num), `${id} ${type} n=${n}`);
      }
});

test('the trace ends with the sorted array', () => {
  for (const sort of Object.values(A.SORTS))
    assert.deepEqual(A.traceSort(sort, [12, 7, 18, 5, 11, 9]).at(-1).arr, [5, 7, 9, 11, 12, 18]);
});

test('merge sort traces comparisons separately from writes into the output', () => {
  const steps = A.traceSort(A.SORTS.merge, [4, 1, 3, 2]);
  const frames = steps.filter(step => step.hl.merge);
  const comparison = frames.find(step => step.hl.merge.phase === 'compare');
  const write = frames.find(step => step.hl.merge.phase === 'write');

  assert.ok(comparison);
  assert.ok(write);
  assert.equal(comparison.msg, 'Se comparan 4 y 1; se elige 1.');
  assert.deepEqual(comparison.hl.merge.output, []);
  assert.equal(write.msg, 'Se escribe 1 en A[0].');
  assert.deepEqual(write.hl.merge.output, [1]);
  assert.equal(write.stats.comparisons, comparison.stats.comparisons);
  assert.equal(write.stats.writes, comparison.stats.writes + 1);
  assert.equal(frames.at(-1).hl.merge.phase, 'done');
  assert.deepEqual(frames.at(-1).arr, [1, 2, 3, 4]);

  const algorithm = AlgoLab.find('merge');
  const html = algorithm.draw(comparison, { values: [4, 1, 3, 2] }, algorithm);
  assert.match(html, /Izquierdo/);
  assert.match(html, /Derecho/);
  assert.match(html, /class="merge-item active"/);
});

test('bubble sort on reversed input makes n(n-1)/2 comparisons', () => {
  assert.equal(A.benchmark('bubble', 1000, 'reversed', 1).comparisons, 499500);
});

test('writes use the same unit in the five sorts', () => {
  for (const sort of Object.values(A.SORTS)) {
    const c = { comparisons: 0, writes: 0 };
    sort([2, 1], c, null);
    assert.equal(c.writes, 2);
  }
});

test('the exponents quoted in the conclusions match the measurements', () => {
  const { EXPONENTS, exponent } = AlgoLab.measures, sizes = [100, 300, 1000, 3000, 10000];
  for (const [type, expected] of Object.entries(EXPONENTS))
    for (const [id, k] of Object.entries(expected)) {
      const measured = exponent(sizes, sizes.map(n => A.benchmark(id, n, type, 3).comparisons));
      assert.equal(measured.toFixed(2), k.toFixed(2), `${id} ${type}`);
    }
});

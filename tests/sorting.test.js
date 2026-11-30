const { assert, test } = require('./util');
const A = globalThis.Algo;
const num = (x, y) => x - y;

test('the 5 sorts agree with the reference order', () => {
  for (const [id, sort] of Object.entries(A.SORTS))
    for (const type of ['random', 'sorted', 'reversed', 'few'])
      for (const n of [0, 1, 2, 7, 64, 500]) {
        const input = A.makeInput(n, type, n + 3), a = input.slice();
        sort(a, { comparisons: 0, moves: 0 }, null);
        assert.deepEqual(a, input.slice().sort(num), `${id} ${type} n=${n}`);
      }
});

test('the trace ends with the sorted array', () => {
  for (const sort of Object.values(A.SORTS))
    assert.deepEqual(A.traceSort(sort, [12, 7, 18, 5, 11, 9]).at(-1).arr, [5, 7, 9, 11, 12, 18]);
});

test('bubble sort on reversed input makes n(n-1)/2 comparisons', () => {
  assert.equal(A.benchmark('bubble', 1000, 'reversed', 1).comparisons, 499500);
});

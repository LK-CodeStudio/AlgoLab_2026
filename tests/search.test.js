const { assert, test } = require('./util');
const A = globalThis.Algo;

test('linear and binary search', () => {
  const a = [1, 3, 5, 7, 9, 11];
  for (const fn of [A.linearSearch, A.binarySearch]) {
    a.forEach((v, i) => assert.equal(fn(a, v, { comparisons: 0 }, null), i));
    for (const v of [0, 4, 12]) assert.equal(fn(a, v, { comparisons: 0 }, null), -1);
  }
});

test('KMP: LPS table and matches (against brute force)', () => {
  assert.deepEqual(A.buildLPS('ABABC'), [0, 0, 1, 2, 0]);
  for (const [t, p] of [['ABABABCABAABCA', 'ABABC'], ['AAAAAA', 'AA'], ['ABC', 'D'], ['ABC', 'ABCD']]) {
    const expected = [...t].map((_, i) => i).filter(i => t.startsWith(p, i));
    assert.deepEqual(A.kmpSearch(t, p).matches, expected, `${p} in ${t}`);
  }
});

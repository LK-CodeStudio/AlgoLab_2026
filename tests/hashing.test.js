const { assert, test } = require('./util');
const A = globalThis.Algo;

test('consistent hashing: adding a node only moves keys to it', () => {
  const keys = Array.from({ length: 500 }, (_, i) => 'k' + i);
  for (const r of [1, 10, 100]) {
    const before = A.assign(keys, ['A', 'B', 'C', 'D'], r);
    const after = A.assign(keys, ['A', 'B', 'C', 'D', 'E'], r);
    for (const k of keys) assert.ok(before[k] === after[k] || after[k] === 'E');
    assert.deepEqual(A.assign(keys, ['A', 'B', 'C', 'D'], r), before);
  }
});

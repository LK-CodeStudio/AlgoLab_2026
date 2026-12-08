const { assert, test } = require('./util');
const A = globalThis.Algo;

test('stack, queue and binary search tree', () => {
  assert.deepEqual(A.traceLinear('stack', [1, 2, 3, 'x']).at(-1).items, [1, 2]);
  assert.deepEqual(A.traceLinear('queue', [1, 2, 3, 'x']).at(-1).items, [2, 3]);
  assert.equal(A.traceBST([8, 3, 10, 1], 1).at(-1).found, true);
  assert.equal(A.traceBST([8, 3, 10, 1], 9).at(-1).found, false);
});

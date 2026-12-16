const { assert, test, rnd, many } = require('./util');
const A = globalThis.Algo;

test('course: Dinic matches the minimum cut and distances grow', () => many(n => {
  const names = ['s', ...Array.from({ length: n }, (_, i) => 'v' + i), 't'], edges = [];
  for (const u of names) for (const v of names) if (u !== v && rnd(10) < 4) edges.push([u, v, 1 + rnd(9)]);
  const r = A.dinic(edges, 's', 't');
  assert.equal(r.value, r.cut);
  assert.ok(r.distances.every((d, i) => !i || d > r.distances[i - 1]));
  assert.equal(A.dinic(edges, 's', 't', true).value, r.cut);
}));

test('course: the Dinic variant uses more phases', () => {
  const e = 's-a:4 a-b:2 a-c:2 b-d:1 b-e:1 c-d:1 c-e:1 d-t:2 e-t:2'.split(' ').map(x => { const [, u, v, c] = x.match(/(\w)-(\w):(\d)/); return [u, v, +c]; });
  assert.equal(A.dinic(e, 's', 't').distances.length, 1);
  assert.deepEqual(A.dinic(e, 's', 't', true).distances, [4, 4, 4, 4]);
});

const { assert, test, rnd, many } = require('./util');
const A = globalThis.Algo;

test('course: the 3-SAT reduction agrees with brute force', () => many(n => {
  const phi = Array.from({ length: 1 + rnd(6) }, () => { const v = [1, 2, 3, 4].sort(() => rnd(3) - 1).slice(0, 3); return v.map(x => rnd(2) ? x : -x); });
  const r = A.reduceSAT(phi);
  assert.equal(r.found, r.satisfiable);
  if (r.found) assert.ok(phi.every(c => c.some(l => r.assignment[Math.abs(l)] === l > 0)));
  const bad = A.reduceSAT([[1, 2, 3], [1, 2, -3]], true);
  assert.ok(bad.satisfiable && !bad.found);
}));

test('course: vertex cover ratio is at most 2', () => many(n => {
  const edges = [];
  for (let u = 0; u < n; u++) for (let v = u + 1; v < n; v++) if (rnd(2)) edges.push([u, v]);
  const r = A.vertexCover(n, edges);
  assert.ok(edges.every(([u, v]) => r.cover.has(u) || r.cover.has(v)) && r.cover.size <= 2 * r.optimum);
}));

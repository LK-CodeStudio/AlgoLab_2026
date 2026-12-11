const { assert, test, rnd, many } = require('./util');
const A = globalThis.Algo;

test('course: closest pair', () => many(n => {
  const r = A.closestPair(Array.from({ length: n + 6 }, () => [rnd(101), rnd(51)]));
  assert.ok(Math.abs(r.result - r.optimum) < 1e-9);
}));

test('course: majority is correct and the shortcut fails on A B C', () => {
  many(n => { const r = A.majority(Array.from({ length: n }, () => 'AAB C'.replace(' ', '')[rnd(4)])); assert.equal(r.result, r.truth); });
  const bad = A.majority(['A', 'B', 'C'], false);
  assert.notEqual(bad.result, bad.truth);
});

test('course: Gale-Shapley leaves no blocking pairs', () => many(n => {
  const perm = () => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pa = Array.from({ length: n }, perm), pb = Array.from({ length: n }, perm), { partner } = A.galeShapley(pa, pb);
  pa.forEach((list, a) => list.slice(0, list.indexOf(partner.indexOf(a))).forEach(b => assert.ok(pb[b].indexOf(a) > pb[b].indexOf(partner[b]))));
}));

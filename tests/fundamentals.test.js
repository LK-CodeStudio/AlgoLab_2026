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

test('course: majority visualization labels the candidate verdict', () => {
  const draw = AlgoLab.find('majority').draw;
  const majority = draw(A.majority(['A', 'A', 'B'], true).steps.at(-1));
  const notMajority = draw(A.majority(['A', 'B', 'C'], false).steps.at(-1));
  assert.match(majority, /Sí es mayoría/);
  assert.match(majority, /2 de 3 apariciones/);
  assert.match(notMajority, /No es mayoría/);
});

test('course: closest-pair strip comparisons follow the next seven points by y', () => {
  const algo = AlgoLab.find('closest-pair');
  const { steps } = A.closestPair([
    [5, 8], [12, 40], [20, 15], [28, 33], [35, 5], [41, 27], [47, 45],
    [50, 20], [58, 38], [63, 9], [70, 30], [78, 18], [84, 42], [92, 12]
  ]);
  const comparisons = steps.filter(step => step.line === 'neighbor');
  assert.ok(comparisons.length > 0);
  for (const step of comparisons) {
    assert.deepEqual(step.strip.map(point => point[1]), step.strip.map(point => point[1]).slice().sort((a, b) => a - b));
    assert.ok(step.neighborIndex > step.stripIndex);
    assert.ok(step.neighborIndex <= step.stripIndex + 7);
    assert.deepEqual(step.pair, [step.strip[step.stripIndex], step.strip[step.neighborIndex]]);
    assert.match(step.msg, /franja ordenada por y/);
  }
  const view = algo.draw(comparisons[0]);
  assert.match(view, /Franja ordenada por y/);
  assert.match(view, /class="window/);
  assert.match(view, /class="[^"]*\bcompared\b/);
  const threeNeighborStrip = algo.run(algo.parse({ ...algo.input, neighbors: '3' })).find(step => step.line === 'strip');
  assert.match(algo.draw(threeNeighborStrip), /hasta 3 posiciones siguientes/);
});

test('course: stable-matching example shows a receiver replacing a partner', () => {
  const algo = AlgoLab.find('stable-matching');
  const steps = algo.run(algo.parse(algo.input));
  const replacement = steps.find(step => step.line === 'replace');
  assert.ok(replacement);
  assert.equal(replacement.a, 1);
  assert.equal(replacement.b, 0);
  assert.equal(replacement.partner[0], 1);
  assert.ok(replacement.free.includes(0));
});

test('course: Gale-Shapley leaves no blocking pairs', () => many(n => {
  const perm = () => { const a = [...Array(n).keys()]; for (let i = n - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pa = Array.from({ length: n }, perm), pb = Array.from({ length: n }, perm), { partner } = A.galeShapley(pa, pb);
  pa.forEach((list, a) => list.slice(0, list.indexOf(partner.indexOf(a))).forEach(b => assert.ok(pb[b].indexOf(a) > pb[b].indexOf(partner[b]))));
}));

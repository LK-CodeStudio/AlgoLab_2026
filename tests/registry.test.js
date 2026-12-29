// Contract every registered algorithm must satisfy.
const fs = require('fs'), path = require('path');
const { assert, test } = require('./util');
const root = path.join(__dirname, '..');

test('registry: every algorithm file is included in index.html', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const walk = dir => !fs.existsSync(dir) ? [] : fs.readdirSync(dir, { withFileTypes: true })
    .flatMap(e => e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]);
  for (const file of walk(path.join(root, 'js'))) assert.ok(html.includes(path.relative(root, file).split(path.sep).join('/')), 'missing ' + file);
});

test('registry: line tags, metrics and notes of every algorithm', () => {
  for (const a of AlgoLab.algorithms) {
    assert.deepEqual(Object.keys(a.notes), ['problem', 'correctness', 'complexity', 'lowerBound', 'error'], a.id);
    if (a.view) continue;
    const tags = a.code.filter(Array.isArray).map(l => l[1]);
    assert.equal(new Set(tags).size, tags.length, a.id + ': duplicate tags');
    const inputs = [a.input];
    for (const [key, values] of Object.entries(a.options || {})) for (const v of Object.keys(values)) inputs.push({ ...a.input, [key]: v });
    for (const input of inputs)
      for (const step of a.run(a.parse(input))) {
        assert.ok(step.line === null || tags.includes(step.line), `${a.id}: unknown tag ${step.line}`);
        for (const k of Object.keys(step.stats)) assert.ok(a.stats[k], `${a.id}: unnamed metric ${k}`);
      }
  }
});

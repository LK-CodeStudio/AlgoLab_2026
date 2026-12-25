const path = require('path');
const { spawnSync } = require('child_process');
const { test, assert } = require('./util');

for (const script of ['dinic.py', 'belady_cache.py']) {
  test(`Python implementation: ${script}`, () => {
    const result = spawnSync('python3', [path.join(__dirname, '..', 'python', script)], { encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr || result.stdout);
    assert.match(result.stdout, /agree with the oracle/);
  });
}

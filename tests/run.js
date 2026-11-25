// Run with:  node tests/run.js
// Loads the same files as index.html (except the router, which needs a browser).
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const scripts = [...fs.readFileSync(path.join(root, 'index.html'), 'utf8').matchAll(/<script src="([^"]+)"/g)].map(m => m[1]);
for (const file of scripts) if (file !== 'js/core/app.js') require(path.join(root, file));
for (const file of fs.readdirSync(__dirname).sort()) if (file.endsWith('.test.js')) require('./' + file);
console.log(`\n${require('./util').count()} tests passed`);

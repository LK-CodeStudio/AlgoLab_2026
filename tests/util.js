// Tiny test framework, no dependencies.
const assert = require('assert/strict');
let total = 0, seed = 7;
const test = (name, fn) => { fn(); total++; console.log('✓', name); };
const rnd = n => { seed = (seed * 48271) % 2147483647; return seed % n; };
const many = fn => { for (let k = 0; k < 300; k++) fn(2 + rnd(6)); };
module.exports = { assert, test, rnd, many, count: () => total };

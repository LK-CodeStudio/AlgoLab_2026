// Shared trace for array searches.
(function () {
  'use strict';
  const Algo = globalThis.Algo;

  function traceSearch(fn, input, x, sorted) {
    const a = input.slice(), c = { comparisons: 0 }, steps = [];
    if (sorted) a.sort((p, q) => p - q);
    const t = (line, msg, hl) => steps.push({ line, msg, hl, arr: a, stats: { ...c } });
    t(null, `Se busca el valor ${x}.`, {});
    fn(a, x, c, t);
    return steps;
  }

  Algo.traceSearch = traceSearch;
})();

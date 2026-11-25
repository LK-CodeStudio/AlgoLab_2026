// Reading and validating user input.
(function () {
  'use strict';

  const words = s => String(s).split(/[\s,;]+/).filter(Boolean);
  const need = (ok, msg) => { if (!ok) throw new Error(msg); };
  const number = s => { need(String(s).trim() !== '' && Number.isFinite(+s), 'El valor buscado debe ser un número.'); return +s; };
  // List of numbers; `extra` allows a special symbol (e.g. "x" = extract).
  const numbers = (s, max, extra) => {
    const tokens = words(s);
    need(tokens.length && tokens.length <= max, `Escribe entre 1 y ${max} elementos.`);
    return tokens.map(t => {
      if (extra && t.toLowerCase() === extra) return extra;
      need(Number.isFinite(+t), `«${t}» no es un número.`);
      return +t;
    });
  };
  const text = (s, max, label) => { const v = String(s).trim(); need(v && v.length <= max, `${label}: entre 1 y ${max} caracteres.`); return v; };

  AlgoLab.inputs = { words, need, number, numbers, text };
})();

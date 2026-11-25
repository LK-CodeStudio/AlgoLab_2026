// Central registry: each algorithm and page registers here from its own file.
globalThis.Algo = globalThis.Algo || {};
globalThis.AlgoLab = {
  algorithms: [],
  pages: [],
  register(definition) {
    if (this.find(definition.id)) throw new Error('Duplicate algorithm: ' + definition.id);
    this.algorithms.push(definition);
  },
  page(definition) { this.pages.push(definition); this.pages.sort((a, b) => a.order - b.order); },
  find(id) { return this.algorithms.find(a => a.id === id); }
};

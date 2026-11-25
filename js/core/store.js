// Preferences and history. Without storage the app still works.
(function () {
  'use strict';

  const get = (key, fallback) => { try { return JSON.parse(localStorage.getItem('algolab.' + key)) ?? fallback; } catch { return fallback; } };
  const set = (key, value) => { try { localStorage.setItem('algolab.' + key, JSON.stringify(value)); } catch { /* no storage */ } };

  AlgoLab.store = {
    settings: { speed: 1, reps: 5, ...get('settings', {}) },
    experiments: get('experiments', []),
    save() { set('settings', this.settings); set('experiments', this.experiments); }
  };
})();

// Step recorder: each step has a line tag, a message, metrics and state.
AlgoLab.recorder = () => {
  const steps = [];
  return [steps, (line, msg, state, stats) => steps.push({ line, msg, stats: { ...stats }, ...state })];
};

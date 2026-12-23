export const normalizeTriggerVariableName = (rawVariableName: string): string =>
  rawVariableName.replace(/^(\{\{)?trigger:[^.}]+/, '$1trigger');

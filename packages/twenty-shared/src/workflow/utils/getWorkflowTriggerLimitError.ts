export const getWorkflowTriggerLimitError = (
  triggers: ReadonlyArray<{ type: string }>,
): string | undefined => {
  const types = triggers.map(({ type }) => type);
  const repeatedType = types.find((type, index) => types.indexOf(type) < index);

  return repeatedType === undefined
    ? undefined
    : `A workflow can have only one ${repeatedType} trigger`;
};

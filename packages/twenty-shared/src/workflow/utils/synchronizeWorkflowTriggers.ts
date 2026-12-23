type TriggerConnections = {
  nextStepIds?: string[] | null;
  position?: { x: number; y: number } | null;
};

export const synchronizeWorkflowTriggers = <
  TTrigger extends TriggerConnections,
>(
  triggers: TTrigger[],
  firstTrigger: TTrigger | null | undefined,
): TTrigger[] =>
  firstTrigger == null
    ? []
    : [
        firstTrigger,
        ...triggers.slice(1).map((trigger) => ({
          ...trigger,
          nextStepIds: firstTrigger.nextStepIds,
          position: firstTrigger.position,
        })),
      ];

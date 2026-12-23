import { isDefined } from 'twenty-shared/utils';
import {
  synchronizeWorkflowTriggers,
  TRIGGER_STEP_ID,
} from 'twenty-shared/workflow';

type NodePosition = { x: number; y: number };

export const applyPositionsToFlow = <
  TFlow extends {
    triggers: { position?: NodePosition | null }[];
    steps: { id: string; position?: NodePosition | null }[] | null;
  },
>({
  flow,
  positions,
}: {
  flow: TFlow | undefined;
  positions: { id: string; position: NodePosition | undefined }[];
}): TFlow | undefined => {
  if (!isDefined(flow)) {
    return flow;
  }

  const positionById = new Map(
    positions.map(({ id, position }) => [id, position]),
  );

  const firstTrigger = flow.triggers[0];

  return {
    ...flow,
    triggers:
      isDefined(firstTrigger) && positionById.has(TRIGGER_STEP_ID)
        ? synchronizeWorkflowTriggers(flow.triggers, {
            ...firstTrigger,
            position: positionById.get(TRIGGER_STEP_ID),
          })
        : flow.triggers,
    steps:
      flow.steps?.map((step) =>
        positionById.has(step.id)
          ? { ...step, position: positionById.get(step.id) }
          : step,
      ) ?? null,
  };
};

import { isDefined } from 'twenty-shared/utils';

type NodePosition = { x: number; y: number };

export const hasUnpositionedWorkflowNode = (flow: {
  triggers: { position?: NodePosition | null }[];
  steps: { position?: NodePosition | null }[] | null;
}): boolean =>
  (isDefined(flow.triggers[0]) && !isDefined(flow.triggers[0]?.position)) ||
  (flow.steps ?? []).some((step) => !isDefined(step.position));

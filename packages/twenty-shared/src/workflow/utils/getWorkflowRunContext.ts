import { isDefined } from '@/utils';
import { type WorkflowRunStepInfos } from '@/workflow/types/WorkflowRunStateStepInfos';

export const getWorkflowRunContext = ({
  flow: { trigger },
  stepInfos,
}: {
  flow: { trigger: { type: string; name?: string } };
  stepInfos: WorkflowRunStepInfos;
}): Record<string, unknown> => ({
  ...Object.fromEntries(
    Object.entries(stepInfos)
      .filter(([, value]) => isDefined(value?.['result']))
      .map(([key, value]) => [key, value?.['result']]),
  ),
  triggeredBy: { type: trigger.type, name: trigger.name ?? trigger.type },
});

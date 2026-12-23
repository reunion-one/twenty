import { type WorkflowTrigger } from '@/workflow/types/Workflow';
import { getWorkflowStepDisplayName } from '@/workflow/utils/getWorkflowStepDisplayName';
import { DatabaseTriggerDefaultLabel } from '@/workflow/workflow-trigger/constants/DatabaseTriggerDefaultLabel';
import { getTriggerDefaultLabel } from '@/workflow/workflow-trigger/utils/getTriggerDefaultLabel';

export const getTriggerDisplayName = (trigger: WorkflowTrigger): string =>
  getWorkflowStepDisplayName({
    name:
      trigger.name === undefined ||
      (trigger.type === 'DATABASE_EVENT' &&
        trigger.name === DatabaseTriggerDefaultLabel.RECORD_EVENT)
        ? getTriggerDefaultLabel(trigger)
        : trigger.name,
    type: trigger.type,
  });

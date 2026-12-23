import { type WorkflowTrigger } from '@/workflow/types/Workflow';
import { isDefined } from 'twenty-shared/utils';
import { TRIGGER_STEP_ID } from 'twenty-shared/workflow';

export const getTriggerOutputSchemaId = (trigger: WorkflowTrigger): string =>
  isDefined(trigger.id) ? `${TRIGGER_STEP_ID}:${trigger.id}` : TRIGGER_STEP_ID;

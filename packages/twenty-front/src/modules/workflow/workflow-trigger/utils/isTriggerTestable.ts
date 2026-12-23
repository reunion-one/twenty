import { type WorkflowTrigger } from '@/workflow/types/Workflow';
import { isDefined } from 'twenty-shared/utils';

export const isTriggerTestable = (trigger: WorkflowTrigger): boolean =>
  trigger.type === 'WEBHOOK' ||
  trigger.type === 'CRON' ||
  (trigger.type === 'MANUAL' && !isDefined(trigger.settings.objectType));

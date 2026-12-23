import { type WorkflowTrigger } from '@/workflow/types/Workflow';
import { getTriggerTypeIcon } from '@/workflow/workflow-trigger/utils/getTriggerTypeIcon';
import { isNonEmptyString } from '@sniptt/guards';
import { parseDatabaseEventTriggerEventName } from 'twenty-shared/application';

export const getTriggerIcon = (
  trigger: WorkflowTrigger,
): string | undefined => {
  if (trigger.type === 'MANUAL' && isNonEmptyString(trigger.settings.icon)) {
    return trigger.settings.icon;
  }

  const actions =
    trigger.type === 'DATABASE_EVENT'
      ? parseDatabaseEventTriggerEventName(trigger.settings.eventName).actions
      : [];

  return getTriggerTypeIcon({
    type: trigger.type,
    databaseEvent: actions.length === 1 ? actions[0] : undefined,
  });
};

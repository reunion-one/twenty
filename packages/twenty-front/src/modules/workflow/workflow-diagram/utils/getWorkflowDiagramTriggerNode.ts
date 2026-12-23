import { AUTOMATICALLY_LAID_OUT_NODE_PLACEHOLDER_POSITION } from '@/workflow/workflow-diagram/constants/AutomaticallyLaidOutNodePlaceholderPosition';
import { type WorkflowTrigger } from '@/workflow/types/Workflow';
import { getWorkflowStepDisplayName } from '@/workflow/utils/getWorkflowStepDisplayName';
import { type WorkflowDiagramStepNodeData } from '@/workflow/workflow-diagram/types/WorkflowDiagram';
import { DATABASE_TRIGGER_TYPES } from '@/workflow/workflow-trigger/constants/DatabaseTriggerTypes';
import { getTriggerIcon } from '@/workflow/workflow-trigger/utils/getTriggerIcon';
import { DatabaseTriggerDefaultLabel } from '@/workflow/workflow-trigger/constants/DatabaseTriggerDefaultLabel';
import { getTriggerDisplayName } from '@/workflow/workflow-trigger/utils/getTriggerDisplayName';
import { type Node } from '@xyflow/react';
import { assertUnreachable, isDefined } from 'twenty-shared/utils';
import { doNotTranslate } from 'twenty-shared/i18n';
import { TRIGGER_STEP_ID } from 'twenty-shared/workflow';
import { t } from '@lingui/core/macro';
import { parseDatabaseEventTriggerEventName } from 'twenty-shared/application';

export const getWorkflowDiagramTriggerNode = ({
  trigger,
  triggers,
}: {
  trigger: WorkflowTrigger;
  triggers?: WorkflowTrigger[];
}): Node<WorkflowDiagramStepNodeData> => {
  let triggerDefaultLabel: string;
  let triggerIcon: string | undefined;

  switch (trigger.type) {
    case 'MANUAL': {
      triggerDefaultLabel = doNotTranslate('Manual trigger');
      triggerIcon = getTriggerIcon(trigger);

      break;
    }
    case 'CRON': {
      triggerDefaultLabel = doNotTranslate('On a schedule');
      triggerIcon = getTriggerIcon(trigger);

      break;
    }
    case 'WEBHOOK': {
      triggerDefaultLabel = doNotTranslate('Webhook');
      triggerIcon = getTriggerIcon(trigger);

      break;
    }
    case 'APP_EVENT': {
      triggerDefaultLabel = doNotTranslate('App event');
      triggerIcon = getTriggerIcon(trigger);

      break;
    }
    case 'DATABASE_EVENT': {
      const { actions } = parseDatabaseEventTriggerEventName(
        trigger.settings.eventName,
      );
      triggerDefaultLabel =
        actions.length > 1
          ? DatabaseTriggerDefaultLabel.RECORD_EVENT
          : (DATABASE_TRIGGER_TYPES.find(({ event }) => event === actions[0])
              ?.defaultLabel ?? '');

      triggerIcon = getTriggerIcon(trigger);

      break;
    }
    default: {
      return assertUnreachable(
        trigger,
        `Expected the trigger "${JSON.stringify(trigger)}" to be supported.`,
      );
    }
  }

  return {
    id: TRIGGER_STEP_ID,
    data: {
      nodeType: 'trigger',
      triggerType: trigger.type,
      ...(triggers && triggers.length > 1
        ? {
            name: t`Triggers`,
            triggerNames: triggers.map(getTriggerDisplayName).join(', '),
          }
        : {
            name: getWorkflowStepDisplayName({
              name:
                isDefined(trigger.name) &&
                !(
                  trigger.type === 'DATABASE_EVENT' &&
                  trigger.name === DatabaseTriggerDefaultLabel.RECORD_EVENT
                )
                  ? trigger.name
                  : triggerDefaultLabel,
              type: trigger.type,
            }),
          }),
      icon: triggers && triggers.length > 1 ? 'IconBolt' : triggerIcon,
      stepId: 'trigger',
      hasNextStepIds:
        isDefined(trigger.nextStepIds) && trigger.nextStepIds.length > 0,
    } satisfies WorkflowDiagramStepNodeData,
    position:
      trigger.position ?? AUTOMATICALLY_LAID_OUT_NODE_PLACEHOLDER_POSITION,
  };
};

import { getToastOptionsFromError } from '@/error-handler/utils/getToastOptionsFromError';
import { useToast } from 'twenty-ui/components/feedback';
import { WorkflowTriggerList } from '@/side-panel/pages/workflow/components/WorkflowTriggerList';
import { sidePanelWorkflowTestTriggersComponentState } from '@/side-panel/pages/workflow/states/sidePanelWorkflowTestTriggersComponentState';
import { useAtomComponentStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue';
import { useRunWorkflowVersion } from '@/workflow/hooks/useRunWorkflowVersion';
import { getTestPayloadFromTrigger } from '@/workflow/workflow-trigger/utils/getTestPayloadFromTrigger';
import { isTriggerTestable } from '@/workflow/workflow-trigger/utils/isTriggerTestable';
import { useLingui } from '@lingui/react/macro';

export const SidePanelWorkflowTestTriggers = () => {
  const { t } = useLingui();
  const { enqueueToast } = useToast();
  const sidePanelWorkflowTestTriggers = useAtomComponentStateValue(
    sidePanelWorkflowTestTriggersComponentState,
  );
  const { runWorkflowVersion } = useRunWorkflowVersion();

  if (!sidePanelWorkflowTestTriggers) {
    return null;
  }

  return (
    <WorkflowTriggerList
      triggers={[...sidePanelWorkflowTestTriggers.triggers].sort(
        (left, right) =>
          Number(isTriggerTestable(right)) - Number(isTriggerTestable(left)),
      )}
      getDisabledReason={(trigger) =>
        isTriggerTestable(trigger) ? undefined : t`Needs a record or an event`
      }
      onSelect={async (trigger) => {
        try {
          await runWorkflowVersion({
            workflowId: sidePanelWorkflowTestTriggers.workflowId,
            workflowVersionId: sidePanelWorkflowTestTriggers.workflowVersionId,
            triggerId: trigger.id,
            payload: getTestPayloadFromTrigger({ trigger, appEvents: [] }),
          });
        } catch (error) {
          enqueueToast(getToastOptionsFromError({ error }));
        }
      }}
    />
  );
};

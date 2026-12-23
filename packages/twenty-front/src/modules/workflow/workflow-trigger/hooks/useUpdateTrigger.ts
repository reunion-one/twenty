import { useSetAtomComponentState } from '@/ui/utilities/state/jotai/hooks/useSetAtomComponentState';
import { useGetUpdatableWorkflowVersionOrThrow } from '@/workflow/hooks/useGetUpdatableWorkflowVersionOrThrow';
import { useSavePendingWorkflowFlow } from '@/workflow/hooks/useSavePendingWorkflowFlow';
import { flowComponentState } from '@/workflow/states/flowComponentState';
import { workflowPendingFlowKeysComponentState } from '@/workflow/states/workflowPendingFlowKeysComponentState';
import { type WorkflowTrigger } from '@/workflow/types/Workflow';
import { useUpdateWorkflowVersionTrigger } from '@/workflow/workflow-trigger/hooks/useUpdateWorkflowVersionTrigger';
import { useCallback } from 'react';
import { isDefined } from 'twenty-shared/utils';
import {
  synchronizeWorkflowTriggers,
  TRIGGER_STEP_ID,
} from 'twenty-shared/workflow';

export const useUpdateTrigger = (instanceId?: string) => {
  const setFlow = useSetAtomComponentState(flowComponentState, instanceId);
  const setWorkflowPendingFlowKeys = useSetAtomComponentState(
    workflowPendingFlowKeysComponentState,
    instanceId,
  );

  const { getUpdatableWorkflowVersion } =
    useGetUpdatableWorkflowVersionOrThrow(instanceId);
  const { updateWorkflowVersionTrigger } =
    useUpdateWorkflowVersionTrigger(instanceId);
  const { savePendingWorkflowFlow, saveWorkflowFlowEdits } =
    useSavePendingWorkflowFlow(instanceId);

  const writeTriggersToFlow = useCallback(
    (triggers: WorkflowTrigger[]) => {
      setFlow((currentFlow) =>
        isDefined(currentFlow) ? { ...currentFlow, triggers } : currentFlow,
      );
    },
    [setFlow],
  );

  const updateTrigger = (updatedTrigger: WorkflowTrigger) => {
    setFlow((currentFlow) => {
      if (!isDefined(currentFlow)) {
        return currentFlow;
      }

      const triggers =
        currentFlow.triggers.length === 0
          ? [updatedTrigger]
          : currentFlow.triggers.map((trigger) =>
              trigger.id === updatedTrigger.id ? updatedTrigger : trigger,
            );

      return {
        ...currentFlow,
        triggers: synchronizeWorkflowTriggers(triggers, triggers[0]),
      };
    });

    setWorkflowPendingFlowKeys((pendingFlowKeys) => [
      ...pendingFlowKeys.filter((flowKey) => flowKey !== TRIGGER_STEP_ID),
      TRIGGER_STEP_ID,
    ]);

    return saveWorkflowFlowEdits();
  };

  const updateTriggersNow = async (triggers: WorkflowTrigger[]) => {
    const { isSaved } = await savePendingWorkflowFlow();

    if (!isSaved) {
      return undefined;
    }

    const workflowVersionId = await getUpdatableWorkflowVersion();
    const savedTriggers = await updateWorkflowVersionTrigger({
      workflowVersionId,
      triggers,
    });

    if (isDefined(savedTriggers)) {
      writeTriggersToFlow(savedTriggers);
    }

    return savedTriggers;
  };

  return {
    updateTrigger,
    updateTriggersNow,
  };
};

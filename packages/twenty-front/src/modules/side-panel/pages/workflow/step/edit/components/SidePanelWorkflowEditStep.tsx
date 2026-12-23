import { useSidePanelWorkflowIdOrThrow } from '@/side-panel/pages/workflow/hooks/useSidePanelWorkflowIdOrThrow';
import { SidePanelWorkflowEditStepContent } from '@/side-panel/pages/workflow/step/edit/components/SidePanelWorkflowEditStepContent';
import { getWorkflowVisualizerComponentInstanceId } from '@/workflow/utils/getWorkflowVisualizerComponentInstanceId';
import { WorkflowVisualizerComponentInstanceContext } from '@/workflow/workflow-diagram/states/contexts/WorkflowVisualizerComponentInstanceContext';
import { SidePanelWorkflowTestTriggers } from '@/side-panel/pages/workflow/components/SidePanelWorkflowTestTriggers';
import { sidePanelWorkflowTestTriggersComponentState } from '@/side-panel/pages/workflow/states/sidePanelWorkflowTestTriggersComponentState';
import { useAtomComponentStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue';

export const SidePanelWorkflowEditStep = () => {
  const workflowId = useSidePanelWorkflowIdOrThrow();
  const sidePanelWorkflowTestTriggers = useAtomComponentStateValue(
    sidePanelWorkflowTestTriggersComponentState,
  );

  if (sidePanelWorkflowTestTriggers) {
    return <SidePanelWorkflowTestTriggers />;
  }

  const instanceId = getWorkflowVisualizerComponentInstanceId({
    recordId: workflowId,
  });

  return (
    <WorkflowVisualizerComponentInstanceContext.Provider
      value={{
        instanceId,
      }}
    >
      <SidePanelWorkflowEditStepContent />
    </WorkflowVisualizerComponentInstanceContext.Provider>
  );
};

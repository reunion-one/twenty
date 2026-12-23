import { useAtomComponentStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue';
import { useFlowOrThrow } from '@/workflow/hooks/useFlowOrThrow';
import { workflowSelectedNodeComponentState } from '@/workflow/workflow-diagram/states/workflowSelectedNodeComponentState';
import { WorkflowStepDetail } from '@/workflow/workflow-steps/components/WorkflowStepDetail';
import { WorkflowTriggerList } from '@/side-panel/pages/workflow/components/WorkflowTriggerList';
import { useSidePanelWorkflowIdOrThrow } from '@/side-panel/pages/workflow/hooks/useSidePanelWorkflowIdOrThrow';
import { useSidePanelWorkflowNavigation } from '@/side-panel/pages/workflow/hooks/useSidePanelWorkflowNavigation';
import { sidePanelWorkflowTriggerIdComponentState } from '@/side-panel/pages/workflow/states/sidePanelWorkflowTriggerIdComponentState';
import { sidePanelWorkflowVersionIdComponentState } from '@/side-panel/pages/workflow/states/sidePanelWorkflowVersionIdComponentState';
import { getTriggerDisplayName } from '@/workflow/workflow-trigger/utils/getTriggerDisplayName';
import { getTriggerIcon } from '@/workflow/workflow-trigger/utils/getTriggerIcon';
import { styled } from '@linaria/react';
import { isDefined } from 'twenty-shared/utils';
import { useIcons } from 'twenty-ui/icon/provider';
import { TRIGGER_STEP_ID } from 'twenty-shared/workflow';

const StyledContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
`;

export const SidePanelWorkflowViewStepContent = () => {
  const flow = useFlowOrThrow();
  const workflowId = useSidePanelWorkflowIdOrThrow();
  const { getIcon } = useIcons();
  const navigation = useSidePanelWorkflowNavigation();
  const sidePanelWorkflowTriggerId = useAtomComponentStateValue(
    sidePanelWorkflowTriggerIdComponentState,
  );
  const sidePanelWorkflowVersionId = useAtomComponentStateValue(
    sidePanelWorkflowVersionIdComponentState,
  );

  const workflowSelectedNode = useAtomComponentStateValue(
    workflowSelectedNodeComponentState,
  );

  if (!isDefined(workflowSelectedNode)) {
    return null;
  }

  const trigger =
    flow.triggers.find(
      (candidate) => candidate.id === sidePanelWorkflowTriggerId,
    ) ?? flow.triggers[0];

  if (
    workflowSelectedNode === TRIGGER_STEP_ID &&
    flow.triggers.length > 1 &&
    !isDefined(sidePanelWorkflowTriggerId)
  ) {
    return (
      <StyledContainer>
        <WorkflowTriggerList
          triggers={flow.triggers}
          onSelect={(selectedTrigger) =>
            navigation.openWorkflowViewStepInSidePanel({
              workflowId,
              workflowVersionId:
                sidePanelWorkflowVersionId ?? flow.workflowVersionId,
              title: getTriggerDisplayName(selectedTrigger),
              icon: getIcon(getTriggerIcon(selectedTrigger)),
              stepId: TRIGGER_STEP_ID,
              triggerId: selectedTrigger.id,
            })
          }
        />
      </StyledContainer>
    );
  }

  return (
    <StyledContainer>
      <WorkflowStepDetail
        stepId={workflowSelectedNode}
        trigger={trigger ?? null}
        steps={flow.steps}
        readonly
      />
    </StyledContainer>
  );
};

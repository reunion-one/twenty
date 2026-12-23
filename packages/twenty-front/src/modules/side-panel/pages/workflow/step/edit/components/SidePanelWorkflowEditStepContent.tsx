import { useAtomComponentStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue';
import { useFlowOrThrow } from '@/workflow/hooks/useFlowOrThrow';
import { workflowSelectedNodeComponentState } from '@/workflow/workflow-diagram/states/workflowSelectedNodeComponentState';
import { WorkflowStepDetail } from '@/workflow/workflow-steps/components/WorkflowStepDetail';
import { useUpdateStep } from '@/workflow/workflow-steps/hooks/useUpdateStep';
import { useUpdateTrigger } from '@/workflow/workflow-trigger/hooks/useUpdateTrigger';
import { WorkflowTriggerList } from '@/side-panel/pages/workflow/components/WorkflowTriggerList';
import { useSidePanelWorkflowIdOrThrow } from '@/side-panel/pages/workflow/hooks/useSidePanelWorkflowIdOrThrow';
import { useSidePanelWorkflowNavigation } from '@/side-panel/pages/workflow/hooks/useSidePanelWorkflowNavigation';
import { sidePanelWorkflowTriggerIdComponentState } from '@/side-panel/pages/workflow/states/sidePanelWorkflowTriggerIdComponentState';
import { SidePanelFooter } from '@/ui/layout/side-panel/components/SidePanelFooter';
import { getTriggerDisplayName } from '@/workflow/workflow-trigger/utils/getTriggerDisplayName';
import { getTriggerIcon } from '@/workflow/workflow-trigger/utils/getTriggerIcon';
import { styled } from '@linaria/react';
import { isDefined } from 'twenty-shared/utils';
import { IconBolt } from 'twenty-ui/icon';
import { Button } from 'twenty-ui/primitives/input';
import { useLingui } from '@lingui/react/macro';
import { useIcons } from 'twenty-ui/icon/provider';
import { TRIGGER_STEP_ID } from 'twenty-shared/workflow';

const StyledContainer = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
`;

export const SidePanelWorkflowEditStepContent = () => {
  const flow = useFlowOrThrow();
  const workflowId = useSidePanelWorkflowIdOrThrow();
  const { t } = useLingui();
  const { getIcon } = useIcons();
  const navigation = useSidePanelWorkflowNavigation();
  const sidePanelWorkflowTriggerId = useAtomComponentStateValue(
    sidePanelWorkflowTriggerIdComponentState,
  );

  const workflowSelectedNode = useAtomComponentStateValue(
    workflowSelectedNodeComponentState,
  );

  const { updateTrigger } = useUpdateTrigger();
  const { updateStep } = useUpdateStep();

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
            navigation.openWorkflowEditStepInSidePanel({
              workflowId,
              title: getTriggerDisplayName(selectedTrigger),
              icon: getIcon(getTriggerIcon(selectedTrigger)),
              stepId: TRIGGER_STEP_ID,
              triggerId: selectedTrigger.id,
            })
          }
        />
        <SidePanelFooter
          actions={[
            <Button
              key="add-trigger"
              size="sm"
              startIcon={<IconBolt />}
              onClick={() =>
                navigation.openWorkflowTriggerTypeInSidePanel(workflowId, {
                  add: true,
                })
              }
            >{t`Add trigger`}</Button>,
          ]}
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
        onActionUpdate={updateStep}
        onTriggerUpdate={updateTrigger}
      />
    </StyledContainer>
  );
};

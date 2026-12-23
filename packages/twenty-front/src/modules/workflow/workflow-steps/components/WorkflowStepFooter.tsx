import { SidePanelOptionsDropdown } from '@/side-panel/components/SidePanelOptionsDropdown';
import { useSidePanelWorkflowNavigation } from '@/side-panel/pages/workflow/hooks/useSidePanelWorkflowNavigation';
import { useSidePanelWorkflowIdOrThrow } from '@/side-panel/pages/workflow/hooks/useSidePanelWorkflowIdOrThrow';
import { SidePanelFooter } from '@/ui/layout/side-panel/components/SidePanelFooter';
import { WorkflowStepOptionsMenuItems } from '@/workflow/workflow-steps/components/WorkflowStepOptionsMenuItems';
import { useDeleteStep } from '@/workflow/workflow-steps/hooks/useDeleteStep';
import { useDuplicateStep } from '@/workflow/workflow-steps/hooks/useDuplicateStep';
import { useSidePanelHistory } from '@/side-panel/hooks/useSidePanelHistory';
import { useSidePanelWorkflowTriggerId } from '@/side-panel/pages/workflow/hooks/useSidePanelWorkflowTriggerId';
import { useAtomComponentStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue';
import { flowComponentState } from '@/workflow/states/flowComponentState';
import { useUpdateTrigger } from '@/workflow/workflow-trigger/hooks/useUpdateTrigger';
import { useLingui } from '@lingui/react/macro';
import { useId } from 'react';
import { Dropdown } from 'twenty-ui/components/navigation';
import { isDefined } from 'twenty-shared/utils';
import { TRIGGER_STEP_ID } from 'twenty-shared/workflow';
import { IconBolt, IconSettings, IconTrash } from 'twenty-ui/icon';
import { Button } from 'twenty-ui/primitives/input';

type WorkflowStepFooterProps = {
  stepId: string;
  additionalActions?: React.ReactNode[];
};

export const WorkflowStepFooter = ({
  stepId,
  additionalActions,
}: WorkflowStepFooterProps) => {
  const dropdownId = useId();
  const { t } = useLingui();
  const { duplicateStep } = useDuplicateStep();
  const workflowId = useSidePanelWorkflowIdOrThrow();
  const {
    openWorkflowEditStepTypeInSidePanel,
    openWorkflowStepSettingsInSidePanel,
    openWorkflowTriggerTypeInSidePanel,
  } = useSidePanelWorkflowNavigation();
  const { deleteStep } = useDeleteStep();
  const { updateTriggersNow } = useUpdateTrigger();
  const { goBackFromSidePanel } = useSidePanelHistory();
  const flow = useAtomComponentStateValue(flowComponentState);
  const sidePanelWorkflowTriggerId = useSidePanelWorkflowTriggerId();
  const canAddTrigger =
    stepId === TRIGGER_STEP_ID && flow?.triggers.length === 1;
  const shouldPinDeleteButton =
    !isDefined(additionalActions) || additionalActions.length === 0;

  const handleChangeNodeType = () => {
    if (stepId === TRIGGER_STEP_ID) {
      openWorkflowTriggerTypeInSidePanel(workflowId, {
        triggerId: sidePanelWorkflowTriggerId,
      });
      return;
    }

    openWorkflowEditStepTypeInSidePanel(workflowId);
  };

  const handleDuplicateNode = () => {
    duplicateStep({ stepId });
  };

  const handleDeleteNode = async () => {
    if (
      stepId === TRIGGER_STEP_ID &&
      isDefined(sidePanelWorkflowTriggerId) &&
      isDefined(flow) &&
      flow.triggers.length > 1
    ) {
      const saved = await updateTriggersNow(
        flow.triggers.filter(({ id }) => id !== sidePanelWorkflowTriggerId),
      );

      if (isDefined(saved)) {
        goBackFromSidePanel();
      }
      return;
    }
    await deleteStep(stepId);
  };

  const handleNodeSettings = () => {
    openWorkflowStepSettingsInSidePanel({ workflowId, stepId });
  };

  const OptionsDropdown = (
    <SidePanelOptionsDropdown dropdownId={dropdownId}>
      <WorkflowStepOptionsMenuItems
        changeNodeText={t`Change node type`}
        onChangeNode={handleChangeNodeType}
        onDuplicateNode={
          stepId !== TRIGGER_STEP_ID ? handleDuplicateNode : undefined
        }
        onDeleteNode={!shouldPinDeleteButton ? handleDeleteNode : undefined}
      >
        {stepId !== TRIGGER_STEP_ID ? (
          <Dropdown.ActionItem
            onClick={handleNodeSettings}
            startIcon={<IconSettings />}
          >
            {t`Node settings`}
          </Dropdown.ActionItem>
        ) : null}
      </WorkflowStepOptionsMenuItems>
    </SidePanelOptionsDropdown>
  );

  const deleteButton = (
    <Button
      size="sm"
      onClick={handleDeleteNode}
      startIcon={<IconTrash />}
      color="danger"
    >{t`Delete`}</Button>
  );

  return (
    <SidePanelFooter
      actions={[
        OptionsDropdown,
        ...(additionalActions ?? []),
        ...(canAddTrigger
          ? [
              <Button
                size="sm"
                startIcon={<IconBolt />}
                onClick={() =>
                  openWorkflowTriggerTypeInSidePanel(workflowId, { add: true })
                }
              >
                {t`Add trigger`}
              </Button>,
            ]
          : []),
        ...(shouldPinDeleteButton ? [deleteButton] : []),
      ]}
    />
  );
};

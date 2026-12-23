import { ListItemIconContainer } from '@/ui/navigation/list-item/components/ListItemIconContainer';
import { type WorkflowTrigger } from '@/workflow/types/Workflow';
import { SidePanelStepListContainer } from '@/workflow/workflow-steps/components/SidePanelWorkflowSelectStepContainer';
import { getTriggerDisplayName } from '@/workflow/workflow-trigger/utils/getTriggerDisplayName';
import { getTriggerIcon } from '@/workflow/workflow-trigger/utils/getTriggerIcon';
import { getTriggerIconColor } from '@/workflow/workflow-trigger/utils/getTriggerIconColor';
import { ListItemButton } from 'twenty-ui/components/navigation';
import { OverflowingTextWithTooltip } from 'twenty-ui/primitives/typography';
import { useIcons } from 'twenty-ui/icon/provider';

type WorkflowTriggerListProps = {
  triggers: WorkflowTrigger[];
  getDisabledReason?: (trigger: WorkflowTrigger) => string | undefined;
  onSelect: (trigger: WorkflowTrigger) => void;
};

export const WorkflowTriggerList = ({
  triggers,
  onSelect,
  getDisabledReason,
}: WorkflowTriggerListProps) => {
  const { getIcon } = useIcons();

  return (
    <SidePanelStepListContainer>
      {triggers.map((trigger, index) => {
        const Icon = getIcon(getTriggerIcon(trigger));
        const disabledReason = getDisabledReason?.(trigger);

        return (
          <ListItemButton
            key={trigger.id ?? index}
            disabled={disabledReason !== undefined}
            description={disabledReason}
            descriptionPlacement={disabledReason ? 'below' : undefined}
            startIcon={
              <ListItemIconContainer>
                <Icon size={16} color={getTriggerIconColor(trigger.type)} />
              </ListItemIconContainer>
            }
            onClick={() => onSelect(trigger)}
          >
            <OverflowingTextWithTooltip text={getTriggerDisplayName(trigger)} />
          </ListItemButton>
        );
      })}
    </SidePanelStepListContainer>
  );
};

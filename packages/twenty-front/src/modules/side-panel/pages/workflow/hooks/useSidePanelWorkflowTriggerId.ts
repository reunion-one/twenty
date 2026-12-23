import { sidePanelWorkflowTriggerIdComponentState } from '@/side-panel/pages/workflow/states/sidePanelWorkflowTriggerIdComponentState';
import { SidePanelPageComponentInstanceContext } from '@/side-panel/states/contexts/SidePanelPageComponentInstanceContext';
import { useAvailableComponentInstanceId } from '@/ui/utilities/state/component-state/hooks/useAvailableComponentInstanceId';
import { useAtomComponentStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue';

export const useSidePanelWorkflowTriggerId = (): string | undefined => {
  const pageId = useAvailableComponentInstanceId(
    SidePanelPageComponentInstanceContext,
  );

  return useAtomComponentStateValue(
    sidePanelWorkflowTriggerIdComponentState,
    pageId ?? 'workflow-unscoped',
  );
};

import { SidePanelPageComponentInstanceContext } from '@/side-panel/states/contexts/SidePanelPageComponentInstanceContext';
import { createAtomComponentState } from '@/ui/utilities/state/jotai/utils/createAtomComponentState';

export const sidePanelWorkflowTriggerIdComponentState =
  createAtomComponentState<string | undefined>({
    key: 'side-panel/workflow-trigger-id',
    defaultValue: undefined,
    componentInstanceContext: SidePanelPageComponentInstanceContext,
  });

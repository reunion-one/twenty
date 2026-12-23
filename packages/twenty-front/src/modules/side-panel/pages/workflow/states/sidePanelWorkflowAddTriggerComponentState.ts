import { SidePanelPageComponentInstanceContext } from '@/side-panel/states/contexts/SidePanelPageComponentInstanceContext';
import { createAtomComponentState } from '@/ui/utilities/state/jotai/utils/createAtomComponentState';

export const sidePanelWorkflowAddTriggerComponentState =
  createAtomComponentState<boolean>({
    key: 'side-panel/workflow-add-trigger',
    defaultValue: false,
    componentInstanceContext: SidePanelPageComponentInstanceContext,
  });

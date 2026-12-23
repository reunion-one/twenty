import { type WorkflowTrigger } from '@/workflow/types/Workflow';
import { SidePanelPageComponentInstanceContext } from '@/side-panel/states/contexts/SidePanelPageComponentInstanceContext';
import { createAtomComponentState } from '@/ui/utilities/state/jotai/utils/createAtomComponentState';

export const sidePanelWorkflowTestTriggersComponentState =
  createAtomComponentState<
    | {
        workflowId: string;
        workflowVersionId: string;
        triggers: WorkflowTrigger[];
      }
    | undefined
  >({
    key: 'side-panel/workflow-test-triggers',
    defaultValue: undefined,
    componentInstanceContext: SidePanelPageComponentInstanceContext,
  });

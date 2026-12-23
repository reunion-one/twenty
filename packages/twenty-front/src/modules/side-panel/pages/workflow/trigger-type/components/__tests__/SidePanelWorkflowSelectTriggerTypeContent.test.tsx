import { SidePanelWorkflowSelectTriggerTypeContent } from '@/side-panel/pages/workflow/trigger-type/components/SidePanelWorkflowSelectTriggerTypeContent';
import { sidePanelWorkflowAddTriggerComponentState } from '@/side-panel/pages/workflow/states/sidePanelWorkflowAddTriggerComponentState';
import { sidePanelWorkflowTriggerIdComponentState } from '@/side-panel/pages/workflow/states/sidePanelWorkflowTriggerIdComponentState';
import { type WorkflowTrigger } from '@/workflow/types/Workflow';
import { WorkflowStepFooter } from '@/workflow/workflow-steps/components/WorkflowStepFooter';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

const mockSaveTriggers = jest.fn();
const mockGoBack = jest.fn();
const mockOpenTrigger = jest.fn();
const mockDeleteStep = jest.fn();
const mockWebhook: WorkflowTrigger = {
  id: 'webhook',
  type: 'WEBHOOK',
  name: 'Webhook',
  nextStepIds: ['first-step'],
  settings: { httpMethod: 'GET', authentication: null, outputSchema: {} },
};
const mockManual: WorkflowTrigger = {
  id: 'manual',
  type: 'MANUAL',
  name: 'Launch manually',
  nextStepIds: ['first-step'],
  settings: { availability: { type: 'GLOBAL' }, outputSchema: {} },
};
let mockTriggers: WorkflowTrigger[];
let mockSelectedTriggerId: string | undefined;

jest.mock(
  '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue',
  () => ({
    useAtomComponentStateValue: (state: { key: string }) => {
      if (state.key === sidePanelWorkflowAddTriggerComponentState.key) {
        return true;
      }

      if (state.key === sidePanelWorkflowTriggerIdComponentState.key) {
        return mockSelectedTriggerId;
      }

      return { triggers: mockTriggers };
    },
  }),
);
jest.mock('@/ui/utilities/state/jotai/hooks/useSetAtomComponentState', () => ({
  useSetAtomComponentState: () => jest.fn(),
}));
jest.mock(
  '@/side-panel/pages/workflow/hooks/useSidePanelWorkflowIdOrThrow',
  () => ({
    useSidePanelWorkflowIdOrThrow: () => 'workflow',
  }),
);
jest.mock(
  '@/side-panel/pages/workflow/hooks/useSidePanelWorkflowNavigation',
  () => ({
    useSidePanelWorkflowNavigation: () => ({
      openWorkflowEditStepInSidePanel: mockOpenTrigger,
    }),
  }),
);
jest.mock('@/side-panel/hooks/useSidePanelHistory', () => ({
  useSidePanelHistory: () => ({ goBackFromSidePanel: mockGoBack }),
}));
jest.mock('@/workflow/hooks/useFlowOrThrow', () => ({
  useFlowOrThrow: () => ({ triggers: mockTriggers }),
}));
jest.mock('@/workflow/workflow-trigger/hooks/useUpdateTrigger', () => ({
  useUpdateTrigger: () => ({ updateTriggersNow: mockSaveTriggers }),
}));
jest.mock(
  '@/workflow/workflow-trigger/hooks/useAppEventsForWorkflowTrigger',
  () => ({
    useAppEventsForWorkflowTrigger: () => ({ appEvents: [] }),
  }),
);
jest.mock('@/object-metadata/hooks/useFilteredObjectMetadataItems', () => ({
  useFilteredObjectMetadataItems: () => ({
    activeNonSystemObjectMetadataItems: [{ nameSingular: 'company' }],
  }),
}));
jest.mock('@/workflow/workflow-steps/hooks/useDeleteStep', () => ({
  useDeleteStep: () => ({ deleteStep: mockDeleteStep }),
}));
jest.mock('@/workflow/workflow-steps/hooks/useDuplicateStep', () => ({
  useDuplicateStep: () => ({ duplicateStep: jest.fn() }),
}));
jest.mock('@/side-panel/components/SidePanelOptionsDropdown', () => ({
  SidePanelOptionsDropdown: () => null,
}));

beforeEach(() => {
  jest.clearAllMocks();
  mockSaveTriggers.mockImplementation(async (triggers: WorkflowTrigger[]) =>
    triggers.map((trigger) => ({ id: 'added', ...trigger })),
  );
});

it('@custom adds a trigger alongside the first and opens its settings', async () => {
  mockTriggers = [mockWebhook];
  mockSelectedTriggerId = undefined;

  render(<SidePanelWorkflowSelectTriggerTypeContent />);

  expect(screen.getByRole('button', { name: /webhook/i })).toBeDisabled();
  await userEvent.click(screen.getByRole('button', { name: 'Record event' }));

  expect(mockSaveTriggers).toHaveBeenCalledWith([
    mockWebhook,
    expect.objectContaining({
      type: 'DATABASE_EVENT',
      nextStepIds: ['first-step'],
    }),
  ]);
  await waitFor(() =>
    expect(mockOpenTrigger).toHaveBeenCalledWith(
      expect.objectContaining({ triggerId: 'added' }),
    ),
  );
});

it('@custom deletes the open trigger and keeps the other trigger', async () => {
  mockTriggers = [mockWebhook, mockManual];
  mockSelectedTriggerId = mockManual.id;

  render(<WorkflowStepFooter stepId="trigger" />);

  await userEvent.click(screen.getByRole('button', { name: 'Delete' }));

  expect(mockSaveTriggers).toHaveBeenCalledWith([mockWebhook]);
  expect(mockDeleteStep).not.toHaveBeenCalled();
  await waitFor(() => expect(mockGoBack).toHaveBeenCalled());
});

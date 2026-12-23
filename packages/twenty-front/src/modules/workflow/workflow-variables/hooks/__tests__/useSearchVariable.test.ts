import { renderHook } from '@testing-library/react';

import { useSearchVariable } from '@/workflow/workflow-variables/hooks/useSearchVariable';
import { type StepOutputSchemaV2 } from '@/workflow/workflow-variables/types/StepOutputSchemaV2';

const firstTrigger = { id: 'first', type: 'WEBHOOK' };
const secondTrigger = { id: 'second', type: 'APP_EVENT' };
const mockFlow = { triggers: [firstTrigger, secondTrigger] };
const mockSchemas: Record<string, StepOutputSchemaV2> = {
  'trigger:first': {
    id: 'trigger:first',
    name: 'Incoming webhook',
    type: 'WEBHOOK',
    outputSchema: {
      message: {
        isLeaf: true,
        label: 'Message',
        type: 'string',
        value: 'Hello',
      },
    },
  },
  'trigger:second': {
    id: 'trigger:second',
    name: 'App event',
    type: 'APP_EVENT',
    outputSchema: {
      subject: {
        isLeaf: true,
        label: 'Subject',
        type: 'string',
        value: 'Hello',
      },
    },
  },
};

jest.mock('@/workflow/hooks/useFlowOrThrow', () => ({
  useFlowOrThrow: () => mockFlow,
}));
jest.mock('@/workflow/hooks/useWorkflowVersionIdOrThrow', () => ({
  useWorkflowVersionIdOrThrow: () => 'version',
}));
jest.mock(
  '@/side-panel/pages/workflow/hooks/useSidePanelWorkflowTriggerId',
  () => ({
    useSidePanelWorkflowTriggerId: () => undefined,
  }),
);
jest.mock(
  '@/ui/utilities/state/jotai/hooks/useAtomFamilySelectorValue',
  () => ({
    useAtomFamilySelectorValue: (
      _selector: unknown,
      { stepIds }: { stepIds: string[] },
    ) => stepIds.flatMap((id) => mockSchemas[id] ?? []),
  }),
);

const renderTriggerVariable = () =>
  renderHook(() =>
    useSearchVariable({
      stepId: 'trigger',
      rawVariableName: '{{trigger.message}}',
      isFullRecord: false,
    }),
  ).result.current;

it('@custom keeps the label and names the trigger missing the variable', () => {
  expect(renderTriggerVariable()).toMatchObject({
    variableLabel: 'Message',
    missingTriggerNames: ['App event'],
  });
});

it('@custom finds a trigger variable in a run with one identified trigger', () => {
  mockFlow.triggers = [firstTrigger];

  expect(renderTriggerVariable()).toMatchObject({
    variableLabel: 'Message',
    missingTriggerNames: [],
  });
});

it('@custom names an empty schedule as missing the variable', () => {
  mockFlow.triggers = [firstTrigger, { id: 'schedule', type: 'CRON' }];
  mockSchemas['trigger:schedule'] = {
    id: 'trigger:schedule',
    name: 'Nightly',
    type: 'CRON',
    outputSchema: {},
  };

  expect(renderTriggerVariable()).toMatchObject({
    variableLabel: 'Message',
    missingTriggerNames: ['Nightly'],
  });
});

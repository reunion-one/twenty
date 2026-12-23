import { WorkflowActionType } from 'twenty-shared/workflow';

import { CoreWorkflowVersionWriteService } from 'src/engine/core-modules/workflow/services/core-workflow-version-write.service';
import { type WorkflowAction } from 'src/modules/workflow/workflow-executor/workflow-actions/types/workflow-action.type';
import {
  type WorkflowTrigger,
  WorkflowTriggerType,
} from 'src/modules/workflow/workflow-trigger/types/workflow-trigger.type';

const buildService = () => {
  const migrate = jest.fn().mockResolvedValue({ status: 'success' });
  const service = new CoreWorkflowVersionWriteService(
    {} as never,
    {} as never,
    { invalidateAutomatedTriggerMaps: jest.fn() } as never,
    { validateBuildAndRunWorkspaceMigration: migrate } as never,
    {
      findWorkspaceTwentyStandardAndCustomApplicationOrThrow: jest
        .fn()
        .mockResolvedValue({
          workspaceCustomFlatApplication: { universalIdentifier: 'app' },
        }),
    } as never,
    {} as never,
    {} as never,
    { getFlatEntityMaps: jest.fn().mockResolvedValue({}) } as never,
    {} as never,
    { enrichStepsOutputSchema: jest.fn().mockResolvedValue(null) } as never,
  );

  const createDraft = (
    triggers: WorkflowTrigger[],
    steps: WorkflowAction[] | null = null,
  ) =>
    service.createDraftCoreWorkflowVersion({
      workspaceId: 'workspace',
      coreWorkflowUniversalIdentifier: 'workflow',
      workspaceWorkflowId: null,
      triggers,
      steps,
    });

  return { createDraft, migrate };
};

const webhook: WorkflowTrigger = {
  type: WorkflowTriggerType.WEBHOOK,
  name: 'Webhook',
  settings: { httpMethod: 'GET', authentication: null, outputSchema: {} },
};
const manual: WorkflowTrigger = {
  type: WorkflowTriggerType.MANUAL,
  name: 'Manual',
  settings: { outputSchema: {} },
};

it('@custom fills distinct ids when writing a second trigger', async () => {
  const { createDraft, migrate } = buildService();

  await createDraft([manual, webhook]);

  const { triggers } =
    migrate.mock.calls[0][0].allFlatEntityOperationByMetadataName
      .workflowVersion.flatEntityToCreate[0];
  expect(triggers).toEqual([
    expect.objectContaining({ type: 'MANUAL', id: expect.any(String) }),
    expect.objectContaining({ type: 'WEBHOOK', id: expect.any(String) }),
  ]);
  expect(triggers[0].id).not.toBe(triggers[1].id);
});

it('@custom refuses a second webhook', async () => {
  const { createDraft, migrate } = buildService();

  await expect(createDraft([webhook, webhook])).rejects.toThrow(
    'only one WEBHOOK trigger',
  );
  expect(migrate).not.toHaveBeenCalled();
});

it('@custom refuses a malformed second trigger', async () => {
  const { createDraft, migrate } = buildService();
  const stepId = 'b5c0d799-b653-4dbf-9730-d08477a1c743';

  await expect(
    createDraft(
      [
        { ...manual, nextStepIds: [stepId] },
        {
          type: WorkflowTriggerType.DATABASE_EVENT,
          name: 'Invalid',
          settings: { eventName: [], outputSchema: {} },
        },
      ],
      [
        {
          id: stepId,
          name: 'Code',
          type: WorkflowActionType.CODE,
          valid: true,
          settings: {
            input: {
              code: 'export const main = async () => ({})',
              logicFunctionInput: {},
            },
            outputSchema: {},
            errorHandlingOptions: {
              retryOnFailure: { value: 0 },
              continueOnFailure: { value: false },
            },
          },
        },
      ],
    ),
  ).rejects.toThrow(/Refusing malformed content write.*settings\.eventName/);
  expect(migrate).not.toHaveBeenCalled();
});

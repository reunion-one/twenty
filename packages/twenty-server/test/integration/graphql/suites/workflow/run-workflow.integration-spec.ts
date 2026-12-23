import { randomUUID } from 'node:crypto';

import request from 'supertest';
import {
  buildTestApplicationManifest,
  buildTestApplicationWorkflow,
  createCompanyStep,
  waitForTestWorkflowRun,
} from 'test/integration/graphql/suites/workflow/utils/application-workflow-test.util';
import {
  activateCoreWorkflowVersion,
  createCoreWorkflow,
  createCoreWorkflowVersionStep,
  deactivateCoreWorkflowVersion,
  deleteCoreWorkflows,
  updateCoreWorkflowVersionTrigger,
} from 'test/integration/graphql/suites/workflow/utils/core-workflow.util';
import { cleanupApplicationAndAppRegistration } from 'test/integration/metadata/suites/application/utils/cleanup-application-and-app-registration.util';
import { setupApplicationForSync } from 'test/integration/metadata/suites/application/utils/setup-application-for-sync.util';
import { syncApplication } from 'test/integration/metadata/suites/application/utils/sync-application.util';
import { generateApplicationTokenPair } from 'test/integration/utils/generate-application-token-pair.util';

import { getWorkspaceSchemaName } from 'src/engine/workspace-datasource/utils/get-workspace-schema-name.util';
import { SEED_APPLE_WORKSPACE_ID } from 'src/engine/workspace-manager/dev-seeder/core/constants/seeder-workspaces.constant';

const SCHEMA = getWorkspaceSchemaName(SEED_APPLE_WORKSPACE_ID);
const OWNER_APP_ID = randomUUID();
const OTHER_APP_ID = randomUUID();
const COMPANY_NAME = `Run workflow by identifier ${randomUUID()}`;
const WORKFLOW = buildTestApplicationWorkflow('Run workflow by identifier', [
  createCompanyStep(COMPANY_NAME),
]);

const runWorkflow = (
  token: string,
  workflowUniversalIdentifier: string,
  payload?: object,
) =>
  request(`http://localhost:${APP_PORT}`)
    .post('/graphql')
    .set('Authorization', `Bearer ${token}`)
    .send({
      query: `
        mutation RunWorkflow($input: RunWorkflowInput!) {
          runWorkflow(input: $input) { workflowRunId }
        }
      `,
      variables: { input: { workflowUniversalIdentifier, payload } },
    });

describe('runWorkflow', () => {
  const tokens = new Map<string, string>();

  beforeAll(async () => {
    for (const applicationUniversalIdentifier of [OWNER_APP_ID, OTHER_APP_ID]) {
      await setupApplicationForSync({
        applicationUniversalIdentifier,
        name: `Run workflow test app ${applicationUniversalIdentifier}`,
        description: 'Application for runWorkflow integration tests',
        sourcePath: `run-workflow-${applicationUniversalIdentifier}`,
      });

      jest.useRealTimers();

      const installation = await syncApplication({
        manifest: buildTestApplicationManifest({
          applicationUniversalIdentifier,
          roleUniversalIdentifier: randomUUID(),
          companyPermissionUniversalIdentifier: randomUUID(),
          logicFunctionUniversalIdentifier: randomUUID(),
          workflows:
            applicationUniversalIdentifier === OWNER_APP_ID ? [WORKFLOW] : [],
        }),
      });

      expect(installation.errors).toBeUndefined();

      const [{ id: applicationId }] = await globalThis.testDataSource.query(
        `SELECT id FROM core.application
         WHERE "workspaceId" = $1 AND "universalIdentifier" = $2`,
        [SEED_APPLE_WORKSPACE_ID, applicationUniversalIdentifier],
      );
      const { applicationAccessToken } = await generateApplicationTokenPair({
        workspaceId: SEED_APPLE_WORKSPACE_ID,
        applicationId,
      });

      tokens.set(applicationUniversalIdentifier, applicationAccessToken.token);
    }
  }, 120000);

  afterAll(async () => {
    await globalThis.testDataSource.query(
      `DELETE FROM "${SCHEMA}"."workflowRun" WHERE "coreWorkflowId" IN (
         SELECT id FROM core.workflow
         WHERE "workspaceId" = $1 AND "universalIdentifier" = $2
       )`,
      [SEED_APPLE_WORKSPACE_ID, WORKFLOW.universalIdentifier],
    );
    await globalThis.testDataSource.query(
      `DELETE FROM "${SCHEMA}"."company" WHERE name = $1`,
      [COMPANY_NAME],
    );

    for (const applicationUniversalIdentifier of [OWNER_APP_ID, OTHER_APP_ID]) {
      await cleanupApplicationAndAppRegistration({
        applicationUniversalIdentifier,
      });
    }
  });

  it('@custom starts the app’s own workflow without a user and stores the payload', async () => {
    const payload = { marker: 'run-workflow-input' };
    const response = await runWorkflow(
      tokens.get(OWNER_APP_ID)!,
      WORKFLOW.universalIdentifier,
      payload,
    );

    expect(response.body.errors).toBeUndefined();

    const { workflowRunId } = response.body.data.runWorkflow;
    const run = await waitForTestWorkflowRun(
      workflowRunId,
      ({ status }) => status === 'COMPLETED' || status === 'FAILED',
    );

    expect(run.state.stepInfos.trigger.result).toMatchObject({ payload });
  }, 70000);

  it('@custom refuses to start another app’s workflow', async () => {
    const response = await runWorkflow(
      tokens.get(OTHER_APP_ID)!,
      WORKFLOW.universalIdentifier,
    );

    expect(response.body.data).toBeNull();
    expect(response.body.errors?.[0]?.message).toContain(
      'cannot start a workflow owned by another application',
    );
  });

  it('@custom rejects an unknown workflow identifier', async () => {
    const workflowUniversalIdentifier = randomUUID();
    const response = await runWorkflow(
      tokens.get(OWNER_APP_ID)!,
      workflowUniversalIdentifier,
    );

    expect(response.body.data).toBeNull();
    expect(response.body.errors?.[0]?.message).toContain(
      `Workflow ${workflowUniversalIdentifier} not found`,
    );
  });

  it('@custom rejects a deactivated workflow', async () => {
    const { coreWorkflowId, coreWorkflowVersionId } = await createCoreWorkflow({
      name: 'Deactivated runWorkflow fixture',
    });

    try {
      await updateCoreWorkflowVersionTrigger({
        coreWorkflowVersionId,
        trigger: {
          name: 'Manual',
          type: 'MANUAL',
          settings: { outputSchema: {} },
          nextStepIds: [],
          position: { x: 0, y: 0 },
        },
      });
      await createCoreWorkflowVersionStep({
        coreWorkflowVersionId,
        stepType: 'FIND_RECORDS',
      });
      await activateCoreWorkflowVersion({ coreWorkflowVersionId });
      await deactivateCoreWorkflowVersion({ coreWorkflowVersionId });

      const [{ universalIdentifier }] = await globalThis.testDataSource.query(
        'SELECT "universalIdentifier" FROM core.workflow WHERE id = $1',
        [coreWorkflowId],
      );
      const response = await runWorkflow(
        APPLE_JANE_ADMIN_ACCESS_TOKEN,
        universalIdentifier,
      );

      expect(response.body.data).toBeNull();
      expect(response.body.errors?.[0]?.message).toContain(
        `Workflow version ${coreWorkflowVersionId} is not active`,
      );
    } finally {
      await globalThis.testDataSource.query(
        `DELETE FROM "${SCHEMA}"."workflowRun" WHERE "coreWorkflowId" = $1`,
        [coreWorkflowId],
      );
      await deleteCoreWorkflows({ coreWorkflowIds: [coreWorkflowId] });
    }
  });
});

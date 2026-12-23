import request from 'supertest';
import { arrangeApiKeyWithPermissionFlags } from 'test/integration/graphql/utils/arrange-api-key-with-permission-flags.util';
import {
  activateCoreWorkflowVersion,
  createCoreWorkflow,
  createCoreWorkflowVersionStep,
  deleteCoreWorkflows,
  updateCoreWorkflowVersionTrigger,
} from 'test/integration/graphql/suites/workflow/utils/core-workflow.util';
import { findWorkflowRunsByCoreWorkflowId } from 'test/integration/graphql/suites/workflow/utils/find-workflow-runs-by-core-workflow-id.util';
import { waitForWorkflowCompletion } from 'test/integration/graphql/suites/workflow/utils/workflow-run-test.util';
import { generateApplicationAccessToken } from 'test/integration/utils/generate-application-access-token.util';

import { getWorkspaceSchemaName } from 'src/engine/workspace-datasource/utils/get-workspace-schema-name.util';
import {
  SEED_APPLE_WORKSPACE_ID,
  SEED_YCOMBINATOR_WORKSPACE_ID,
} from 'src/engine/workspace-manager/dev-seeder/core/constants/seeder-workspaces.constant';

const SCHEMA = getWorkspaceSchemaName(SEED_APPLE_WORKSPACE_ID);
const client = request(`http://localhost:${APP_PORT}`);

describe('workflow webhook authentication', () => {
  const workflowIds: string[] = [];
  let apiKey: Awaited<ReturnType<typeof arrangeApiKeyWithPermissionFlags>>;
  let otherWorkspaceToken: string;

  beforeAll(async () => {
    jest.useRealTimers();

    apiKey = await arrangeApiKeyWithPermissionFlags({ permissionFlagKeys: [] });
    const [{ workspaceCustomApplicationId }] =
      await globalThis.testDataSource.query(
        'SELECT "workspaceCustomApplicationId" FROM core.workspace WHERE id = $1',
        [SEED_YCOMBINATOR_WORKSPACE_ID],
      );
    otherWorkspaceToken = await generateApplicationAccessToken({
      workspaceId: SEED_YCOMBINATOR_WORKSPACE_ID,
      applicationId: workspaceCustomApplicationId,
    });
  });

  afterAll(async () => {
    try {
      if (workflowIds.length > 0) {
        await globalThis.testDataSource.query(
          `DELETE FROM "${SCHEMA}"."workflowRun" WHERE "coreWorkflowId" = ANY($1)`,
          [workflowIds],
        );
        await deleteCoreWorkflows({ coreWorkflowIds: workflowIds });
      }
    } finally {
      await apiKey?.cleanup();
    }
  });

  const createWebhook = async (
    httpMethod: 'GET' | 'POST',
    authentication: 'API_KEY' | null,
  ) => {
    const { coreWorkflowId, coreWorkflowVersionId } = await createCoreWorkflow({
      name: 'Webhook authentication fixture',
    });

    workflowIds.push(coreWorkflowId);

    await updateCoreWorkflowVersionTrigger({
      coreWorkflowVersionId,
      trigger: {
        name: 'Webhook',
        type: 'WEBHOOK',
        settings: {
          httpMethod,
          authentication,
          outputSchema: {},
          ...(httpMethod === 'POST'
            ? { expectedBody: {}, expectedOutputSchema: {} }
            : {}),
        },
        nextStepIds: [],
        position: { x: 0, y: 0 },
      },
    });
    await createCoreWorkflowVersionStep({
      coreWorkflowVersionId,
      stepType: 'FIND_RECORDS',
    });
    await activateCoreWorkflowVersion({ coreWorkflowVersionId });

    return {
      coreWorkflowId,
      path: `/webhooks/workflows/${SEED_APPLE_WORKSPACE_ID}/${coreWorkflowId}`,
    };
  };

  it.each(['no token', 'invalid token', 'another workspace token'] as const)(
    '@custom refuses %s and creates no run',
    async (credential) => {
      const { coreWorkflowId, path } = await createWebhook('POST', 'API_KEY');
      const call = client.post(path);
      const token =
        credential === 'invalid token'
          ? 'invalid-token'
          : credential === 'another workspace token'
            ? otherWorkspaceToken
            : undefined;

      if (token) {
        call.set('Authorization', `Bearer ${token}`);
      }

      const response = await call.send({});

      expect(response.status).toBeGreaterThanOrEqual(400);
      expect(response.status).toBeLessThan(500);
      expect(
        await findWorkflowRunsByCoreWorkflowId(coreWorkflowId),
      ).toHaveLength(0);
    },
  );

  it.each(['POST', 'GET'] as const)(
    '@custom starts one %s run with a valid API key',
    async (method) => {
      const { coreWorkflowId, path } = await createWebhook(method, 'API_KEY');
      const call =
        method === 'POST' ? client.post(path).send({}) : client.get(path);
      const response = await call.set(
        'Authorization',
        `Bearer ${apiKey.token}`,
      );

      expect(response.status).toBe(method === 'POST' ? 201 : 200);
      expect(response.body.success).toBe(true);
      expect(response.body.workflowRunId).toEqual(expect.any(String));
      expect(
        await findWorkflowRunsByCoreWorkflowId(coreWorkflowId),
      ).toHaveLength(1);
      await waitForWorkflowCompletion(response.body.workflowRunId);
    },
    70000,
  );

  it('@custom starts a run without a token when auth is None', async () => {
    const { coreWorkflowId, path } = await createWebhook('GET', null);
    const response = await client.get(path);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.workflowRunId).toEqual(expect.any(String));
    expect(await findWorkflowRunsByCoreWorkflowId(coreWorkflowId)).toHaveLength(
      1,
    );
    await waitForWorkflowCompletion(response.body.workflowRunId);
  }, 70000);
});

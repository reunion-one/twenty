import request from 'supertest';
import {
  activateCoreWorkflowVersion,
  coreWorkflowGraphqlRequest,
  createCoreWorkflow,
  createCoreWorkflowVersionStep,
  deleteCoreWorkflows,
} from 'test/integration/graphql/suites/workflow/utils/core-workflow.util';
import { findWorkflowRunsByCoreWorkflowId } from 'test/integration/graphql/suites/workflow/utils/find-workflow-runs-by-core-workflow-id.util';
import { waitForAllJobsToFinish } from 'test/integration/utils/wait-for-all-jobs-to-finish.util';

import { getWorkspaceSchemaName } from 'src/engine/workspace-datasource/utils/get-workspace-schema-name.util';
import { SEED_APPLE_WORKSPACE_ID } from 'src/engine/workspace-manager/dev-seeder/core/constants/seeder-workspaces.constant';

const SCHEMA = getWorkspaceSchemaName(SEED_APPLE_WORKSPACE_ID);
const STEP_FILTER_GROUP_ID = 'a1b2c3d4-1111-4a2b-8c3d-000000000005';
const FILTERED_NAME = 'several-triggers-filtered';

type StoredTrigger = { id: string; name: string; nextStepIds: string[] };

const client = request(`http://localhost:${APP_PORT}`);

const buildRecordCreatedTrigger = (name: string, filter?: object) => ({
  name,
  type: 'DATABASE_EVENT',
  settings: { eventName: 'company.created', outputSchema: {}, filter },
});

describe('workflow with several triggers', () => {
  let coreWorkflowId: string;
  let activeCoreWorkflowVersionId: string;
  let triggers: StoredTrigger[];
  const companyIds: string[] = [];

  beforeAll(async () => {
    jest.useRealTimers();

    const workflow = await createCoreWorkflow({ name: 'Several triggers' });
    const { coreWorkflowVersionId } = workflow;

    coreWorkflowId = workflow.coreWorkflowId;
    activeCoreWorkflowVersionId = coreWorkflowVersionId;

    await coreWorkflowGraphqlRequest({
      query: `
        mutation UpdateTriggers($input: UpdateCoreWorkflowVersionTriggerInput!) {
          updateCoreWorkflowVersionTrigger(input: $input) { triggers }
        }
      `,
      variables: {
        input: {
          coreWorkflowVersionId,
          triggers: [
            buildRecordCreatedTrigger('Filtered', {
              stepFilterGroups: [
                { id: STEP_FILTER_GROUP_ID, logicalOperator: 'AND' },
              ],
              stepFilters: [
                {
                  id: 'a1b2c3d4-2222-4a2b-8c3d-000000000006',
                  type: 'TEXT',
                  operand: 'CONTAINS',
                  value: FILTERED_NAME,
                  stepOutputKey: '{{trigger.properties.after.name}}',
                  stepFilterGroupId: STEP_FILTER_GROUP_ID,
                },
              ],
            }),
            {
              name: 'Webhook',
              type: 'WEBHOOK',
              settings: {
                httpMethod: 'GET',
                authentication: null,
                outputSchema: {},
              },
            },
          ],
        },
      },
    });
    await createCoreWorkflowVersionStep({
      coreWorkflowVersionId,
      stepType: 'FIND_RECORDS',
    });
    await activateCoreWorkflowVersion({ coreWorkflowVersionId });

    const [version] = await globalThis.testDataSource.query(
      `SELECT triggers FROM core."workflowVersion" WHERE id = $1`,
      [coreWorkflowVersionId],
    );

    triggers = version.triggers;
  });

  afterAll(async () => {
    await globalThis.testDataSource.query(
      `DELETE FROM "${SCHEMA}"."company" WHERE id = ANY($1)`,
      [companyIds],
    );
    await globalThis.testDataSource.query(
      `DELETE FROM "${SCHEMA}"."workflowRun" WHERE "coreWorkflowId" = $1`,
      [coreWorkflowId],
    );
    await deleteCoreWorkflows({ coreWorkflowIds: [coreWorkflowId] });
  });

  const findRunTriggerIds = async () => {
    await waitForAllJobsToFinish();

    const runs = await findWorkflowRunsByCoreWorkflowId(coreWorkflowId);

    return runs
      .map(
        ({ state }) =>
          (state as unknown as { flow: { trigger: StoredTrigger } }).flow
            .trigger.id,
      )
      .sort();
  };

  const createCompany = async (name: string) => {
    const response = await client
      .post('/graphql')
      .set('Authorization', `Bearer ${APPLE_JANE_ADMIN_ACCESS_TOKEN}`)
      .send({
        query: `mutation { createCompany(data: { name: "${name}" }) { id } }`,
      });

    expect(response.body.errors).toBeUndefined();
    companyIds.push(response.body.data.createCompany.id);
  };

  it('@custom stores unique ids and connects every trigger to the first step', () => {
    expect(triggers.map(({ name }) => name)).toEqual(['Filtered', 'Webhook']);
    expect(new Set(triggers.map(({ id }) => id)).size).toBe(2);

    const [{ nextStepIds }] = triggers;

    expect(nextStepIds).toHaveLength(1);
    expect(triggers.map((trigger) => trigger.nextStepIds)).toEqual([
      nextStepIds,
      nextStepIds,
    ]);
  });

  it('@custom gives the triggers of a duplicated workflow their own ids', async () => {
    const { duplicateCoreWorkflow } = await coreWorkflowGraphqlRequest<{
      duplicateCoreWorkflow: { id: string };
    }>({
      query: `
        mutation Duplicate($input: DuplicateCoreWorkflowInput!) {
          duplicateCoreWorkflow(input: $input) { id }
        }
      `,
      variables: {
        input: {
          coreWorkflowIdToDuplicate: coreWorkflowId,
          coreWorkflowVersionIdToCopy: activeCoreWorkflowVersionId,
        },
      },
    });

    const [copy] = await globalThis.testDataSource.query(
      `SELECT triggers FROM core."workflowVersion" WHERE "coreWorkflowId" = $1`,
      [duplicateCoreWorkflow.id],
    );

    await deleteCoreWorkflows({ coreWorkflowIds: [duplicateCoreWorkflow.id] });

    expect(copy.triggers.map(({ name }: StoredTrigger) => name)).toEqual([
      'Filtered',
      'Webhook',
    ]);
    expect(
      new Set([...triggers, ...copy.triggers].map(({ id }) => id)).size,
    ).toBe(4);
  });

  it('@custom records which trigger started each run', async () => {
    const [filtered, webhook] = triggers.map(({ id }) => id);

    await createCompany(FILTERED_NAME);
    expect(await findRunTriggerIds()).toEqual([filtered]);

    await createCompany('other company');
    expect(await findRunTriggerIds()).toEqual([filtered]);

    await client
      .get(`/webhooks/workflows/${SEED_APPLE_WORKSPACE_ID}/${coreWorkflowId}`)
      .expect(200);
    expect(await findRunTriggerIds()).toEqual([filtered, webhook].sort());
  }, 70000);
});

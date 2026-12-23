import request from 'supertest';
import {
  activateCoreWorkflowVersion,
  createCoreWorkflow,
  createCoreWorkflowVersionStep,
  deleteCoreWorkflows,
  updateCoreWorkflowVersionTrigger,
} from 'test/integration/graphql/suites/workflow/utils/core-workflow.util';
import { findWorkflowRunsByCoreWorkflowId } from 'test/integration/graphql/suites/workflow/utils/find-workflow-runs-by-core-workflow-id.util';
import { waitForAllJobsToFinish } from 'test/integration/utils/wait-for-all-jobs-to-finish.util';

import { getWorkspaceSchemaName } from 'src/engine/workspace-datasource/utils/get-workspace-schema-name.util';
import { SEED_APPLE_WORKSPACE_ID } from 'src/engine/workspace-manager/dev-seeder/core/constants/seeder-workspaces.constant';

const SCHEMA = getWorkspaceSchemaName(SEED_APPLE_WORKSPACE_ID);
const STEP_FILTER_GROUP_ID = 'a1b2c3d4-1111-4a2b-8c3d-000000000003';
const MATCHING_NAME = 'record-event-list-co';

const mutateCompany = async (query: string) => {
  const response = await request(`http://localhost:${APP_PORT}`)
    .post('/graphql')
    .set('Authorization', `Bearer ${APPLE_JANE_ADMIN_ACCESS_TOKEN}`)
    .send({ query: `mutation { company: ${query} { id } }` });

  expect(response.body.errors).toBeUndefined();

  return response.body.data.company.id as string;
};

describe('record event trigger with several events', () => {
  let coreWorkflowId: string;
  const companyIds: string[] = [];

  beforeAll(async () => {
    jest.useRealTimers();

    const workflow = await createCoreWorkflow({ name: 'Record event list' });

    coreWorkflowId = workflow.coreWorkflowId;

    await updateCoreWorkflowVersionTrigger({
      coreWorkflowVersionId: workflow.coreWorkflowVersionId,
      trigger: {
        name: 'Record event',
        type: 'DATABASE_EVENT',
        settings: {
          eventName: ['company.created', 'company.deleted', 'company.restored'],
          outputSchema: {},
          filter: {
            stepFilterGroups: [
              { id: STEP_FILTER_GROUP_ID, logicalOperator: 'AND' },
            ],
            stepFilters: [
              {
                id: 'a1b2c3d4-2222-4a2b-8c3d-000000000004',
                type: 'TEXT',
                operand: 'CONTAINS',
                value: MATCHING_NAME,
                stepOutputKey: '{{trigger.properties.after.name}}',
                stepFilterGroupId: STEP_FILTER_GROUP_ID,
              },
            ],
          },
        },
        nextStepIds: [],
        position: { x: 0, y: 0 },
      },
    });
    await createCoreWorkflowVersionStep({
      coreWorkflowVersionId: workflow.coreWorkflowVersionId,
      stepType: 'FIND_RECORDS',
    });
    await activateCoreWorkflowVersion({
      coreWorkflowVersionId: workflow.coreWorkflowVersionId,
    });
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

  const countRunsAfter = async (query: string) => {
    companyIds.push(await mutateCompany(query));
    await waitForAllJobsToFinish();

    return (await findWorkflowRunsByCoreWorkflowId(coreWorkflowId)).length;
  };

  it('@custom starts one run for each selected event that matches the filter', async () => {
    expect(
      await countRunsAfter(`createCompany(data: { name: "${MATCHING_NAME}" })`),
    ).toBe(1);

    const [companyId] = companyIds;

    expect(
      await countRunsAfter(
        `updateCompany(id: "${companyId}", data: { name: "${MATCHING_NAME}-2" })`,
      ),
    ).toBe(1);
    expect(await countRunsAfter(`deleteCompany(id: "${companyId}")`)).toBe(2);
    expect(await countRunsAfter(`restoreCompany(id: "${companyId}")`)).toBe(3);
    expect(
      await countRunsAfter('createCompany(data: { name: "other company" })'),
    ).toBe(3);
  }, 70000);
});

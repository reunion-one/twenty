import { postGraphqlRequest } from '@/sdk/logic-function/utils/post-graphql-request.util';

export type RunWorkflowInput = {
  workflowUniversalIdentifier: string;
  payload?: Record<string, unknown>;
};

export type RunWorkflowResult = {
  workflowRunId: string;
};

const RUN_WORKFLOW_MUTATION = `
  mutation RunWorkflow($input: RunWorkflowInput!) {
    runWorkflow(input: $input) {
      workflowRunId
    }
  }
`;

export const runWorkflow = async (
  input: RunWorkflowInput,
): Promise<RunWorkflowResult> => {
  const { runWorkflow: result } = await postGraphqlRequest<
    { input: RunWorkflowInput },
    { runWorkflow: RunWorkflowResult }
  >({
    query: RUN_WORKFLOW_MUTATION,
    variables: { input },
    caller: 'runWorkflow',
    path: '/graphql',
  });

  return result;
};

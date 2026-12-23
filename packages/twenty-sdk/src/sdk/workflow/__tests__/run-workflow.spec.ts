import { afterEach, describe, expect, it, vi } from 'vitest';

import { runWorkflow } from '@/sdk/workflow/run-workflow';

describe('runWorkflow', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
  });

  it('@custom posts to /graphql with the application token and returns the run ID', async () => {
    vi.stubEnv('TWENTY_API_URL', 'https://api.test');
    vi.stubEnv('TWENTY_APP_APPLICATION_ACCESS_TOKEN', 'app-token');

    const result = { workflowRunId: 'run-id' };
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValue(Response.json({ data: { runWorkflow: result } }));
    const input = {
      workflowUniversalIdentifier: 'workflow-id',
      payload: { companyName: 'Acme' },
    };

    await expect(runWorkflow(input)).resolves.toEqual(result);

    expect(fetchSpy).toHaveBeenCalledExactlyOnceWith(
      'https://api.test/graphql',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({ Authorization: 'Bearer app-token' }),
      }),
    );

    const body = JSON.parse(fetchSpy.mock.calls[0][1]?.body as string);

    expect(body.query).toContain('runWorkflow(input: $input)');
    expect(body.variables).toEqual({ input });
  });
});

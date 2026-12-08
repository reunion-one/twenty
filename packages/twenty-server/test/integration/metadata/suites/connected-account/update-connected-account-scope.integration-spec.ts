import { gql } from 'graphql-tag';
import { makeMetadataApiRequestWithMemberRole } from 'test/integration/metadata/suites/utils/make-metadata-api-request-with-member-role.util';
import { makeMetadataApiRequest } from 'test/integration/metadata/suites/utils/make-metadata-api-request.util';

import { CONNECTED_ACCOUNT_DATA_SEED_IDS } from 'src/engine/workspace-manager/dev-seeder/data/constants/connected-account-data-seeds.constant';

const UPDATE_CONNECTED_ACCOUNT_SCOPE = gql`
  mutation UpdateConnectedAccountScope(
    $id: UUID!
    $scope: ConnectedAccountScope!
  ) {
    updateConnectedAccountScope(id: $id, scope: $scope) {
      id
      scope
    }
  }
`;

describe('updateConnectedAccountScope @custom (e2e)', () => {
  afterAll(async () => {
    await globalThis.testDataSource.query(
      'UPDATE core."connectedAccount" SET scope = $1 WHERE id = $2',
      ['USER', CONNECTED_ACCOUNT_DATA_SEED_IDS.JANE],
    );
  });

  it('lets the owner switch USER -> WORKSPACE -> USER and persists the scope', async () => {
    const id = CONNECTED_ACCOUNT_DATA_SEED_IDS.JANE;
    const initialAccounts = await globalThis.testDataSource.query(
      'SELECT scope FROM core."connectedAccount" WHERE id = $1',
      [id],
    );

    expect(initialAccounts).toEqual([{ scope: 'USER' }]);

    for (const scope of ['WORKSPACE', 'USER']) {
      const response = await makeMetadataApiRequest({
        query: UPDATE_CONNECTED_ACCOUNT_SCOPE,
        variables: { id, scope },
      });

      expect(response.status).toBe(200);
      expect(response.body.errors).toBeUndefined();
      expect(response.body.data.updateConnectedAccountScope).toEqual({
        id,
        scope,
      });

      const accounts = await globalThis.testDataSource.query(
        'SELECT scope FROM core."connectedAccount" WHERE id = $1',
        [id],
      );

      expect(accounts).toEqual([{ scope }]);
    }
  });

  it('rejects a non-owner with an ownership error', async () => {
    const response = await makeMetadataApiRequestWithMemberRole({
      query: UPDATE_CONNECTED_ACCOUNT_SCOPE,
      variables: {
        id: CONNECTED_ACCOUNT_DATA_SEED_IDS.JANE,
        scope: 'WORKSPACE',
      },
    });

    expect(response.status).toBe(200);
    expect(response.body.errors?.[0]?.extensions?.code).toBe('FORBIDDEN');
    expect(response.body.errors?.[0]?.message).toContain(
      'scope cannot be changed by user workspace',
    );
  });

  it('rejects an APP account', async () => {
    const response = await makeMetadataApiRequestWithMemberRole({
      query: UPDATE_CONNECTED_ACCOUNT_SCOPE,
      variables: {
        id: CONNECTED_ACCOUNT_DATA_SEED_IDS.JONY_SHARED,
        scope: 'USER',
      },
    });

    expect(response.status).toBe(200);
    expect(response.body.errors?.[0]?.extensions?.code).toBe('BAD_USER_INPUT');
    expect(response.body.errors?.[0]?.message).toContain(
      'provider does not support scope changes',
    );
  });
});

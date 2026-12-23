import { createOneOperation } from 'test/integration/graphql/utils/create-one-operation.util';
import { destroyOneOperation } from 'test/integration/graphql/utils/destroy-one-operation.util';
import { findOneOperation } from 'test/integration/graphql/utils/find-one-operation.util';
import { updateOneOperation } from 'test/integration/graphql/utils/update-one-operation.util';
import {
  findApplicationDefaultRoleId,
  findApplicationGrantRole,
  findApplicationIdByUniversalIdentifier,
  findRolePermissionSnapshot,
} from 'test/integration/metadata/suites/application-grant-role/utils/find-application-grant-role.util';
import { buildBaseManifest } from 'test/integration/metadata/suites/application/utils/build-base-manifest.util';
import { cleanupApplicationAndAppRegistration } from 'test/integration/metadata/suites/application/utils/cleanup-application-and-app-registration.util';
import { setupApplicationForSync } from 'test/integration/metadata/suites/application/utils/setup-application-for-sync.util';
import { syncApplication } from 'test/integration/metadata/suites/application/utils/sync-application.util';
import { generateApplicationAccessToken } from 'test/integration/utils/generate-application-access-token.util';
import { jestExpectToBeDefined } from 'test/utils/jest-expect-to-be-defined.util.test';
import { STANDARD_OBJECTS } from 'twenty-shared/metadata';
import { v4 as uuidv4 } from 'uuid';

import { ErrorCode } from 'src/engine/core-modules/graphql/utils/graphql-errors.util';
import { SEED_APPLE_WORKSPACE_ID } from 'src/engine/workspace-manager/dev-seeder/core/constants/seeder-workspaces.constant';

const APPLICATION_UNIVERSAL_IDENTIFIER = uuidv4();
const ROLE_UNIVERSAL_IDENTIFIER = uuidv4();
const COMPANY = STANDARD_OBJECTS.company;

describe('Application role field permissions', () => {
  let companyId: string | undefined;

  beforeAll(async () => {
    await setupApplicationForSync({
      applicationUniversalIdentifier: APPLICATION_UNIVERSAL_IDENTIFIER,
      name: 'Field Permissions App',
      description: 'App with restricted access to company fields',
      sourcePath: 'test-application-role-field-permissions',
    });

    const { data, errors } = await createOneOperation({
      objectMetadataSingularName: 'company',
      input: { name: 'Field permissions company' },
      expectToFail: false,
    });

    expect(errors).toBeUndefined();
    companyId = data.createOneResponse.id;
  }, 60000);

  afterAll(async () => {
    try {
      if (companyId !== undefined) {
        await destroyOneOperation({
          objectMetadataSingularName: 'company',
          recordId: companyId,
        });
      }
    } finally {
      await cleanupApplicationAndAppRegistration({
        applicationUniversalIdentifier: APPLICATION_UNIVERSAL_IDENTIFIER,
      });
    }
  }, 60000);

  it('enforces field limits through the grant role and lifts write access restrictions on sync @custom', async () => {
    jestExpectToBeDefined(companyId);

    const recordId = companyId;
    const companyPermissions = {
      objectUniversalIdentifier: COMPANY.universalIdentifier,
      canReadAllRecords: true,
      canUpdateAllRecords: true,
      unreadableFields: [COMPANY.fields.address.universalIdentifier],
    };
    const manifest = buildBaseManifest({
      appId: APPLICATION_UNIVERSAL_IDENTIFIER,
      roleId: ROLE_UNIVERSAL_IDENTIFIER,
      overrides: {
        roles: [
          {
            universalIdentifier: ROLE_UNIVERSAL_IDENTIFIER,
            label: 'Company field access',
            recordsPermissions: {
              objects: [
                {
                  ...companyPermissions,
                  uneditableFields: [
                    COMPANY.fields.linkedinLink.universalIdentifier,
                  ],
                },
              ],
            },
          },
        ],
      },
    });

    const initialSync = await syncApplication({ manifest });

    expect(initialSync.errors).toBeUndefined();

    const applicationId = await findApplicationIdByUniversalIdentifier({
      universalIdentifier: APPLICATION_UNIVERSAL_IDENTIFIER,
    });

    jestExpectToBeDefined(applicationId);

    const grant = await findApplicationGrantRole({
      applicationId,
      workspaceId: SEED_APPLE_WORKSPACE_ID,
    });

    jestExpectToBeDefined(grant);

    const requestedRoleId = await findApplicationDefaultRoleId({
      applicationId,
    });
    const requestedPermissions =
      await findRolePermissionSnapshot(requestedRoleId);
    const grantPermissions = await findRolePermissionSnapshot(grant.role.id);

    expect(grant.role.id).not.toBe(requestedRoleId);
    expect(grantPermissions.fieldPermissions).toEqual(
      requestedPermissions.fieldPermissions,
    );
    expect(grantPermissions.fieldPermissions).toHaveLength(2);
    expect(grantPermissions.fieldPermissions).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          canReadFieldValue: false,
          canUpdateFieldValue: null,
        }),
        expect.objectContaining({
          canReadFieldValue: null,
          canUpdateFieldValue: false,
        }),
      ]),
    );

    const token = await generateApplicationAccessToken({
      applicationId,
      workspaceId: SEED_APPLE_WORKSPACE_ID,
    });
    const updateCompany = {
      objectMetadataSingularName: 'company',
      recordId,
      token,
    };
    const name = 'Updated by the application';
    const openUpdate = await updateOneOperation({
      ...updateCompany,
      input: { name },
      gqlFields: 'id name',
    });

    expect(openUpdate.errors).toBeUndefined();
    expect(openUpdate.data.updateOneResponse).toEqual({ id: recordId, name });

    const linkedinLink = {
      primaryLinkUrl: 'https://linkedin.com/company/field-permissions',
    };
    const lockedUpdate = await updateOneOperation({
      ...updateCompany,
      input: { linkedinLink },
      expectToFail: true,
    });

    expect(lockedUpdate.errors?.[0]?.extensions?.code).toBe(
      ErrorCode.FORBIDDEN,
    );

    const hiddenRead = await findOneOperation({
      objectMetadataSingularName: 'company',
      filter: { id: { eq: recordId } },
      gqlFields: 'id address { addressCity }',
      token,
      expectToFail: true,
    });

    expect(hiddenRead.errors?.[0]?.extensions?.code).toBe(ErrorCode.FORBIDDEN);

    const updatedSync = await syncApplication({
      manifest: {
        ...manifest,
        roles: manifest.roles.map((role) => ({
          ...role,
          recordsPermissions: { objects: [companyPermissions] },
        })),
      },
    });

    expect(updatedSync.errors).toBeUndefined();

    const unlockedUpdate = await updateOneOperation({
      ...updateCompany,
      input: { linkedinLink },
      gqlFields: 'id linkedinLink { primaryLinkUrl }',
    });

    expect(unlockedUpdate.errors).toBeUndefined();
    expect(unlockedUpdate.data.updateOneResponse).toEqual({
      id: recordId,
      linkedinLink,
    });
  }, 60000);
});

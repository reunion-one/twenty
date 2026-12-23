import { fromFlatLogicFunctionToLogicFunctionManifest } from 'src/engine/core-modules/application/application-manifest/converters/from-flat-logic-function-to-logic-function-manifest.util';
import { type FlatLogicFunction } from 'src/engine/metadata-modules/logic-function/types/flat-logic-function.type';
import { resolveDatabaseEventTriggerManifestSettingsOrThrow } from 'src/engine/core-modules/application/application-manifest/utils/resolve-database-event-trigger-manifest-settings-or-throw.util';
import { getFlatObjectMetadataMock } from 'src/engine/metadata-modules/flat-object-metadata/__mocks__/get-flat-object-metadata.mock';

describe('fromFlatLogicFunctionToLogicFunctionManifest @custom', () => {
  it('exports a stored email.observed trigger as a workspace event', () => {
    const manifest = fromFlatLogicFunctionToLogicFunctionManifest({
      logicFunction: {
        universalIdentifier: 'function-1',
        name: 'save-email',
        timeoutSeconds: 30,
        checksum: 'checksum',
        sourceHandlerPath: 'src/save-email.ts',
        builtHandlerPath: 'save-email.mjs',
        handlerName: 'default.config.handler',
        databaseEventTriggerSettings: { eventName: 'email.observed' },
      } as FlatLogicFunction,
      flatObjectMetadataMaps: {
        byUniversalIdentifier: {},
        universalIdentifierById: {},
        universalIdentifiersByApplicationId: {},
      },
      flatFieldMetadataMaps: {
        byUniversalIdentifier: {},
        universalIdentifierById: {},
        universalIdentifiersByApplicationId: {},
      },
    });

    expect(manifest?.eventTriggerSettings).toEqual({
      on: 'workspaceEvent',
      eventName: 'email.observed',
    });
    expect(manifest?.databaseEventTriggerSettings).toBeUndefined();
  });
});

it('@custom round-trips a logic function record event action list', () => {
  const objectUniversalIdentifier = '22222222-2222-4222-8222-222222222222';
  const flatObjectMetadataMaps = {
    byUniversalIdentifier: {
      [objectUniversalIdentifier]: getFlatObjectMetadataMock({
        universalIdentifier: objectUniversalIdentifier,
        nameSingular: 'company',
      }),
    },
    universalIdentifierById: {},
    universalIdentifiersByApplicationId: {},
  };
  const flatFieldMetadataMaps = {
    byUniversalIdentifier: {},
    universalIdentifierById: {},
    universalIdentifiersByApplicationId: {},
  };
  const eventName = ['company.created', 'company.updated'];
  const manifest = fromFlatLogicFunctionToLogicFunctionManifest({
    logicFunction: {
      universalIdentifier: 'function-1',
      name: 'company-change',
      timeoutSeconds: 30,
      checksum: 'checksum',
      sourceHandlerPath: 'src/company-change.ts',
      builtHandlerPath: 'company-change.mjs',
      handlerName: 'default.config.handler',
      databaseEventTriggerSettings: { eventName },
    } as FlatLogicFunction,
    flatObjectMetadataMaps,
    flatFieldMetadataMaps,
  });

  expect(manifest?.eventTriggerSettings).toEqual({
    on: 'recordEvent',
    objectUniversalIdentifier,
    action: ['created', 'updated'],
  });
  const settings = manifest?.eventTriggerSettings;

  if (settings?.on !== 'recordEvent') {
    throw new Error('Expected a record event manifest');
  }

  expect(
    resolveDatabaseEventTriggerManifestSettingsOrThrow({
      settings,
      lookup: {
        objectMaps: [flatObjectMetadataMaps],
        fieldMaps: [flatFieldMetadataMaps],
      },
      subject: 'Logic function',
    }),
  ).toEqual({ eventName });
});

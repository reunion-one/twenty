import { fromFlatLogicFunctionToLogicFunctionManifest } from 'src/engine/core-modules/application/application-manifest/converters/from-flat-logic-function-to-logic-function-manifest.util';
import { type FlatLogicFunction } from 'src/engine/metadata-modules/logic-function/types/flat-logic-function.type';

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

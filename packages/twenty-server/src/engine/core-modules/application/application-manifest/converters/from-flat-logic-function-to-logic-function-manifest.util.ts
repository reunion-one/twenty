import { type LogicFunctionManifest } from 'twenty-shared/application';
import { isDefined } from 'twenty-shared/utils';

import { type AllFlatEntityMaps } from 'src/engine/metadata-modules/flat-entity/types/all-flat-entity-maps.type';
import { type FlatLogicFunction } from 'src/engine/metadata-modules/logic-function/types/flat-logic-function.type';
import { printDatabaseEventTriggerSettings } from 'src/engine/workspace-event-emitter/utils/print-database-event-trigger-settings.util';
import { exportRecordEventActionList } from 'src/engine/core-modules/application/application-manifest/utils/export-record-event-action-list.util';

export const fromFlatLogicFunctionToLogicFunctionManifest = ({
  logicFunction,
  flatObjectMetadataMaps,
  flatFieldMetadataMaps,
}: {
  logicFunction: FlatLogicFunction;
} & Pick<
  AllFlatEntityMaps,
  'flatObjectMetadataMaps' | 'flatFieldMetadataMaps'
>): LogicFunctionManifest | undefined => {
  if (!isDefined(logicFunction.checksum)) {
    return undefined;
  }
  const storedSettings = logicFunction.databaseEventTriggerSettings;
  const printedSettings = isDefined(storedSettings)
    ? printDatabaseEventTriggerSettings({
        settings: storedSettings,
        flatObjectMetadataMaps,
        flatFieldMetadataMaps,
      })
    : undefined;
  const recordEventSettings =
    isDefined(printedSettings) && Array.isArray(printedSettings.eventName)
      ? exportRecordEventActionList({
          settings: printedSettings,
          lookup: {
            objectMaps: [flatObjectMetadataMaps],
            fieldMaps: [flatFieldMetadataMaps],
          },
        })
      : undefined;

  if (
    Array.isArray(printedSettings?.eventName) &&
    !isDefined(recordEventSettings)
  ) {
    return undefined;
  }

  return {
    universalIdentifier: logicFunction.universalIdentifier,
    name: logicFunction.name,
    ...(isDefined(logicFunction.description)
      ? { description: logicFunction.description }
      : {}),
    timeoutSeconds: logicFunction.timeoutSeconds,
    ...(isDefined(logicFunction.retryLimit)
      ? { retryLimit: logicFunction.retryLimit }
      : {}),
    ...(isDefined(logicFunction.jobFailureHandlerName)
      ? { jobFailureHandlerName: logicFunction.jobFailureHandlerName }
      : {}),
    sourceHandlerPath: logicFunction.sourceHandlerPath,
    builtHandlerPath: logicFunction.builtHandlerPath,
    builtHandlerChecksum: logicFunction.checksum,
    handlerName: logicFunction.handlerName,
    ...(isDefined(logicFunction.cronTriggerSettings)
      ? { cronTriggerSettings: logicFunction.cronTriggerSettings }
      : {}),
    ...(logicFunction.databaseEventTriggerSettings?.eventName ===
    'email.observed'
      ? {
          eventTriggerSettings: {
            on: 'workspaceEvent',
            eventName: 'email.observed',
          },
        }
      : isDefined(recordEventSettings)
        ? { eventTriggerSettings: recordEventSettings }
        : isDefined(printedSettings) &&
            typeof printedSettings.eventName === 'string'
          ? {
              databaseEventTriggerSettings: {
                ...printedSettings,
                eventName: printedSettings.eventName,
              },
            }
          : {}),
    ...(isDefined(logicFunction.appEventTriggerSettings)
      ? {
          eventTriggerSettings: {
            on: 'appEvent',
            eventUniversalIdentifier:
              logicFunction.appEventTriggerSettings.eventUniversalIdentifier,
          },
        }
      : {}),
    ...(isDefined(logicFunction.httpRouteTriggerSettings)
      ? { httpRouteTriggerSettings: logicFunction.httpRouteTriggerSettings }
      : {}),
    ...(isDefined(logicFunction.serverRouteTriggerSettings)
      ? { serverRouteTriggerSettings: logicFunction.serverRouteTriggerSettings }
      : {}),
    ...(isDefined(logicFunction.toolTriggerSettings)
      ? { toolTriggerSettings: logicFunction.toolTriggerSettings }
      : {}),
    ...(isDefined(logicFunction.workflowActionTriggerSettings)
      ? {
          workflowActionTriggerSettings:
            logicFunction.workflowActionTriggerSettings,
        }
      : {}),
  };
};

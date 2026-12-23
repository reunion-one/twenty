import {
  parseDatabaseEventTriggerEventName,
  type DatabaseEventTriggerSettings,
  type RecordEventTriggerManifestSettings,
} from 'twenty-shared/application';
import { isDefined } from 'twenty-shared/utils';

import { type DatabaseEventTriggerManifestLookup } from 'src/engine/core-modules/application/application-manifest/types/database-event-trigger-manifest-lookup.type';
import { computeDatabaseEventWatchedFieldName } from 'src/engine/core-modules/application/application-manifest/utils/compute-database-event-watched-field-name.util';
import { findDatabaseEventTriggerManifestObjectUniversalIdentifier } from 'src/engine/core-modules/application/application-manifest/utils/find-database-event-trigger-manifest-object-universal-identifier.util';
import { toDatabaseEventTriggerManifestField } from 'src/engine/core-modules/application/application-manifest/utils/to-database-event-trigger-manifest-field.util';

export const exportRecordEventActionList = ({
  settings,
  lookup,
}: {
  settings: DatabaseEventTriggerSettings;
  lookup: DatabaseEventTriggerManifestLookup;
}): RecordEventTriggerManifestSettings | undefined => {
  const { objectName, actions } = parseDatabaseEventTriggerEventName(
    settings.eventName,
  );
  const objectUniversalIdentifier =
    findDatabaseEventTriggerManifestObjectUniversalIdentifier({
      lookup,
      objectNameSingular: objectName,
    });

  if (
    !isDefined(objectUniversalIdentifier) ||
    actions.length === 0 ||
    !actions.every(
      (action) =>
        action === 'created' ||
        action === 'updated' ||
        action === 'deleted' ||
        action === 'destroyed' ||
        action === 'restored',
    )
  ) {
    return undefined;
  }

  const watchedFieldUniversalIdentifiers = settings.updatedFields?.map(
    (name) =>
      lookup.fieldMaps
        .flatMap((map) => Object.values(map.byUniversalIdentifier))
        .filter(isDefined)
        .map(toDatabaseEventTriggerManifestField)
        .find(
          (field) =>
            field.objectUniversalIdentifier === objectUniversalIdentifier &&
            computeDatabaseEventWatchedFieldName(field) === name,
        )?.universalIdentifier,
  );

  if (
    watchedFieldUniversalIdentifiers?.some(
      (identifier) => !isDefined(identifier),
    )
  ) {
    return undefined;
  }

  return {
    on: 'recordEvent',
    objectUniversalIdentifier,
    action: actions,
    ...(isDefined(watchedFieldUniversalIdentifiers) && {
      watchedFieldUniversalIdentifiers:
        watchedFieldUniversalIdentifiers.filter(isDefined),
    }),
    ...(isDefined(settings.condition) && { condition: settings.condition }),
    ...(isDefined(settings.batchMode) && { batchMode: settings.batchMode }),
  };
};

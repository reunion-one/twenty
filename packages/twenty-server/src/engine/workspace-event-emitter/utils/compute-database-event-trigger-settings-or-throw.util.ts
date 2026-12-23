import { isNonEmptyString } from '@sniptt/guards';
import {
  databaseEventTriggerEventNameSchema,
  parseDatabaseEventTriggerEventName,
  type DatabaseEventTriggerSettings,
} from 'twenty-shared/application';
import { isDefined } from 'twenty-shared/utils';
import isEqual from 'lodash.isequal';

import { type FlatEntityMaps } from 'src/engine/metadata-modules/flat-entity/types/flat-entity-maps.type';
import { type FlatFieldMetadata } from 'src/engine/metadata-modules/flat-field-metadata/types/flat-field-metadata.type';
import { type FlatObjectMetadata } from 'src/engine/metadata-modules/flat-object-metadata/types/flat-object-metadata.type';
import { compileValidationRuleTree } from 'src/engine/metadata-modules/validation-rule/utils/compile-validation-rule-tree.util';
import { buildDatabaseEventTriggerConditionFields } from 'src/engine/workspace-event-emitter/utils/build-database-event-trigger-condition-fields.util';
import { printDatabaseEventTriggerSettings } from 'src/engine/workspace-event-emitter/utils/print-database-event-trigger-settings.util';

// Settings validation sees no object metadata, so conditions are compiled where triggers are written
export const computeDatabaseEventTriggerSettingsOrThrow = ({
  settings,
  storedSettings = [],
  flatObjectMetadataMaps,
  flatFieldMetadataMaps,
  throwInvalidCondition,
}: {
  settings: DatabaseEventTriggerSettings;
  storedSettings?: DatabaseEventTriggerSettings[];
  flatObjectMetadataMaps: FlatEntityMaps<FlatObjectMetadata>;
  flatFieldMetadataMaps: FlatEntityMaps<FlatFieldMetadata>;
  throwInvalidCondition: (invalidCondition: {
    condition: string;
    reason: string;
  }) => never;
}): DatabaseEventTriggerSettings => {
  const {
    condition,
    conditionTree: _conditionTree,
    ...settingsWithoutCondition
  } = settings;

  if (
    Array.isArray(settings.eventName) &&
    (!databaseEventTriggerEventNameSchema(
      /^[a-z][a-zA-Z0-9_]*\.(created|updated|deleted|destroyed|restored)$/,
    ).safeParse(settings.eventName).success ||
      (settings.updatedFields?.length &&
        !parseDatabaseEventTriggerEventName(
          settings.eventName,
        ).actions.includes('updated')))
  ) {
    return throwInvalidCondition({
      condition: condition ?? '',
      reason:
        'an event list needs one object, specific actions, and an updated event when watching fields',
    });
  }

  if (!isNonEmptyString(condition)) {
    return settingsWithoutCondition;
  }

  // A stored condition whose field was later deleted must not block unrelated edits
  const unchangedStoredSettings = storedSettings.find((stored) => {
    const printedStoredSettings = printDatabaseEventTriggerSettings({
      settings: stored,
      flatObjectMetadataMaps,
      flatFieldMetadataMaps,
    });

    return (
      isEqual(printedStoredSettings.eventName, settings.eventName) &&
      printedStoredSettings.condition === condition
    );
  });

  if (isDefined(unchangedStoredSettings)) {
    const { conditionTree, condition: storedCondition } =
      unchangedStoredSettings;

    return {
      ...settingsWithoutCondition,
      ...(isDefined(conditionTree)
        ? { conditionTree }
        : { condition: storedCondition }),
    };
  }

  const fields = buildDatabaseEventTriggerConditionFields({
    eventName: settings.eventName,
    flatObjectMetadataMaps,
    flatFieldMetadataMaps,
  });

  if (!isDefined(fields)) {
    return throwInvalidCondition({
      condition,
      reason: 'a condition needs a trigger on one known object',
    });
  }

  const compilation = compileValidationRuleTree({
    expression: condition,
    fields,
  });

  if (!compilation.isValid) {
    return throwInvalidCondition({
      condition,
      reason: compilation.errorMessage,
    });
  }

  return { ...settingsWithoutCondition, conditionTree: compilation.tree };
};

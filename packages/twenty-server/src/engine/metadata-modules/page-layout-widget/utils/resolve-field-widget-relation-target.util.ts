import { isNonEmptyString } from '@sniptt/guards';
import { FieldMetadataType, RelationType } from 'twenty-shared/types';
import { isDefined } from 'twenty-shared/utils';

import { type FlatEntityMaps } from 'src/engine/metadata-modules/flat-entity/types/flat-entity-maps.type';
import { type FlatFieldMetadata } from 'src/engine/metadata-modules/flat-field-metadata/types/flat-field-metadata.type';
import { isFlatFieldMetadataOfType } from 'src/engine/metadata-modules/flat-field-metadata/utils/is-flat-field-metadata-of-type.util';
import { findActiveFlatFieldMetadataById } from 'src/engine/metadata-modules/page-layout-widget/utils/find-active-flat-field-metadata-by-id.util';

export const resolveFieldWidgetRelationTarget = (
  field: FlatFieldMetadata,
  flatFieldMetadataMaps: FlatEntityMaps<FlatFieldMetadata>,
): { objectMetadataId: string; length: number } | undefined => {
  if (
    !isFlatFieldMetadataOfType(field, FieldMetadataType.RELATION) ||
    ![RelationType.ONE_TO_MANY, RelationType.MANY_TO_ONE].includes(
      field.settings.relationType,
    ) ||
    !isDefined(field.relationTargetObjectMetadataId)
  ) {
    return undefined;
  }
  if (!isNonEmptyString(field.settings.junctionTargetFieldId)) {
    const reverseTargets = Object.values(
      flatFieldMetadataMaps.byUniversalIdentifier,
    )
      .filter(isDefined)
      .filter((candidate) => {
        if (
          candidate.objectMetadataId !== field.relationTargetObjectMetadataId ||
          candidate.id === field.relationTargetFieldMetadataId
        ) {
          return false;
        }
        const owner = findActiveFlatFieldMetadataById(
          candidate.relationTargetFieldMetadataId,
          flatFieldMetadataMaps,
        );
        return (
          isDefined(owner) &&
          isFlatFieldMetadataOfType(owner, FieldMetadataType.RELATION) &&
          owner.settings.relationType === RelationType.ONE_TO_MANY &&
          owner.relationTargetObjectMetadataId ===
            field.relationTargetObjectMetadataId &&
          isDefined(field.relationTargetFieldMetadataId) &&
          owner.settings.junctionTargetFieldId ===
            field.relationTargetFieldMetadataId
        );
      });
    if (reverseTargets.length === 0) {
      return {
        objectMetadataId: field.relationTargetObjectMetadataId,
        length: 1,
      };
    }
    if (reverseTargets.length !== 1) {
      return undefined;
    }
    return resolveFieldWidgetRelationTarget(
      {
        ...field,
        settings: {
          ...field.settings,
          junctionTargetFieldId: reverseTargets[0].id,
        },
      },
      flatFieldMetadataMaps,
    );
  }
  const targetField = findActiveFlatFieldMetadataById(
    field.settings.junctionTargetFieldId,
    flatFieldMetadataMaps,
  );
  if (
    field.settings.relationType !== RelationType.ONE_TO_MANY ||
    !isDefined(targetField) ||
    !isFlatFieldMetadataOfType(targetField, FieldMetadataType.RELATION) ||
    targetField.settings.relationType !== RelationType.MANY_TO_ONE ||
    isNonEmptyString(targetField.settings.junctionTargetFieldId) ||
    targetField.objectMetadataId !== field.relationTargetObjectMetadataId ||
    !isDefined(targetField.relationTargetObjectMetadataId)
  ) {
    return undefined;
  }
  return {
    objectMetadataId: targetField.relationTargetObjectMetadataId,
    length: 2,
  };
};

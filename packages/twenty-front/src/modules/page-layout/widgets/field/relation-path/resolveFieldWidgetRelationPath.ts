import { findFieldMetadataItemByFieldMetadataId } from '@/object-metadata/utils/findFieldMetadataItemByFieldMetadataId';
import { getFieldRelations } from '@/object-record/record-field/ui/utils/junction/getFieldRelations';
import { type FieldMetadataItem } from '@/object-metadata/types/FieldMetadataItem';
import { isUsableJunctionConfig } from '@/object-record/record-field/ui/utils/junction/isUsableJunctionConfig';
import { type JunctionObjectMetadataItem } from '@/object-record/record-field/ui/utils/junction/types/JunctionObjectMetadataItem';
import { type ValidResolvedJunctionConfig } from '@/object-record/record-field/ui/utils/junction/types/ValidResolvedJunctionConfig';
import { resolveFieldWidgetJunctionConfig } from '@/page-layout/widgets/field/utils/resolveFieldWidgetJunctionConfig';
import { FieldMetadataType } from 'twenty-shared/types';
import {
  type RelationPathHop,
  computeRelationGqlFieldJoinColumnName,
  computeMorphRelationGqlFieldName,
  isDefined,
} from 'twenty-shared/utils';
import { RelationType } from '~/generated-metadata/graphql';

export type FieldWidgetRelationPathHop = RelationPathHop & {
  field: FieldMetadataItem;
  inverseField: FieldMetadataItem;
  inverseJoinColumnName: string;
  sourceObjectMetadataId: string;
  targetObjectMetadataId: string;
};

export type FieldWidgetRelationPath = {
  hops: FieldWidgetRelationPathHop[];
  targetObjectMetadataId: string;
  lastField: FieldMetadataItem;
  lastJunctionConfig?: ValidResolvedJunctionConfig;
  parentObjectMetadataId: string;
  hasMultipleParents: boolean;
};

export const resolveFieldWidgetRelationPath = ({
  sourceFieldMetadataItem,
  nestedRelationFieldMetadataId,
  objectMetadataItems,
  viewObjectMetadataId,
}: {
  sourceFieldMetadataItem: FieldMetadataItem | undefined;
  nestedRelationFieldMetadataId?: string | null;
  objectMetadataItems: JunctionObjectMetadataItem[];
  viewObjectMetadataId?: string;
}): FieldWidgetRelationPath | undefined => {
  const hops: FieldWidgetRelationPathHop[] = [];
  const append = (field: FieldMetadataItem): boolean => {
    if (
      field.type !== FieldMetadataType.RELATION ||
      field.isActive === false ||
      !isDefined(field.relation) ||
      ![RelationType.MANY_TO_ONE, RelationType.ONE_TO_MANY].includes(
        field.relation.type,
      )
    ) {
      return false;
    }
    const targetObject = objectMetadataItems.find(
      (object) => object.id === field.relation?.targetObjectMetadata.id,
    );
    const inverseField = findFieldMetadataItemByFieldMetadataId({
      fieldMetadataItems: targetObject?.fields,
      fieldMetadataId: field.relation.targetFieldMetadata.id,
    });
    const inverseRelation = isDefined(inverseField)
      ? getFieldRelations(inverseField).find(
          (relation) =>
            relation.targetObjectMetadata.id ===
              field.relation?.sourceObjectMetadata.id &&
            relation.targetFieldMetadata.id === field.id,
        )
      : undefined;
    if (
      !isDefined(inverseField) ||
      inverseField.isActive === false ||
      (inverseField.type !== FieldMetadataType.RELATION &&
        inverseField.type !== FieldMetadataType.MORPH_RELATION) ||
      !isDefined(inverseRelation) ||
      inverseRelation.targetObjectMetadata.id !==
        field.relation.sourceObjectMetadata.id ||
      inverseRelation.targetFieldMetadata.id !== field.id ||
      inverseRelation.type === field.relation.type
    ) {
      return false;
    }
    const inverseFieldName =
      inverseField.type === FieldMetadataType.MORPH_RELATION
        ? computeMorphRelationGqlFieldName({
            fieldName: inverseField.name,
            relationType: inverseRelation.type,
            targetObjectMetadataNameSingular:
              inverseRelation.targetObjectMetadata.nameSingular,
            targetObjectMetadataNamePlural:
              inverseRelation.targetObjectMetadata.namePlural,
          })
        : inverseField.name;
    hops.push({
      field,
      inverseField,
      inverseFieldName,
      inverseRelationType: inverseRelation.type,
      inverseJoinColumnName: computeRelationGqlFieldJoinColumnName({
        name: inverseFieldName,
      }),
      sourceObjectMetadataId: field.relation.sourceObjectMetadata.id,
      targetObjectMetadataId: field.relation.targetObjectMetadata.id,
    });
    return true;
  };

  const expand = (
    field: FieldMetadataItem,
  ): ValidResolvedJunctionConfig | null | undefined => {
    if (!append(field)) {
      return undefined;
    }
    const junctionConfig = resolveFieldWidgetJunctionConfig({
      fieldMetadataItem: field,
      objectMetadataItems,
    });
    if (!isDefined(junctionConfig)) {
      return null;
    }
    if (
      field.relation?.type !== RelationType.ONE_TO_MANY ||
      !isUsableJunctionConfig(junctionConfig) ||
      junctionConfig.isMorphRelation ||
      junctionConfig.sourceField?.type !== FieldMetadataType.RELATION
    ) {
      return undefined;
    }
    // Existing one-box views on the junction keep their original table object.
    if (
      !isDefined(nestedRelationFieldMetadataId) &&
      viewObjectMetadataId === field.relation.targetObjectMetadata.id
    ) {
      return null;
    }
    const targetField = junctionConfig.targetFields[0];
    if (
      targetField?.relation?.type !== RelationType.MANY_TO_ONE ||
      !append(targetField)
    ) {
      return undefined;
    }
    return junctionConfig;
  };

  if (!isDefined(sourceFieldMetadataItem)) {
    return undefined;
  }
  let lastField = sourceFieldMetadataItem;
  let parentObjectMetadataId =
    sourceFieldMetadataItem.relation?.sourceObjectMetadata.id;
  let lastJunctionConfig = expand(sourceFieldMetadataItem);
  if (lastJunctionConfig === undefined || !isDefined(parentObjectMetadataId)) {
    return undefined;
  }
  const hasMultipleParents =
    isDefined(nestedRelationFieldMetadataId) &&
    (isDefined(lastJunctionConfig) ||
      sourceFieldMetadataItem.relation?.type === RelationType.ONE_TO_MANY);
  if (isDefined(nestedRelationFieldMetadataId)) {
    parentObjectMetadataId = hops[hops.length - 1].targetObjectMetadataId;
    const nestedField = objectMetadataItems
      .find((object) => object.id === parentObjectMetadataId)
      ?.fields.find((field) => field.id === nestedRelationFieldMetadataId);
    if (!isDefined(nestedField)) {
      return undefined;
    }
    lastField = nestedField;
    lastJunctionConfig = expand(nestedField);
    if (lastJunctionConfig === undefined) {
      return undefined;
    }
  }
  if (
    hops.length > 4 ||
    (isDefined(viewObjectMetadataId) &&
      viewObjectMetadataId !== hops[hops.length - 1].targetObjectMetadataId)
  ) {
    return undefined;
  }
  return {
    hops,
    targetObjectMetadataId: hops[hops.length - 1].targetObjectMetadataId,
    lastField,
    lastJunctionConfig: lastJunctionConfig ?? undefined,
    parentObjectMetadataId,
    hasMultipleParents,
  };
};

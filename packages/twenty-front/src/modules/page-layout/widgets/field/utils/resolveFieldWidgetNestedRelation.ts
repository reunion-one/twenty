import { resolveFieldWidgetRelationPath } from '@/page-layout/widgets/field/relation-path/resolveFieldWidgetRelationPath';
import { type EnrichedObjectMetadataItem } from '@/object-metadata/types/EnrichedObjectMetadataItem';
import { type FieldMetadataItem } from '@/object-metadata/types/FieldMetadataItem';
import { isFieldWidgetEligibleNestedField } from '@/page-layout/widgets/field/utils/isFieldWidgetEligibleNestedField';
import { isDefined } from 'twenty-shared/utils';

type ResolveFieldWidgetNestedRelationArgs = {
  objectMetadataItems: EnrichedObjectMetadataItem[];
  sourceFieldMetadataItem?: FieldMetadataItem;
  relationTargetObjectMetadataId: string | undefined;
  nestedRelationFieldMetadataId: string | null | undefined;
};

type ResolvedFieldWidgetNestedRelation = {
  nestedRelationFieldMetadataItem: FieldMetadataItem & {
    relation: NonNullable<FieldMetadataItem['relation']>;
  };
  nestedRelationTargetObjectMetadataItem: EnrichedObjectMetadataItem;
};

// Returns undefined when the chain is broken (deleted or deactivated field).
export const resolveFieldWidgetNestedRelation = ({
  objectMetadataItems,
  sourceFieldMetadataItem,
  relationTargetObjectMetadataId,
  nestedRelationFieldMetadataId,
}: ResolveFieldWidgetNestedRelationArgs):
  | ResolvedFieldWidgetNestedRelation
  | undefined => {
  if (
    !isDefined(relationTargetObjectMetadataId) ||
    !isDefined(nestedRelationFieldMetadataId)
  ) {
    return undefined;
  }

  const sourcePath = sourceFieldMetadataItem
    ? resolveFieldWidgetRelationPath({
        sourceFieldMetadataItem,
        objectMetadataItems,
      })
    : undefined;
  const firstTargetObjectMetadataId = sourceFieldMetadataItem
    ? sourcePath?.targetObjectMetadataId
    : relationTargetObjectMetadataId;
  const relationTargetObjectMetadataItem = objectMetadataItems.find(
    (objectMetadataItem) =>
      objectMetadataItem.id === firstTargetObjectMetadataId,
  );

  if (!isDefined(relationTargetObjectMetadataItem)) {
    return undefined;
  }

  const nestedRelationFieldMetadataItem =
    relationTargetObjectMetadataItem.readableFields.find(
      (fieldMetadataItem) =>
        fieldMetadataItem.id === nestedRelationFieldMetadataId,
    );

  if (
    !isDefined(nestedRelationFieldMetadataItem) ||
    !isFieldWidgetEligibleNestedField(nestedRelationFieldMetadataItem)
  ) {
    return undefined;
  }

  const nestedPath = resolveFieldWidgetRelationPath({
    sourceFieldMetadataItem: nestedRelationFieldMetadataItem,
    objectMetadataItems,
  });
  const nestedRelationTargetObjectMetadataItem = objectMetadataItems.find(
    (objectMetadataItem) =>
      objectMetadataItem.id === nestedPath?.targetObjectMetadataId,
  );

  if (!isDefined(nestedRelationTargetObjectMetadataItem)) {
    return undefined;
  }

  return {
    nestedRelationFieldMetadataItem,
    nestedRelationTargetObjectMetadataItem,
  };
};

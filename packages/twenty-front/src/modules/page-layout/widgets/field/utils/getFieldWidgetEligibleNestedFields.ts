import { resolveFieldWidgetRelationPath } from '@/page-layout/widgets/field/relation-path/resolveFieldWidgetRelationPath';
import { type EnrichedObjectMetadataItem } from '@/object-metadata/types/EnrichedObjectMetadataItem';
import { type FieldMetadataItem } from '@/object-metadata/types/FieldMetadataItem';
import { isFieldWidgetEligibleNestedField } from '@/page-layout/widgets/field/utils/isFieldWidgetEligibleNestedField';

export const getFieldWidgetEligibleNestedFields = (
  relationTargetObjectMetadataItem: EnrichedObjectMetadataItem,
  objectMetadataItems?: EnrichedObjectMetadataItem[],
): FieldMetadataItem[] =>
  relationTargetObjectMetadataItem.readableFields
    .filter(isFieldWidgetEligibleNestedField)
    .filter(
      (field) =>
        !objectMetadataItems ||
        resolveFieldWidgetRelationPath({
          sourceFieldMetadataItem: field,
          objectMetadataItems,
        }),
    )
    .toSorted((fieldA, fieldB) => fieldA.label.localeCompare(fieldB.label));

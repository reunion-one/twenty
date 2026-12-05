import { type EnrichedObjectMetadataItem } from '@/object-metadata/types/EnrichedObjectMetadataItem';
import { type FieldMetadataItem } from '@/object-metadata/types/FieldMetadataItem';
import { resolveFieldWidgetJunctionConfig } from '@/page-layout/widgets/field/utils/resolveFieldWidgetJunctionConfig';
import { FieldMetadataType } from 'twenty-shared/types';
import { isDefined } from 'twenty-shared/utils';

export const getFieldWidgetCardTargetObjects = ({
  fieldMetadataItem,
  objectMetadataItems,
}: {
  fieldMetadataItem: FieldMetadataItem | undefined;
  objectMetadataItems: EnrichedObjectMetadataItem[];
}): EnrichedObjectMetadataItem[] => {
  if (!isDefined(fieldMetadataItem)) {
    return [];
  }

  const junctionConfig = resolveFieldWidgetJunctionConfig({
    fieldMetadataItem,
    objectMetadataItems,
  });

  if (isDefined(junctionConfig) && !junctionConfig.isValid) {
    return [];
  }

  const targetFields = junctionConfig?.isValid
    ? junctionConfig.targetFields
    : [fieldMetadataItem];
  const targetObjectIds = new Set(
    targetFields.flatMap((field) =>
      field.type === FieldMetadataType.MORPH_RELATION
        ? (field.morphRelations?.map(
            (relation) => relation.targetObjectMetadata.id,
          ) ?? [])
        : field.type === FieldMetadataType.RELATION && isDefined(field.relation)
          ? [field.relation.targetObjectMetadata.id]
          : [],
    ),
  );

  return objectMetadataItems.filter((object) => targetObjectIds.has(object.id));
};

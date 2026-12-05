import { type EnrichedObjectMetadataItem } from '@/object-metadata/types/EnrichedObjectMetadataItem';
import { isPlainManyToOneRelationField } from '@/object-record/utils/isPlainManyToOneRelationField';
import { FieldMetadataType } from 'twenty-shared/types';
import { isDefined } from 'twenty-shared/utils';

export const getFieldsGroupFromRelationSources = (
  sourceObject: EnrichedObjectMetadataItem,
  objectMetadataItems: EnrichedObjectMetadataItem[],
) =>
  sourceObject.readableFields
    .filter(
      (field) => field.isActive && field.type === FieldMetadataType.RELATION,
    )
    .filter(isPlainManyToOneRelationField)
    .flatMap((field) => {
      const objectMetadataItem = objectMetadataItems.find(
        (object) => object.id === field.relation.targetObjectMetadata.id,
      );
      return isDefined(objectMetadataItem)
        ? [
            {
              fieldMetadataId: field.id,
              label: field.label,
              icon: field.icon,
              fieldName: field.name,
              fieldMetadataItem: field,
              objectMetadataItem,
            },
          ]
        : [];
    });

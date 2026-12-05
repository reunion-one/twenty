import { type FieldMetadataItem } from '@/object-metadata/types/FieldMetadataItem';
import { FieldMetadataType } from 'twenty-shared/types';
import { isDefined } from 'twenty-shared/utils';
import { RelationType } from '~/generated-metadata/graphql';

export const isFieldWidgetEligibleNestedField = (
  fieldMetadataItem: FieldMetadataItem,
): fieldMetadataItem is FieldMetadataItem & {
  relation: NonNullable<FieldMetadataItem['relation']>;
} =>
  (fieldMetadataItem.isActive ?? false) &&
  fieldMetadataItem.type === FieldMetadataType.RELATION &&
  isDefined(fieldMetadataItem.relation) &&
  (fieldMetadataItem.relation.type === RelationType.ONE_TO_MANY ||
    fieldMetadataItem.relation.type === RelationType.MANY_TO_ONE);

import { type EnrichedObjectMetadataItem } from '@/object-metadata/types/EnrichedObjectMetadataItem';
import { RECORD_UI_EDIT_LOCK_FIELD_NAME } from 'twenty-shared/constants';
import { FieldMetadataType } from '~/generated-metadata/graphql';

export const hasRecordUiEditLockField = (
  objectMetadataItem: EnrichedObjectMetadataItem,
): boolean =>
  objectMetadataItem.readableFields.some(
    (field) =>
      field.name === RECORD_UI_EDIT_LOCK_FIELD_NAME &&
      field.isActive &&
      field.type === FieldMetadataType.BOOLEAN,
  );

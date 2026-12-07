import { type EnrichedObjectMetadataItem } from '@/object-metadata/types/EnrichedObjectMetadataItem';
import { RECORD_UI_EDIT_LOCK_FIELD_NAME } from '@/object-record/record-ui-edit-lock/constants/RecordUiEditLockFieldName';
import { hasRecordUiEditLockField } from '@/object-record/record-ui-edit-lock/utils/hasRecordUiEditLockField';
import { type RecordGqlFields } from 'twenty-shared/types';

export const getRecordUiEditLockGqlFields = (
  objectMetadataItem: EnrichedObjectMetadataItem,
): RecordGqlFields =>
  hasRecordUiEditLockField(objectMetadataItem)
    ? { [RECORD_UI_EDIT_LOCK_FIELD_NAME]: true }
    : {};

import { type RecordFieldLookupTarget } from '@/object-record/record-column-lookup/types/RecordFieldLookupTarget';
import { RECORD_UI_EDIT_LOCK_FIELD_NAME } from '@/object-record/record-ui-edit-lock/constants/RecordUiEditLockFieldName';
import { hasRecordUiEditLockField } from '@/object-record/record-ui-edit-lock/utils/hasRecordUiEditLockField';

export const getRecordUiEditLockLookupTargets = (
  lookupTargets: Pick<
    RecordFieldLookupTarget,
    'relationFieldName' | 'relationObjectMetadataItem'
  >[],
) =>
  lookupTargets
    .filter(({ relationObjectMetadataItem }) =>
      hasRecordUiEditLockField(relationObjectMetadataItem),
    )
    .map(({ relationFieldName }) => ({
      relationFieldName,
      lookupTargetFieldMetadataItem: { name: RECORD_UI_EDIT_LOCK_FIELD_NAME },
    }));

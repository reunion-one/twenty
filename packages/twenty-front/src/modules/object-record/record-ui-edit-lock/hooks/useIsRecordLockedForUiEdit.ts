import { recordStoreFamilySelector } from '@/object-record/record-store/states/selectors/recordStoreFamilySelector';
import { useAtomFamilySelectorValue } from '@/ui/utilities/state/jotai/hooks/useAtomFamilySelectorValue';
import { RECORD_UI_EDIT_LOCK_FIELD_NAME } from 'twenty-shared/constants';

type UseIsRecordLockedForUiEditParams = {
  recordId: string;
};

export const useIsRecordLockedForUiEdit = ({
  recordId,
}: UseIsRecordLockedForUiEditParams): boolean => {
  const recordUiEditLock = useAtomFamilySelectorValue(
    recordStoreFamilySelector,
    {
      recordId,
      fieldName: RECORD_UI_EDIT_LOCK_FIELD_NAME,
    },
  );

  return recordUiEditLock === true;
};

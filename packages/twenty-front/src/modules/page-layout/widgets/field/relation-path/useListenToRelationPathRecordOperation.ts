import { useListenToObjectRecordOperationBrowserEvent } from '@/browser-event/hooks/useListenToObjectRecordOperationBrowserEvent';
import { RecordTableWidgetContext } from '@/object-record/record-table-widget/contexts/RecordTableWidgetContext';
import { useContext } from 'react';
import { useDebouncedCallback } from 'use-debounce';
import { SSE_TABLE_DEBOUNCE_TIME_IN_MS_TO_AVOID_SSE_OWN_EVENTS_RACE_CONDITION } from '@/object-record/record-table/virtualization/constants/SseTableDebounceTimeInMsToAvoidSseOwnEventsRaceCondition';

export const useListenToRelationPathRecordOperation = (
  onRecordOperation: () => void,
) => {
  const objectMetadataIds = useContext(
    RecordTableWidgetContext,
  )?.relationPathObjectMetadataIds;
  const debouncedRefresh = useDebouncedCallback(
    onRecordOperation,
    SSE_TABLE_DEBOUNCE_TIME_IN_MS_TO_AVOID_SSE_OWN_EVENTS_RACE_CONDITION,
  );
  useListenToObjectRecordOperationBrowserEvent({
    enabled: Boolean(objectMetadataIds?.length),
    onObjectRecordOperationBrowserEvent: ({ objectMetadataItem }) => {
      if (objectMetadataIds?.includes(objectMetadataItem.id)) {
        debouncedRefresh();
      }
    },
  });
};

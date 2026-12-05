import { useFindOneRecord } from '@/object-record/hooks/useFindOneRecord';
import { useUpsertRecordsInStore } from '@/object-record/record-store/hooks/useUpsertRecordsInStore';
import { recordLoadingFamilyState } from '@/object-record/record-store/states/recordLoadingFamilyState';
import { useAtomFamilyState } from '@/ui/utilities/state/jotai/hooks/useAtomFamilyState';
import { PageLayoutWidgetErrorDisplay } from '@/page-layout/widgets/components/PageLayoutWidgetErrorDisplay';
import {
  LayoutRenderingProvider,
  useLayoutRenderingContext,
} from '@/ui/layout/contexts/LayoutRenderingContext';
import { useEffect, useState, type ReactNode } from 'react';
import { isDefined } from 'twenty-shared/utils';

type FieldsGroupFromRelationWidgetRecordProps = {
  widgetId: string;
  objectNameSingular: string;
  recordId: string;
  children: ReactNode;
};

export const FieldsGroupFromRelationWidgetRecord = ({
  widgetId,
  objectNameSingular,
  recordId,
  children,
}: FieldsGroupFromRelationWidgetRecordProps) => {
  const context = useLayoutRenderingContext();
  const { record, loading, error } = useFindOneRecord({
    objectNameSingular,
    objectRecordId: recordId,
  });
  const { upsertRecordsInStore } = useUpsertRecordsInStore();
  const [ready, setReady] = useState(false);
  const [, setRecordLoading] = useAtomFamilyState(
    recordLoadingFamilyState,
    recordId,
  );
  const isLoading = loading || (isDefined(record) && !ready);
  useEffect(() => {
    if (isDefined(record)) {
      upsertRecordsInStore({ partialRecords: [record] });
      setReady(true);
    }
  }, [record, upsertRecordsInStore]);
  // Field rows render their own value skeletons, like the Fields group.
  useEffect(() => {
    setRecordLoading(isLoading);
    return () => setRecordLoading(false);
  }, [isLoading, setRecordLoading]);

  if (error) {
    return <PageLayoutWidgetErrorDisplay widgetId={widgetId} error={error} />;
  }
  if (!isLoading && !isDefined(record)) {
    return null;
  }

  return (
    <LayoutRenderingProvider
      value={{
        ...context,
        targetRecordIdentifier: {
          id: recordId,
          targetObjectNameSingular: objectNameSingular,
        },
      }}
    >
      {children}
    </LayoutRenderingProvider>
  );
};

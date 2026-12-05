import { RecordTableWidgetContext } from '@/object-record/record-table-widget/contexts/RecordTableWidgetContext';
import { recordTableScopeFilterComponentState } from '@/page-layout/widgets/field/relation-path/recordTableScopeFilterComponentState';
import { contextStoreCurrentObjectMetadataItemIdComponentState } from '@/context-store/states/contextStoreCurrentObjectMetadataItemIdComponentState';
import { contextStoreCurrentViewIdComponentState } from '@/context-store/states/contextStoreCurrentViewIdComponentState';
import { contextStoreCurrentViewTypeComponentState } from '@/context-store/states/contextStoreCurrentViewTypeComponentState';
import { ContextStoreViewType } from '@/context-store/types/ContextStoreViewType';
import { useSetAtomComponentState } from '@/ui/utilities/state/jotai/hooks/useSetAtomComponentState';
import { useContext, useEffect } from 'react';

type RecordTableWidgetContextStoreInitEffectProps = {
  objectMetadataItemId: string;
  viewId: string;
  contextStoreViewType?: ContextStoreViewType;
};

export const RecordTableWidgetContextStoreInitEffect = ({
  objectMetadataItemId,
  viewId,
  contextStoreViewType = ContextStoreViewType.Table,
}: RecordTableWidgetContextStoreInitEffectProps) => {
  const setContextStoreCurrentObjectMetadataItemId = useSetAtomComponentState(
    contextStoreCurrentObjectMetadataItemIdComponentState,
  );

  const setContextStoreCurrentViewId = useSetAtomComponentState(
    contextStoreCurrentViewIdComponentState,
  );

  const setContextStoreCurrentViewType = useSetAtomComponentState(
    contextStoreCurrentViewTypeComponentState,
  );

  const scopeFilter = useContext(RecordTableWidgetContext)?.scopeFilter;
  const setRecordTableScopeFilter = useSetAtomComponentState(
    recordTableScopeFilterComponentState,
  );

  useEffect(() => {
    setRecordTableScopeFilter(scopeFilter);
    setContextStoreCurrentObjectMetadataItemId(objectMetadataItemId);
    setContextStoreCurrentViewId(viewId);
    setContextStoreCurrentViewType(contextStoreViewType);
  }, [
    scopeFilter,
    setRecordTableScopeFilter,
    objectMetadataItemId,
    viewId,
    contextStoreViewType,
    setContextStoreCurrentObjectMetadataItemId,
    setContextStoreCurrentViewId,
    setContextStoreCurrentViewType,
  ]);

  return null;
};

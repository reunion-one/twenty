import { ContextStoreComponentInstanceContext } from '@/context-store/states/contexts/ContextStoreComponentInstanceContext';
import { useComponentInstanceStateContext } from '@/ui/utilities/state/component-state/hooks/useComponentInstanceStateContext';
import { RecordTableWidgetContext } from '@/object-record/record-table-widget/contexts/RecordTableWidgetContext';
import { recordTableScopeFilterComponentState } from '@/page-layout/widgets/field/relation-path/recordTableScopeFilterComponentState';
import { useAtomComponentStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue';
import { useCallback, useContext } from 'react';
import { type RecordGqlOperationFilter } from 'twenty-shared/types';
import { combineFilters } from 'twenty-shared/utils';

export const useRecordTableScopeFilter = (contextStoreInstanceId?: string) => {
  const widgetScopeFilter = useContext(RecordTableWidgetContext)?.scopeFilter;
  const contextStoreContext = useComponentInstanceStateContext(
    ContextStoreComponentInstanceContext,
  );
  const recordTableScopeFilter = useAtomComponentStateValue(
    recordTableScopeFilterComponentState,
    contextStoreInstanceId ??
      contextStoreContext?.instanceId ??
      'record-table-without-scope',
  );
  const scopeFilter = contextStoreInstanceId
    ? recordTableScopeFilter
    : (widgetScopeFilter ?? recordTableScopeFilter);

  return useCallback(
    (filter: RecordGqlOperationFilter | undefined) =>
      scopeFilter
        ? combineFilters([scopeFilter, filter ?? {}])
        : (filter ?? {}),
    [scopeFilter],
  );
};

import { RecordTableWidgetContext } from '@/object-record/record-table-widget/contexts/RecordTableWidgetContext';
import { currentWorkspaceMemberState } from '@/auth/states/currentWorkspaceMemberState';
import { type EnrichedObjectMetadataItem } from '@/object-metadata/types/EnrichedObjectMetadataItem';
import { useObjectPermissionsForObject } from '@/object-record/hooks/useObjectPermissionsForObject';
import { RecordFilterValueDependenciesContext } from '@/object-record/record-filter/contexts/RecordFilterValueDependenciesContext';
import { currentRecordFiltersComponentState } from '@/object-record/record-filter/states/currentRecordFiltersComponentState';
import { buildRecordInputFromFilter } from '@/object-record/record-table/utils/buildRecordInputFromFilter';

import { type ObjectRecord } from '@/object-record/types/ObjectRecord';
import { useUserTimezone } from '@/ui/input/components/internal/date/hooks/useUserTimezone';
import { useAtomComponentStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';
import { useContext } from 'react';

export const useBuildRecordInputFromFilters = ({
  objectMetadataItem,
  instanceId,
}: {
  objectMetadataItem: EnrichedObjectMetadataItem;
  instanceId?: string;
}) => {
  const currentRecordFilters = useAtomComponentStateValue(
    currentRecordFiltersComponentState,
    instanceId,
  );

  const objectPermissions = useObjectPermissionsForObject(
    objectMetadataItem.id,
  );

  const currentWorkspaceMember = useAtomStateValue(currentWorkspaceMemberState);

  const { currentRecord } = useContext(RecordFilterValueDependenciesContext);

  const { userTimezone } = useUserTimezone();

  const relationRecordInput = useContext(
    RecordTableWidgetContext,
  )?.relationRecordInput;

  const buildRecordInputFromFilters = (): Partial<ObjectRecord> => {
    const recordInput = buildRecordInputFromFilter({
      currentRecordFilters,
      objectMetadataItem,
      uneditableFields: objectPermissions.uneditableFields,
      currentWorkspaceMember: currentWorkspaceMember ?? undefined,
      currentRecordId: currentRecord?.id,
      timeZone: userTimezone,
    });
    return { ...recordInput, ...relationRecordInput };
  };

  return { buildRecordInputFromFilters };
};

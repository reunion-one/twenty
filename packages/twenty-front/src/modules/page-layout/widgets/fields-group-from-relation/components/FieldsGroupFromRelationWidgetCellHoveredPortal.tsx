import { type FieldMetadataItem } from '@/object-metadata/types/FieldMetadataItem';
import { type EnrichedObjectMetadataItem } from '@/object-metadata/types/EnrichedObjectMetadataItem';
import { RecordFieldListCellHoveredPortalContent } from '@/object-record/record-field-list/anchored-portal/components/RecordFieldListCellHoveredPortalContent';
import { RecordFieldListInputContextProvider } from '@/object-record/record-field-list/anchored-portal/components/RecordFieldListInputContextProvider';
import { RecordFieldListComponentInstanceContext } from '@/object-record/record-field-list/states/contexts/RecordFieldListComponentInstanceContext';
import { recordFieldListHoverPositionComponentState } from '@/object-record/record-field-list/states/recordFieldListHoverPositionComponentState';
import { FieldsGroupFromRelationInlineCellAnchoredPortal } from '@/page-layout/widgets/fields-group-from-relation/components/FieldsGroupFromRelationInlineCellAnchoredPortal';
import { useAvailableComponentInstanceIdOrThrow } from '@/ui/utilities/state/component-state/hooks/useAvailableComponentInstanceIdOrThrow';
import { useAtomComponentStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue';
import { isDefined } from 'twenty-shared/utils';

type FieldsGroupFromRelationWidgetCellHoveredPortalProps = {
  objectMetadataItem: EnrichedObjectMetadataItem;
  recordId: string;
  isReadOnly: boolean;
  flattenedFieldMetadataItems: FieldMetadataItem[];
};

export const FieldsGroupFromRelationWidgetCellHoveredPortal = ({
  objectMetadataItem,
  recordId,
  isReadOnly,
  flattenedFieldMetadataItems,
}: FieldsGroupFromRelationWidgetCellHoveredPortalProps) => {
  const instanceId = useAvailableComponentInstanceIdOrThrow(
    RecordFieldListComponentInstanceContext,
  );

  const recordFieldListHoverPosition = useAtomComponentStateValue(
    recordFieldListHoverPositionComponentState,
  );

  const hoveredFieldMetadataItem = isDefined(recordFieldListHoverPosition)
    ? flattenedFieldMetadataItems.at(recordFieldListHoverPosition)
    : undefined;

  if (
    !isDefined(recordFieldListHoverPosition) ||
    !isDefined(hoveredFieldMetadataItem)
  ) {
    return null;
  }

  return (
    <FieldsGroupFromRelationInlineCellAnchoredPortal
      isReadOnly={isReadOnly}
      fieldMetadataItem={hoveredFieldMetadataItem}
      objectMetadataItem={objectMetadataItem}
      recordId={recordId}
      instanceIdPrefix={instanceId}
    >
      <RecordFieldListInputContextProvider
        fieldMetadataItem={hoveredFieldMetadataItem}
        objectMetadataItem={objectMetadataItem}
        recordId={recordId}
        instanceIdPrefix={instanceId}
      >
        <RecordFieldListCellHoveredPortalContent />
      </RecordFieldListInputContextProvider>
    </FieldsGroupFromRelationInlineCellAnchoredPortal>
  );
};

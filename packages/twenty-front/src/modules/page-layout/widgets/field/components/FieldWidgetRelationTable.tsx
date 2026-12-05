import { useFieldWidgetRelationPath } from '@/page-layout/widgets/field/relation-path/useFieldWidgetRelationPath';
import { RecordFilterValueDependenciesContext } from '@/object-record/record-filter/contexts/RecordFilterValueDependenciesContext';
import { type FieldDefinition } from '@/object-record/record-field/ui/types/FieldDefinition';
import { type FieldRelationMetadata } from '@/object-record/record-field/ui/types/FieldMetadata';
import { type ValidResolvedJunctionConfig } from '@/object-record/record-field/ui/utils/junction/types/ValidResolvedJunctionConfig';
import { RECORD_TABLE_ROW_HEIGHT } from '@/object-record/record-table/constants/RecordTableRowHeight';
import { useIsPageLayoutInEditMode } from '@/page-layout/hooks/useIsPageLayoutInEditMode';
import { StyledWidgetTableOutline } from '@/page-layout/widgets/components/WidgetContentFrame';
import { RecordTableWidgetRendererContent } from '@/page-layout/widgets/record-table/components/RecordTableWidgetRendererContent';
import { isFieldWidget } from '@/page-layout/widgets/field/utils/isFieldWidget';
import { useCurrentWidget } from '@/page-layout/widgets/hooks/useCurrentWidget';
import { useWorkspaceSurface } from '@/ui/layout/hooks/useWorkspaceSurface';
import { useViewById } from '@/views/hooks/useViewById';
import { styled } from '@linaria/react';
import { isDefined } from 'twenty-shared/utils';

const FIELD_WIDGET_RELATION_TABLE_MAX_VISIBLE_RECORDS = 20;

const FIELD_WIDGET_RELATION_TABLE_MAX_HEIGHT_IN_PX =
  (FIELD_WIDGET_RELATION_TABLE_MAX_VISIBLE_RECORDS + 2) *
  RECORD_TABLE_ROW_HEIGHT;

const StyledContainer = styled(StyledWidgetTableOutline)`
  max-height: ${FIELD_WIDGET_RELATION_TABLE_MAX_HEIGHT_IN_PX}px;
`;

type FieldWidgetRelationTableProps = {
  fieldDefinition: FieldDefinition<FieldRelationMetadata>;
  recordId: string;
  junctionConfig?: ValidResolvedJunctionConfig;
};

export const FieldWidgetRelationTable = ({
  fieldDefinition,
  recordId,
}: FieldWidgetRelationTableProps) => {
  const widget = useCurrentWidget();

  const isPageLayoutInEditMode = useIsPageLayoutInEditMode();

  const isInSidePanel = useWorkspaceSurface().type === 'side-panel';

  const viewId = isFieldWidget(widget)
    ? widget.configuration.viewId
    : undefined;
  // Record page relation widget content defaults to editable, unlike dashboards.
  const isUIEditable = isFieldWidget(widget)
    ? (widget.configuration.isUIEditable ?? true)
    : true;
  const nestedRelationFieldMetadataId = isFieldWidget(widget)
    ? widget.configuration.nestedRelationFieldMetadataId
    : undefined;

  const { view: persistedView } = useViewById(viewId ?? null);
  const relationPath = useFieldWidgetRelationPath({
    fieldMetadataId: fieldDefinition.fieldMetadataId,
    nestedRelationFieldMetadataId,
    recordId,
    viewObjectMetadataId: persistedView?.objectMetadataId,
  });
  const recordPageObjectMetadataNameSingular =
    fieldDefinition.metadata.objectMetadataNameSingular;

  if (
    !isDefined(viewId) ||
    !isDefined(relationPath) ||
    !isDefined(recordPageObjectMetadataNameSingular)
  ) {
    return null;
  }

  return (
    <RecordFilterValueDependenciesContext.Provider
      value={{
        currentRecord: {
          id: recordId,
          objectMetadataNameSingular: recordPageObjectMetadataNameSingular,
        },
      }}
    >
      <StyledContainer>
        <RecordTableWidgetRendererContent
          objectMetadataId={relationPath.objectMetadataId}
          scopeFilter={relationPath.scopeFilter}
          relationPathObjectMetadataIds={
            relationPath.relationPathObjectMetadataIds
          }
          relationRecordInput={relationPath.relationRecordInput}
          isAddNewHidden={relationPath.isAddNewHidden}
          junctionCreateThrough={relationPath.junctionCreateThrough}
          viewId={viewId}
          widgetId={widget.id}
          isUIEditable={!isPageLayoutInEditMode && isUIEditable}
          isEmptyStateHidden
          instanceIdSuffix={`${recordId}${isInSidePanel ? '-side-panel' : ''}`}
        />
      </StyledContainer>
    </RecordFilterValueDependenciesContext.Provider>
  );
};

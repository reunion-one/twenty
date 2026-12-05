import { FieldsWidgetLabelWidthProvider } from '@/page-layout/widgets/fields/components/FieldsWidgetLabelWidthProvider';
import { useObjectMetadataItem } from '@/object-metadata/hooks/useObjectMetadataItem';
import { RecordFieldListComponentInstanceContext } from '@/object-record/record-field-list/states/contexts/RecordFieldListComponentInstanceContext';
import { FieldDescriptionTooltipProvider } from '@/object-record/record-field/ui/components/FieldDescriptionTooltipProvider';
import { FieldsGroupFromRelationWidgetCellEditModePortal } from '@/page-layout/widgets/fields-group-from-relation/components/FieldsGroupFromRelationWidgetCellEditModePortal';
import { FieldsGroupFromRelationWidgetCellHoveredPortal } from '@/page-layout/widgets/fields-group-from-relation/components/FieldsGroupFromRelationWidgetCellHoveredPortal';
import { FieldsGroupFromRelationWidgetFieldList } from '@/page-layout/widgets/fields-group-from-relation/components/FieldsGroupFromRelationWidgetFieldList';
import { FieldsWidgetGroupContainer } from '@/page-layout/widgets/fields/components/FieldsWidgetGroupContainer';
import { useFieldsWidgetGroupsForDisplay } from '@/page-layout/widgets/fields/hooks/useFieldsWidgetGroupsForDisplay';
import { useFieldsWidgetHiddenFieldsForDisplay } from '@/page-layout/widgets/fields/hooks/useFieldsWidgetHiddenFieldsForDisplay';
import { useTargetRecord } from '@/ui/layout/contexts/useTargetRecord';
import { styled } from '@linaria/react';
import { t } from '@lingui/core/macro';

import { themeCssVariables } from 'twenty-ui/theme';

const StyledPropertyBox = styled.div`
  align-self: stretch;
  border-radius: ${themeCssVariables.border.radius.sm};
  display: flex;
  flex-direction: column;
  gap: ${themeCssVariables.spacing[2]};
  padding-bottom: ${themeCssVariables.spacing[3]};
  padding-top: ${themeCssVariables.spacing[3]};
`;

const StyledInlineFieldsPropertyBox = styled.div<{
  hasMoreGroup: boolean;
}>`
  align-self: stretch;
  border-radius: ${themeCssVariables.border.radius.sm};
  display: flex;
  flex-direction: column;
  gap: ${themeCssVariables.spacing[2]};
  padding-bottom: ${({ hasMoreGroup }) =>
    hasMoreGroup ? themeCssVariables.spacing[3] : '0'};
  padding-top: 0;
`;

type FieldsGroupFromRelationWidgetContentProps = {
  draftKey: string;
  viewId: string | null;
  instanceId: string;
  objectNameSingular: string;
  isReadOnly: boolean;
  isLabelWidthAutoFit: boolean;
  shouldAllowUserToSeeHiddenFields: boolean;
  shouldIncludeLabelIdentifierField: boolean;
};

export const FieldsGroupFromRelationWidgetContent = ({
  draftKey,
  viewId,
  instanceId,
  objectNameSingular,
  isReadOnly,
  isLabelWidthAutoFit,
  shouldAllowUserToSeeHiddenFields,
  shouldIncludeLabelIdentifierField,
}: FieldsGroupFromRelationWidgetContentProps) => {
  const targetRecord = useTargetRecord();
  const { objectMetadataItem } = useObjectMetadataItem({ objectNameSingular });

  const { groups: unfilteredGroups, displayMode } =
    useFieldsWidgetGroupsForDisplay({
      shouldIncludeLabelIdentifierField,
      widgetId: draftKey,
      viewId,
      objectNameSingular,
    });

  const { hiddenFields: unfilteredHiddenFields } =
    useFieldsWidgetHiddenFieldsForDisplay({
      shouldIncludeLabelIdentifierField,
      widgetId: draftKey,
      viewId,
      objectNameSingular,
    });

  const readableFieldIds = new Set(
    objectMetadataItem.readableFields.map((field) => field.id),
  );
  let globalIndex = 0;
  const groups = unfilteredGroups
    .map((group) => ({
      ...group,
      fields: group.fields
        .filter((field) => readableFieldIds.has(field.fieldMetadataItem.id))
        .map((field) => ({ ...field, globalIndex: globalIndex++ })),
    }))
    .filter((group) => group.fields.length > 0);
  const hiddenFields = unfilteredHiddenFields.filter((field) =>
    readableFieldIds.has(field.fieldMetadataItem.id),
  );

  const shouldShowHiddenFields =
    shouldAllowUserToSeeHiddenFields && hiddenFields.length > 0;

  const visibleFields = groups.flatMap((group) => group.fields);

  const hiddenFieldsWithOffsetGlobalIndex = shouldShowHiddenFields
    ? hiddenFields.map((field, index) => ({
        ...field,
        globalIndex: index + visibleFields.length,
      }))
    : [];

  const flattenedFieldMetadataItems = [
    ...visibleFields.map((field) => field.fieldMetadataItem),
    ...hiddenFieldsWithOffsetGlobalIndex.map(
      (field) => field.fieldMetadataItem,
    ),
  ];

  const hasFieldsToDisplay = groups.length > 0;

  const shouldDisplayGroupHeaders =
    displayMode === 'grouped' && groups.length > 1;

  if (!hasFieldsToDisplay) {
    return null;
  }

  return (
    <FieldDescriptionTooltipProvider>
      <FieldsWidgetLabelWidthProvider isLabelWidthAutoFit={isLabelWidthAutoFit}>
        <RecordFieldListComponentInstanceContext.Provider
          value={{
            instanceId,
          }}
        >
          {shouldDisplayGroupHeaders ? (
            groups.map((group) => (
              <FieldsWidgetGroupContainer key={group.id} title={group.name}>
                <StyledPropertyBox>
                  <FieldsGroupFromRelationWidgetFieldList
                    fields={group.fields}
                    instanceId={instanceId}
                    isReadOnly={isReadOnly}
                  />
                </StyledPropertyBox>
              </FieldsWidgetGroupContainer>
            ))
          ) : (
            <StyledInlineFieldsPropertyBox
              hasMoreGroup={shouldShowHiddenFields}
            >
              <FieldsGroupFromRelationWidgetFieldList
                fields={visibleFields}
                instanceId={instanceId}
                isReadOnly={isReadOnly}
              />
            </StyledInlineFieldsPropertyBox>
          )}

          {shouldShowHiddenFields && (
            <FieldsWidgetGroupContainer
              title={t`More (${hiddenFieldsWithOffsetGlobalIndex.length})`}
              defaultExpanded={false}
            >
              <StyledPropertyBox>
                <FieldsGroupFromRelationWidgetFieldList
                  fields={hiddenFieldsWithOffsetGlobalIndex}
                  instanceId={instanceId}
                  isReadOnly={isReadOnly}
                />
              </StyledPropertyBox>
            </FieldsWidgetGroupContainer>
          )}

          <FieldsGroupFromRelationWidgetCellHoveredPortal
            objectMetadataItem={objectMetadataItem}
            recordId={targetRecord.id}
            flattenedFieldMetadataItems={flattenedFieldMetadataItems}
            isReadOnly={isReadOnly}
          />
          <FieldsGroupFromRelationWidgetCellEditModePortal
            objectMetadataItem={objectMetadataItem}
            recordId={targetRecord.id}
            flattenedFieldMetadataItems={flattenedFieldMetadataItems}
            isReadOnly={isReadOnly}
          />
        </RecordFieldListComponentInstanceContext.Provider>
      </FieldsWidgetLabelWidthProvider>
    </FieldDescriptionTooltipProvider>
  );
};

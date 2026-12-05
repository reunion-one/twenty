import { useRecordRestrictedFieldNames } from '@/object-record/record-store/hooks/useRecordRestrictedFieldNames';
import { useObjectMetadataItems } from '@/object-metadata/hooks/useObjectMetadataItems';
import { useAtomFamilySelectorValue } from '@/ui/utilities/state/jotai/hooks/useAtomFamilySelectorValue';
import { recordStoreFamilySelector } from '@/object-record/record-store/states/selectors/recordStoreFamilySelector';
import { FieldsGroupFromRelationWidgetRecord } from '@/page-layout/widgets/fields-group-from-relation/components/FieldsGroupFromRelationWidgetRecord';
import { getFieldsGroupFromRelationSources } from '@/page-layout/widgets/fields-group-from-relation/utils/getFieldsGroupFromRelationSources';
import { isDefined } from 'twenty-shared/utils';
import { useObjectMetadataItem } from '@/object-metadata/hooks/useObjectMetadataItem';
import { type PageLayoutWidget } from '@/page-layout/types/PageLayoutWidget';
import { useTargetRecord } from '@/ui/layout/contexts/useTargetRecord';
import { useWorkspaceSurface } from '@/ui/layout/hooks/useWorkspaceSurface';
import { type FieldsGroupFromRelationConfiguration } from '~/generated-metadata/graphql';
import { FieldsGroupFromRelationWidgetContent } from '@/page-layout/widgets/field/card-fields/FieldsGroupFromRelationWidgetContent';

type FieldsGroupFromRelationWidgetProps = {
  widget: PageLayoutWidget;
};

const FieldsGroupFromRelationWidgetHop = ({
  widget,
  relationFieldMetadataId,
  isNested = false,
}: FieldsGroupFromRelationWidgetProps & {
  relationFieldMetadataId: string;
  isNested?: boolean;
}) => {
  const targetRecord = useTargetRecord();
  const isInSidePanel = useWorkspaceSurface().type === 'side-panel';
  const { objectMetadataItem } = useObjectMetadataItem({
    objectNameSingular: targetRecord.targetObjectNameSingular,
  });
  const { objectMetadataItems } = useObjectMetadataItems();
  const restrictedFieldNames = useRecordRestrictedFieldNames(targetRecord.id);
  const configuration =
    widget.configuration as FieldsGroupFromRelationConfiguration;
  const source = getFieldsGroupFromRelationSources(
    objectMetadataItem,
    objectMetadataItems,
  ).find((item) => item.fieldMetadataId === relationFieldMetadataId);
  const pointedRecordId = useAtomFamilySelectorValue(
    recordStoreFamilySelector,
    {
      recordId: targetRecord.id,
      fieldName: source ? `${source.fieldName}Id` : 'id',
    },
  );

  if (
    !relationFieldMetadataId ||
    !isDefined(source) ||
    restrictedFieldNames.includes(source.fieldName) ||
    typeof pointedRecordId !== 'string'
  ) {
    return null;
  }

  return (
    <FieldsGroupFromRelationWidgetRecord
      key={`${source.fieldMetadataId}-${pointedRecordId}`}
      widgetId={widget.id}
      objectNameSingular={source.objectMetadataItem.nameSingular}
      recordId={pointedRecordId}
    >
      {!isNested && isDefined(configuration.nestedRelationFieldMetadataId) ? (
        <FieldsGroupFromRelationWidgetHop
          widget={widget}
          relationFieldMetadataId={configuration.nestedRelationFieldMetadataId}
          isNested
        />
      ) : (
        <FieldsGroupFromRelationWidgetContent
          draftKey={widget.id}
          viewId={configuration.viewId ?? null}
          instanceId={`fields-${widget.id}-${pointedRecordId}${isInSidePanel ? '-side-panel' : ''}`}
          objectNameSingular={source.objectMetadataItem.nameSingular}
          isReadOnly={configuration.isReadOnly === true}
          isLabelWidthAutoFit={configuration.isLabelWidthAutoFit === true}
          shouldAllowUserToSeeHiddenFields={
            configuration.shouldAllowUserToSeeHiddenFields === true
          }
          shouldIncludeLabelIdentifierField
        />
      )}
    </FieldsGroupFromRelationWidgetRecord>
  );
};

export const FieldsGroupFromRelationWidget = ({
  widget,
}: FieldsGroupFromRelationWidgetProps) => (
  <FieldsGroupFromRelationWidgetHop
    widget={widget}
    relationFieldMetadataId={
      (widget.configuration as FieldsGroupFromRelationConfiguration)
        .relationFieldMetadataId
    }
  />
);

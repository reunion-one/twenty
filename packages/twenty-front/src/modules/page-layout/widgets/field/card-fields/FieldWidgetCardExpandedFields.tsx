import { useFieldMetadataItemById } from '@/object-metadata/hooks/useFieldMetadataItemById';
import { useObjectMetadataItems } from '@/object-metadata/hooks/useObjectMetadataItems';
import { RecordFieldList } from '@/object-record/record-field-list/components/RecordFieldList';
import { FieldsGroupFromRelationWidgetContent } from '@/page-layout/widgets/field/card-fields/FieldsGroupFromRelationWidgetContent';
import { getFieldWidgetCardTargetObjects } from '@/page-layout/widgets/field/card-fields/getFieldWidgetCardTargetObjects';
import { useCardFieldsViews } from '@/page-layout/widgets/field/card-fields/useCardFieldsViews';
import { FieldsGroupFromRelationWidgetRecord } from '@/page-layout/widgets/fields-group-from-relation/components/FieldsGroupFromRelationWidgetRecord';
import { useCurrentWidget } from '@/page-layout/widgets/hooks/useCurrentWidget';
import {
  type FieldConfiguration,
  WidgetConfigurationType,
} from '~/generated-metadata/graphql';
import { isDefined } from 'twenty-shared/utils';

type FieldWidgetCardExpandedFieldsProps = {
  instanceId: string;
  objectNameSingular: string;
  objectRecordId: string;
};

export const FieldWidgetCardExpandedFields = ({
  instanceId,
  objectNameSingular,
  objectRecordId,
}: FieldWidgetCardExpandedFieldsProps) => {
  const widget = useCurrentWidget();
  const configuration =
    widget.configuration.configurationType === WidgetConfigurationType.FIELD
      ? (widget.configuration as FieldConfiguration)
      : undefined;
  const { fieldMetadataItem } = useFieldMetadataItemById(
    configuration?.fieldMetadataId ?? '',
  );
  const { objectMetadataItems } = useObjectMetadataItems();
  const targetObject = getFieldWidgetCardTargetObjects({
    fieldMetadataItem,
    objectMetadataItems,
  }).find((object) => object.nameSingular === objectNameSingular);
  const cardFieldsViews = useCardFieldsViews(configuration?.cardViewIds);
  const viewId = cardFieldsViews.find(
    (view) =>
      isDefined(targetObject) && view.objectMetadataId === targetObject.id,
  )?.id;

  if (!isDefined(viewId)) {
    return (
      <RecordFieldList
        instanceId={instanceId}
        objectNameSingular={objectNameSingular}
        objectRecordId={objectRecordId}
      />
    );
  }

  return (
    <FieldsGroupFromRelationWidgetRecord
      key={`${objectNameSingular}-${objectRecordId}`}
      widgetId={widget.id}
      objectNameSingular={objectNameSingular}
      recordId={objectRecordId}
    >
      <FieldsGroupFromRelationWidgetContent
        draftKey={viewId}
        viewId={viewId}
        instanceId={instanceId}
        objectNameSingular={objectNameSingular}
        isReadOnly={false}
        isLabelWidthAutoFit={configuration?.isLabelWidthAutoFit === true}
        shouldAllowUserToSeeHiddenFields={
          configuration?.shouldAllowUserToSeeHiddenFields === true
        }
        shouldIncludeLabelIdentifierField={false}
      />
    </FieldsGroupFromRelationWidgetRecord>
  );
};

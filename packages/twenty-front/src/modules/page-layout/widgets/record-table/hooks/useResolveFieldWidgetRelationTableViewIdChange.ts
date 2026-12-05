import { isFieldWidgetEligibleNestedField } from '@/page-layout/widgets/field/utils/isFieldWidgetEligibleNestedField';
import { objectMetadataItemsSelector } from '@/object-metadata/states/objectMetadataItemsSelector';
import { type FieldMetadataItem } from '@/object-metadata/types/FieldMetadataItem';
import { isOneToManyRelationField } from '@/object-metadata/utils/isOneToManyRelationField';
import { resolveFieldWidgetRelationPath } from '@/page-layout/widgets/field/relation-path/resolveFieldWidgetRelationPath';
import { useAddDraftViewForFieldRelationTableWidget } from '@/page-layout/widgets/record-table/hooks/useAddDraftViewForFieldRelationTableWidget';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';
import { isDefined } from 'twenty-shared/utils';
import {
  FieldDisplayMode,
  type FieldConfiguration,
} from '~/generated-metadata/graphql';

type ResolveFieldWidgetRelationTableViewIdChangeArgs = {
  selectedField: FieldMetadataItem | undefined;
  selectedNestedField?: FieldMetadataItem;
  nextDisplayMode: FieldDisplayMode | undefined;
  isSelectingDifferentChain: boolean;
  widgetId: string | undefined;
  currentViewId: string | null | undefined;
};

export const useResolveFieldWidgetRelationTableViewIdChange = (
  pageLayoutId: string,
) => {
  const { addDraftViewForFieldRelationTableWidget } =
    useAddDraftViewForFieldRelationTableWidget(pageLayoutId);

  const objectMetadataItems = useAtomStateValue(objectMetadataItemsSelector);

  // The view must list the chain's terminal object: regenerate on chain change, else clear a stale id for lazy creation.
  const resolveFieldWidgetRelationTableViewIdChange = ({
    selectedField,
    selectedNestedField,
    nextDisplayMode,
    isSelectingDifferentChain,
    widgetId,
    currentViewId,
  }: ResolveFieldWidgetRelationTableViewIdChangeArgs):
    | Pick<FieldConfiguration, 'viewId'>
    | undefined => {
    const path = resolveFieldWidgetRelationPath({
      sourceFieldMetadataItem: selectedField,
      nestedRelationFieldMetadataId: selectedNestedField?.id,
      objectMetadataItems,
    });
    const targetObjectMetadataId = path?.targetObjectMetadataId;
    const inverseFieldMetadataId = path?.hops.at(-1)?.inverseField.id;

    const isValidRelationChain =
      isDefined(selectedField) &&
      (isDefined(selectedNestedField)
        ? isFieldWidgetEligibleNestedField(selectedField) &&
          isFieldWidgetEligibleNestedField(selectedNestedField)
        : isOneToManyRelationField(selectedField));

    const shouldRegenerateRelationTableView =
      nextDisplayMode === FieldDisplayMode.TABLE &&
      (isSelectingDifferentChain || !isDefined(currentViewId)) &&
      isValidRelationChain &&
      isDefined(widgetId) &&
      isDefined(targetObjectMetadataId) &&
      isDefined(inverseFieldMetadataId);

    const regeneratedRelationTableViewId = shouldRegenerateRelationTableView
      ? addDraftViewForFieldRelationTableWidget({
          widgetId,
          targetObjectMetadataId,
          inverseFieldMetadataId,
        })
      : undefined;

    if (isDefined(regeneratedRelationTableViewId)) {
      return { viewId: regeneratedRelationTableViewId };
    }

    if (isSelectingDifferentChain && isDefined(currentViewId)) {
      return { viewId: undefined };
    }

    return undefined;
  };

  return { resolveFieldWidgetRelationTableViewIdChange };
};

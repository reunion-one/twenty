import {
  CardFieldsResetToDefault,
  CARD_FIELDS_RESET_ITEM_ID,
} from '@/page-layout/widgets/field/card-fields/CardFieldsResetToDefault';
import { type EnrichedObjectMetadataItem } from '@/object-metadata/types/EnrichedObjectMetadataItem';
import { useRecordFieldListNonRelationFieldMetadataItems } from '@/object-record/record-field-list/hooks/useRecordFieldListNonRelationFieldMetadataItems';
import { fieldsWidgetEditorModeDraftComponentState } from '@/page-layout/states/fieldsWidgetEditorModeDraftComponentState';
import { fieldsWidgetGroupsDraftComponentState } from '@/page-layout/states/fieldsWidgetGroupsDraftComponentState';
import { fieldsWidgetUngroupedFieldsDraftComponentState } from '@/page-layout/states/fieldsWidgetUngroupedFieldsDraftComponentState';
import { hasInitializedFieldsWidgetGroupsDraftComponentState } from '@/page-layout/states/hasInitializedFieldsWidgetGroupsDraftComponentState';
import {
  cardFieldsDraftBaselineComponentState,
  cardFieldsViewObjectMetadataIdsComponentState,
} from '@/page-layout/widgets/field/card-fields/cardFieldsComponentStates';
import { useCardFieldsSettings } from '@/page-layout/widgets/field/card-fields/useCardFieldsSettings';
import { FieldsConfigurationEditor } from '@/page-layout/widgets/fields/components/FieldsConfigurationEditor';
import { FieldsWidgetGroupsDraftInitializationEffect } from '@/page-layout/widgets/fields/components/FieldsWidgetGroupsDraftInitializationEffect';
import { useFieldsWidgetEditorGroupsData } from '@/page-layout/widgets/fields/hooks/useFieldsWidgetEditorGroupsData';
import { SidePanelList } from '@/side-panel/components/SidePanelList';
import { usePageLayoutSidePanelTarget } from '@/side-panel/pages/page-layout/hooks/usePageLayoutSidePanelTarget';
import { useUpdateCurrentWidgetConfig } from '@/side-panel/pages/page-layout/hooks/useUpdateCurrentWidgetConfig';
import { useStore } from 'jotai';
import { useEffect, useState } from 'react';
import { isDefined } from 'twenty-shared/utils';
import { v4 as uuidv4 } from 'uuid';

const CardFieldsDraftCreationEffect = ({
  pageLayoutId,
  targetObject,
  cardViewIds,
}: {
  pageLayoutId: string;
  targetObject: EnrichedObjectMetadataItem;
  cardViewIds: string[];
}) => {
  const store = useStore();
  const [viewId] = useState(() => uuidv4());
  const { updateCurrentWidgetConfig } =
    useUpdateCurrentWidgetConfig(pageLayoutId);
  const defaultFields = useRecordFieldListNonRelationFieldMetadataItems(
    targetObject.nameSingular,
  );
  const { groups } = useFieldsWidgetEditorGroupsData({
    viewId: null,
    objectNameSingular: targetObject.nameSingular,
    shouldIncludeLabelIdentifierField: false,
  });

  useEffect(() => {
    const pendingViewsState =
      cardFieldsViewObjectMetadataIdsComponentState.atomFamily({
        instanceId: pageLayoutId,
      });
    const pendingViews = store.get(pendingViewsState);
    if (cardViewIds.some((id) => pendingViews[id] === targetObject.id)) {
      return;
    }

    const defaultFieldIds = new Set(defaultFields.map((field) => field.id));
    const fields = [
      ...defaultFields.map((fieldMetadataItem) => ({
        fieldMetadataItem,
        isVisible: true,
      })),
      ...groups
        .flatMap((group) => group.fields)
        .filter(
          ({ fieldMetadataItem }) => !defaultFieldIds.has(fieldMetadataItem.id),
        )
        .map(({ fieldMetadataItem }) => ({
          fieldMetadataItem,
          isVisible: false,
        })),
    ].map((field, index) => ({
      ...field,
      position: index,
      globalIndex: index,
    }));

    store.set(pendingViewsState, {
      ...pendingViews,
      [viewId]: targetObject.id,
    });
    store.set(
      fieldsWidgetGroupsDraftComponentState.atomFamily({
        instanceId: pageLayoutId,
      }),
      (previous) => ({ ...previous, [viewId]: [] }),
    );
    store.set(
      fieldsWidgetUngroupedFieldsDraftComponentState.atomFamily({
        instanceId: pageLayoutId,
      }),
      (previous) => ({ ...previous, [viewId]: fields }),
    );
    store.set(
      fieldsWidgetEditorModeDraftComponentState.atomFamily({
        instanceId: pageLayoutId,
      }),
      (previous) => ({ ...previous, [viewId]: 'ungrouped' }),
    );
    store.set(
      cardFieldsDraftBaselineComponentState.atomFamily({
        instanceId: pageLayoutId,
      }),
      (previous) => ({
        ...previous,
        [viewId]: {
          groups: [],
          ungroupedFields: fields,
          editorMode: 'ungrouped',
        },
      }),
    );
    store.set(
      hasInitializedFieldsWidgetGroupsDraftComponentState.atomFamily({
        instanceId: pageLayoutId,
      }),
      (previous) => ({ ...previous, [viewId]: true }),
    );
    updateCurrentWidgetConfig({
      configToUpdate: { cardViewIds: [...cardViewIds, viewId] },
    });
  }, [
    cardViewIds,
    defaultFields,
    groups,
    pageLayoutId,
    store,
    targetObject,
    updateCurrentWidgetConfig,
    viewId,
  ]);

  return null;
};

export const SidePanelCardFieldsSubPage = () => {
  const { pageLayoutId } = usePageLayoutSidePanelTarget();
  const { targetObject, configuration, viewId, canResetToDefault } =
    useCardFieldsSettings(pageLayoutId);

  if (!isDefined(targetObject) || !isDefined(configuration)) {
    return null;
  }

  if (!isDefined(viewId)) {
    return (
      <CardFieldsDraftCreationEffect
        pageLayoutId={pageLayoutId}
        targetObject={targetObject}
        cardViewIds={configuration.cardViewIds ?? []}
      />
    );
  }

  const editor = (
    <>
      <FieldsWidgetGroupsDraftInitializationEffect
        shouldIncludeLabelIdentifierField={false}
        objectNameSingular={targetObject.nameSingular}
        viewId={viewId}
        pageLayoutId={pageLayoutId}
        widgetId={viewId}
      />
      <FieldsConfigurationEditor
        objectNameSingular={targetObject.nameSingular}
        pageLayoutId={pageLayoutId}
        widgetId={viewId}
      />
    </>
  );

  return (
    <SidePanelList
      selectableItemIds={canResetToDefault ? [CARD_FIELDS_RESET_ITEM_ID] : []}
      defaultSelectedItemId={null}
    >
      {editor}
      {canResetToDefault && (
        <CardFieldsResetToDefault pageLayoutId={pageLayoutId} viewId={viewId} />
      )}
    </SidePanelList>
  );
};

import { useFieldMetadataItemById } from '@/object-metadata/hooks/useFieldMetadataItemById';
import { useObjectMetadataItems } from '@/object-metadata/hooks/useObjectMetadataItems';
import { type EnrichedObjectMetadataItem } from '@/object-metadata/types/EnrichedObjectMetadataItem';
import { fieldsWidgetEditorModeDraftComponentState } from '@/page-layout/states/fieldsWidgetEditorModeDraftComponentState';
import { fieldsWidgetGroupsDraftComponentState } from '@/page-layout/states/fieldsWidgetGroupsDraftComponentState';
import { fieldsWidgetUngroupedFieldsDraftComponentState } from '@/page-layout/states/fieldsWidgetUngroupedFieldsDraftComponentState';
import { pageLayoutPersistedComponentState } from '@/page-layout/states/pageLayoutPersistedComponentState';
import {
  cardFieldsDraftBaselineComponentState,
  cardFieldsTargetObjectIdComponentState,
} from '@/page-layout/widgets/field/card-fields/cardFieldsComponentStates';
import { getFieldWidgetCardTargetObjects } from '@/page-layout/widgets/field/card-fields/getFieldWidgetCardTargetObjects';
import { useCardFieldsViews } from '@/page-layout/widgets/field/card-fields/useCardFieldsViews';
import { useCardFieldsVisibleFieldCounts } from '@/page-layout/widgets/field/card-fields/useCardFieldsVisibleFieldCounts';
import { useSidePanelSubPageHistory } from '@/side-panel/hooks/useSidePanelSubPageHistory';
import { useWidgetInEditMode } from '@/side-panel/pages/page-layout/hooks/useWidgetInEditMode';
import { SidePanelSubPages } from '@/side-panel/types/SidePanelSubPages';
import { useAtomComponentState } from '@/ui/utilities/state/jotai/hooks/useAtomComponentState';
import { useAtomComponentStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue';
import { useLingui } from '@lingui/react/macro';
import { isDefined } from 'twenty-shared/utils';
import {
  type FieldConfiguration,
  WidgetConfigurationType,
} from '~/generated-metadata/graphql';
import { isDeeplyEqual } from '~/utils/isDeeplyEqual';

export const useCardFieldsSettings = (pageLayoutId: string) => {
  const { t } = useLingui();
  const { widgetInEditMode } = useWidgetInEditMode(pageLayoutId);
  const configuration =
    widgetInEditMode?.configuration.configurationType ===
    WidgetConfigurationType.FIELD
      ? (widgetInEditMode.configuration as FieldConfiguration)
      : undefined;
  const { fieldMetadataItem } = useFieldMetadataItemById(
    configuration?.fieldMetadataId ?? '',
  );
  const { objectMetadataItems } = useObjectMetadataItems();
  const targetObjects = getFieldWidgetCardTargetObjects({
    fieldMetadataItem,
    objectMetadataItems,
  });
  const cardFieldsViews = useCardFieldsViews(
    configuration?.cardViewIds,
    pageLayoutId,
  );
  const visibleFieldCounts = useCardFieldsVisibleFieldCounts({
    pageLayoutId,
    targetObjects,
    cardFieldsViews,
  });
  const [cardFieldsTargetObjectId, setCardFieldsTargetObjectId] =
    useAtomComponentState(cardFieldsTargetObjectIdComponentState, pageLayoutId);
  const { navigateToSidePanelSubPage } = useSidePanelSubPageHistory();

  const openCardFieldsEditor = (object: EnrichedObjectMetadataItem) => {
    setCardFieldsTargetObjectId(object.id);
    navigateToSidePanelSubPage(
      SidePanelSubPages.PageLayoutCardFields,
      targetObjects.length === 1 ? t`Fields` : object.labelSingular,
    );
  };

  const openCardFields = () => {
    if (targetObjects.length === 1) {
      openCardFieldsEditor(targetObjects[0]);
    } else if (targetObjects.length > 1) {
      navigateToSidePanelSubPage(
        SidePanelSubPages.PageLayoutCardFieldTargets,
        t`Fields`,
      );
    }
  };

  const targetObject = targetObjects.find(
    (object) => object.id === cardFieldsTargetObjectId,
  );
  const viewId = isDefined(targetObject)
    ? cardFieldsViews.find((view) => view.objectMetadataId === targetObject.id)
        ?.id
    : undefined;
  const fieldsWidgetGroupsDraft = useAtomComponentStateValue(
    fieldsWidgetGroupsDraftComponentState,
    pageLayoutId,
  );
  const fieldsWidgetUngroupedFieldsDraft = useAtomComponentStateValue(
    fieldsWidgetUngroupedFieldsDraftComponentState,
    pageLayoutId,
  );
  const fieldsWidgetEditorModeDraft = useAtomComponentStateValue(
    fieldsWidgetEditorModeDraftComponentState,
    pageLayoutId,
  );
  const cardFieldsDraftBaseline = useAtomComponentStateValue(
    cardFieldsDraftBaselineComponentState,
    pageLayoutId,
  );
  const pageLayoutPersisted = useAtomComponentStateValue(
    pageLayoutPersistedComponentState,
    pageLayoutId,
  );
  const persistedConfiguration = pageLayoutPersisted?.tabs
    .flatMap((tab) => tab.widgets)
    .find((widget) => widget.id === widgetInEditMode?.id)?.configuration;
  const baseline = isDefined(viewId)
    ? cardFieldsDraftBaseline[viewId]
    : undefined;
  const canResetToDefault =
    isDefined(viewId) &&
    ((persistedConfiguration?.configurationType ===
      WidgetConfigurationType.FIELD &&
      (persistedConfiguration as FieldConfiguration).cardViewIds?.includes(
        viewId,
      ) === true) ||
      (isDefined(baseline) &&
        (!isDeeplyEqual(fieldsWidgetGroupsDraft[viewId], baseline.groups) ||
          !isDeeplyEqual(
            fieldsWidgetUngroupedFieldsDraft[viewId],
            baseline.ungroupedFields,
          ) ||
          !isDeeplyEqual(
            fieldsWidgetEditorModeDraft[viewId],
            baseline.editorMode,
          ))));

  return {
    widgetInEditMode,
    configuration,
    targetObjects,
    targetObject,
    viewId,
    canResetToDefault,
    visibleFieldCounts,
    totalVisibleFieldCount: Object.values(visibleFieldCounts).reduce(
      (total, count) => total + count,
      0,
    ),
    openCardFields,
    openCardFieldsEditor,
  };
};

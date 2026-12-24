import { inboxNamesByLegacyNameSelector } from '@/ai-chat/states/selectors/inboxNamesByLegacyNameSelector';
import { useObjectMetadataItems } from '@/object-metadata/hooks/useObjectMetadataItems';
import { useCurrentPageLayoutOrThrow } from '@/page-layout/hooks/useCurrentPageLayoutOrThrow';
import { useIsPageLayoutInEditMode } from '@/page-layout/hooks/useIsPageLayoutInEditMode';
import { useIsPageLayoutWidgetReadable } from '@/page-layout/hooks/useIsPageLayoutWidgetReadable';
import { useWidgetVisibilityContext } from '@/page-layout/hooks/useWidgetVisibilityContext';
import { useWidgetVisibilityFields } from '@/page-layout/hooks/useWidgetVisibilityFields';
import { pageLayoutTabPositionsComponentState } from '@/page-layout/states/pageLayoutTabPositionsComponentState';
import { getIsFirstTabPinned } from '@/page-layout/utils/getIsFirstTabPinned';
import { getTabsByDisplayMode } from '@/page-layout/utils/getTabsByDisplayMode';
import { getTabsRenderableForTargetObject } from '@/page-layout/utils/getTabsRenderableForTargetObject';
import { getTabsWithVisibleWidgets } from '@/page-layout/utils/getTabsWithVisibleWidgets';
import { sortTabsByPosition } from '@/page-layout/utils/sortTabsByPosition';
import { useLayoutRenderingContext } from '@/ui/layout/contexts/LayoutRenderingContext';
import { useWorkspaceSurface } from '@/ui/layout/hooks/useWorkspaceSurface';
import { useAtomComponentStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';
import { WIDGET_TYPE_TO_RELATION_FIELD_NAME } from 'twenty-shared/constants';
import { isDefined } from 'twenty-shared/utils';
import { useIsMobile } from 'twenty-ui/utilities';
import { WidgetType } from '~/generated-metadata/graphql';

export const usePageLayoutRenderableTabs = () => {
  const isMobile = useIsMobile();
  const { targetRecordIdentifier } = useLayoutRenderingContext();
  const isInSidePanel = useWorkspaceSurface().type === 'side-panel';
  const { currentPageLayout } = useCurrentPageLayoutOrThrow();
  const isPageLayoutInEditMode = useIsPageLayoutInEditMode();
  const { objectMetadataItems } = useObjectMetadataItems();
  const pageLayoutTabPositions = useAtomComponentStateValue(
    pageLayoutTabPositionsComponentState,
  );
  const widgetVisibilityContext = useWidgetVisibilityContext();
  const widgetVisibilityFields = useWidgetVisibilityFields();
  const isWidgetReadable = useIsPageLayoutWidgetReadable();
  const inboxNamesByLegacyName = useAtomStateValue(
    inboxNamesByLegacyNameSelector,
  );

  const targetObjectMetadataItem = isDefined(targetRecordIdentifier)
    ? objectMetadataItems.find(
        (item) =>
          item.nameSingular === targetRecordIdentifier.targetObjectNameSingular,
      )
    : undefined;

  const tabsWithReadableWidgets = currentPageLayout.tabs.map((tab) => ({
    ...tab,
    widgets: tab.widgets.filter(isWidgetReadable),
  }));

  const tabsWithVisibleWidgets = getTabsWithVisibleWidgets({
    tabs: tabsWithReadableWidgets,
    isEditMode: isPageLayoutInEditMode,
    context: widgetVisibilityContext,
    fields: widgetVisibilityFields,
  });

  // Edit mode keeps every tab visible so unsupported widgets can still be removed.
  const renderableTabs = isPageLayoutInEditMode
    ? tabsWithVisibleWidgets
    : getTabsRenderableForTargetObject({
        tabs: tabsWithVisibleWidgets,
        targetObjectFields: targetObjectMetadataItem?.fields,
        relationFieldNameByWidgetType: {
          ...WIDGET_TYPE_TO_RELATION_FIELD_NAME,
          [WidgetType.CHAT_THREADS]:
            inboxNamesByLegacyName.relationFields.agentChatThreadTargets,
        },
      });

  const orderedTabs =
    !isPageLayoutInEditMode &&
    isDefined(pageLayoutTabPositions) &&
    pageLayoutTabPositions.recordId === targetRecordIdentifier?.id
      ? sortTabsByPosition(
          renderableTabs
            .toSorted(
              (a, b) => a.position - b.position || a.id.localeCompare(b.id),
            )
            .map((tab) => {
              const position = isDefined(tab.positionFormula)
                ? pageLayoutTabPositions.positionByTabId.get(tab.id)
                : undefined;

              return isDefined(position) ? { ...tab, position } : tab;
            }),
        )
      : renderableTabs;

  const { tabsToRenderInTabList, pinnedLeftTab } = getTabsByDisplayMode({
    tabs: orderedTabs,
    pageLayoutType: currentPageLayout.type,
    isMobile,
    isInSidePanel,
    isFirstTabPinned: getIsFirstTabPinned(currentPageLayout),
  });

  return {
    tabsToRenderInTabList,
    pinnedLeftTab,
  };
};

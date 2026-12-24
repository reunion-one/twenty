import { PageLayoutComponentInstanceContext } from '@/page-layout/states/contexts/PageLayoutComponentInstanceContext';
import { pageLayoutDraftComponentState } from '@/page-layout/states/pageLayoutDraftComponentState';
import { reorderTabInDraft } from '@/page-layout/utils/reorderTabInDraft';
import { sortTabsByPosition } from '@/page-layout/utils/sortTabsByPosition';
import { useAvailableComponentInstanceIdOrThrow } from '@/ui/utilities/state/component-state/hooks/useAvailableComponentInstanceIdOrThrow';
import { useAtomComponentStateCallbackState } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateCallbackState';
import { useStore } from 'jotai';
import { useCallback } from 'react';
import { isDefined } from 'twenty-shared/utils';

export const useMovePageLayoutTab = (pageLayoutIdFromProps?: string) => {
  const pageLayoutId = useAvailableComponentInstanceIdOrThrow(
    PageLayoutComponentInstanceContext,
    pageLayoutIdFromProps,
  );

  const pageLayoutDraftState = useAtomComponentStateCallbackState(
    pageLayoutDraftComponentState,
    pageLayoutId,
  );

  const store = useStore();

  // Deleted tabs are only deactivated in the draft; swapping with one would leave the rendered order unchanged.
  const swapWithNeighborTab = useCallback(
    (tabId: string, offset: -1 | 1) => {
      store.set(pageLayoutDraftState, (prev) => {
        const sortedActiveTabs = sortTabsByPosition(
          prev.tabs.filter((tab) => tab.isActive),
        );
        const index = sortedActiveTabs.findIndex((tab) => tab.id === tabId);
        const neighborIndex = index + offset;

        if (
          index < 0 ||
          neighborIndex < 0 ||
          neighborIndex >= sortedActiveTabs.length
        ) {
          return prev;
        }

        const neighborTab = sortedActiveTabs[neighborIndex];
        if (prev.tabs.some((tab) => isDefined(tab.positionFormula))) {
          return reorderTabInDraft(prev, {
            tabId,
            beforeTabId:
              offset === -1
                ? neighborTab.id
                : (sortedActiveTabs[neighborIndex + 1]?.id ?? null),
          });
        }

        const currentPosition = sortedActiveTabs[index].position;

        return {
          ...prev,
          tabs: prev.tabs.map((tab) => {
            if (tab.id === tabId) {
              return { ...tab, position: neighborTab.position };
            }
            if (tab.id === neighborTab.id) {
              return { ...tab, position: currentPosition };
            }
            return tab;
          }),
        };
      });
    },
    [pageLayoutDraftState, store],
  );

  const moveLeft = useCallback(
    (tabId: string) => swapWithNeighborTab(tabId, -1),
    [swapWithNeighborTab],
  );

  const moveRight = useCallback(
    (tabId: string) => swapWithNeighborTab(tabId, 1),
    [swapWithNeighborTab],
  );

  return { moveLeft, moveRight };
};

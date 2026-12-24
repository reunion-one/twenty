import { type DraftPageLayout } from '@/page-layout/types/DraftPageLayout';
import { sortTabsByPosition } from '@/page-layout/utils/sortTabsByPosition';
import { calculateNewPosition } from '@/ui/layout/draggable-list/utils/calculateNewPosition';
import { isDefined } from 'twenty-shared/utils';

type ReorderTabInDraftParams = {
  tabId: string;
  beforeTabId: string | null;
};

// A null beforeTabId appends after the last active tab; ids keep unlisted tabs (the pinned one) in place.
export const reorderTabInDraft = (
  draft: DraftPageLayout,
  { tabId, beforeTabId }: ReorderTabInDraftParams,
): DraftPageLayout => {
  const orderedTabs = sortTabsByPosition(
    draft.tabs.filter((tab) => tab.isActive),
  );
  const orderedIds = orderedTabs.map((tab) => tab.id);

  if (!orderedIds.includes(tabId)) {
    return draft;
  }

  const reorderedIds = orderedIds.filter(
    (candidateTabId) => candidateTabId !== tabId,
  );

  const insertIndex = isDefined(beforeTabId)
    ? reorderedIds.indexOf(beforeTabId)
    : reorderedIds.length;

  if (insertIndex < 0) {
    return draft;
  }

  reorderedIds.splice(insertIndex, 0, tabId);

  if (reorderedIds.every((id, index) => id === orderedIds[index])) {
    return draft;
  }

  const otherTabs = orderedTabs.filter((tab) => tab.id !== tabId);
  const leftNeighbor = otherTabs[insertIndex - 1];
  const rightNeighbor = otherTabs[insertIndex];
  const newPositionById =
    draft.tabs.some((tab) => isDefined(tab.positionFormula)) &&
    !(
      isDefined(leftNeighbor) &&
      leftNeighbor.position === rightNeighbor?.position
    )
      ? new Map([
          [
            tabId,
            calculateNewPosition({
              destinationIndex: insertIndex,
              sourceIndex: orderedIds.indexOf(tabId),
              items: otherTabs,
            }),
          ],
        ])
      : new Map(reorderedIds.map((id, index) => [id, index]));

  return {
    ...draft,
    tabs: draft.tabs.map((tab) => {
      const newPosition = newPositionById.get(tab.id);

      return isDefined(newPosition)
        ? {
            ...tab,
            position: newPosition,
            ...((tab.id === tabId || tab.position !== newPosition) && {
              positionFormula: null,
            }),
          }
        : tab;
    }),
  };
};

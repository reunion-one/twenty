import { PageLayoutTabPositionsEffect } from '@/page-layout/components/PageLayoutTabPositionsEffect';
import { PageLayoutTabsRenderer } from '@/page-layout/components/PageLayoutTabsRenderer';
import { useIsPageLayoutInEditMode } from '@/page-layout/hooks/useIsPageLayoutInEditMode';
import { pageLayoutIsInitializedComponentState } from '@/page-layout/states/pageLayoutIsInitializedComponentState';
import { pageLayoutPersistedComponentState } from '@/page-layout/states/pageLayoutPersistedComponentState';
import { pageLayoutTabPositionsComponentState } from '@/page-layout/states/pageLayoutTabPositionsComponentState';
import { useLayoutRenderingContext } from '@/ui/layout/contexts/LayoutRenderingContext';
import { useAtomComponentStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue';
import { isDefined } from 'twenty-shared/utils';
import { PageLayoutType } from '~/generated-metadata/graphql';

export const PageLayoutRendererContent = () => {
  const pageLayoutIsInitialized = useAtomComponentStateValue(
    pageLayoutIsInitializedComponentState,
  );

  const pageLayoutPersisted = useAtomComponentStateValue(
    pageLayoutPersistedComponentState,
  );
  const pageLayoutTabPositions = useAtomComponentStateValue(
    pageLayoutTabPositionsComponentState,
  );
  const { targetRecordIdentifier } = useLayoutRenderingContext();
  const isEditMode = useIsPageLayoutInEditMode();

  if (!pageLayoutIsInitialized) {
    return null;
  }

  const shouldComputeTabPositions =
    pageLayoutPersisted?.type === PageLayoutType.RECORD_PAGE &&
    isDefined(targetRecordIdentifier) &&
    pageLayoutPersisted.tabs.some((tab) => isDefined(tab.positionFormula));

  const isWaitingForTabPositions =
    shouldComputeTabPositions &&
    !isEditMode &&
    pageLayoutTabPositions?.recordId !== targetRecordIdentifier.id;

  return (
    <>
      {shouldComputeTabPositions && (
        <PageLayoutTabPositionsEffect
          tabs={pageLayoutPersisted.tabs}
          targetRecordIdentifier={targetRecordIdentifier}
        />
      )}
      {!isWaitingForTabPositions && <PageLayoutTabsRenderer />}
    </>
  );
};

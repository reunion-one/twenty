import { useConditionalAvailabilityCurrentUserContext } from '@/conditional-availability/conditional-availability-user-context/hooks/useConditionalAvailabilityCurrentUserContext';
import { useRecordShowPageResource } from '@/object-record/record-show/hooks/useRecordShowPageResource';
import { useWidgetVisibilityFields } from '@/page-layout/hooks/useWidgetVisibilityFields';
import { pageLayoutTabPositionsComponentState } from '@/page-layout/states/pageLayoutTabPositionsComponentState';
import { type PageLayoutTab } from '@/page-layout/types/PageLayoutTab';
import { computePageLayoutTabPositions } from '@/page-layout/utils/computePageLayoutTabPositions';
import { type TargetRecordIdentifier } from '@/ui/layout/contexts/TargetRecordIdentifier';
import { useWorkspaceSurface } from '@/ui/layout/hooks/useWorkspaceSurface';
import { useAtomComponentState } from '@/ui/utilities/state/jotai/hooks/useAtomComponentState';
import { useEffect } from 'react';
import { isDefined } from 'twenty-shared/utils';
import { useIsMobile } from 'twenty-ui/utilities';

type PageLayoutTabPositionsEffectProps = {
  tabs: PageLayoutTab[];
  targetRecordIdentifier: TargetRecordIdentifier;
};

export const PageLayoutTabPositionsEffect = ({
  tabs,
  targetRecordIdentifier: { id: recordId, targetObjectNameSingular },
}: PageLayoutTabPositionsEffectProps) => {
  const { record, loading } = useRecordShowPageResource({
    objectNameSingular: targetObjectNameSingular,
    recordId,
  });
  const fields = useWidgetVisibilityFields();
  const { currentRole } = useConditionalAvailabilityCurrentUserContext();
  const isMobile = useIsMobile();
  const isInSidePanel = useWorkspaceSurface().type === 'side-panel';
  const device = isMobile || isInSidePanel ? 'MOBILE' : 'DESKTOP';
  const [pageLayoutTabPositions, setPageLayoutTabPositions] =
    useAtomComponentState(pageLayoutTabPositionsComponentState);

  useEffect(() => {
    return () =>
      setPageLayoutTabPositions((previous) =>
        previous?.recordId === recordId ? null : previous,
      );
  }, [recordId, setPageLayoutTabPositions]);

  useEffect(() => {
    if (loading || pageLayoutTabPositions?.recordId === recordId) {
      return;
    }

    const positionByTabId = isDefined(record)
      ? computePageLayoutTabPositions({
          tabs,
          record,
          fields,
          device,
          roleUniversalIdentifier: currentRole.universalIdentifier,
          now: new Date().toISOString(),
        })
      : new Map<string, number>();

    setPageLayoutTabPositions({ recordId, positionByTabId });
  }, [
    currentRole.universalIdentifier,
    device,
    fields,
    loading,
    record,
    recordId,
    setPageLayoutTabPositions,
    pageLayoutTabPositions,
    tabs,
  ]);

  return null;
};

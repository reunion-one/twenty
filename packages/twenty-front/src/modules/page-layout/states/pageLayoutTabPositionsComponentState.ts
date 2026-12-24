import { PageLayoutComponentInstanceContext } from '@/page-layout/states/contexts/PageLayoutComponentInstanceContext';
import { createAtomComponentState } from '@/ui/utilities/state/jotai/utils/createAtomComponentState';

export const pageLayoutTabPositionsComponentState = createAtomComponentState<{
  recordId: string;
  positionByTabId: Map<string, number>;
} | null>({
  key: 'pageLayoutTabPositionsComponentState',
  defaultValue: null,
  componentInstanceContext: PageLayoutComponentInstanceContext,
});

import { cardFieldsViewObjectMetadataIdsComponentState } from '@/page-layout/widgets/field/card-fields/cardFieldsComponentStates';
import { useAtomComponentStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';
import { viewsSelector } from '@/views/states/selectors/viewsSelector';

export const useCardFieldsViews = (
  cardViewIds: string[] | null | undefined,
  pageLayoutId?: string,
) => {
  const views = useAtomStateValue(viewsSelector);
  const cardFieldsViewObjectMetadataIds = useAtomComponentStateValue(
    cardFieldsViewObjectMetadataIdsComponentState,
    pageLayoutId,
  );

  return (cardViewIds ?? []).map((id) => ({
    id,
    objectMetadataId:
      views.find((view) => view.id === id)?.objectMetadataId ??
      cardFieldsViewObjectMetadataIds[id],
  }));
};

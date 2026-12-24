import { type FlatPageLayoutTab } from 'src/engine/metadata-modules/flat-page-layout-tab/types/flat-page-layout-tab.type';
import { type PageLayoutTabDTO } from 'src/engine/metadata-modules/page-layout-tab/dtos/page-layout-tab.dto';
import { resolveEffectiveFlatEntity } from 'src/engine/metadata-modules/overrides/utils/resolve-effective-flat-entity.util';
import { getEffectivePageLayoutTabPosition } from 'src/engine/metadata-modules/page-layout-tab/utils/get-effective-page-layout-tab-position.util';
import {
  getTabPositionFields,
  type PageLayoutTabPositionMaps,
} from 'src/engine/metadata-modules/page-layout-tab/utils/get-tab-position-fields.util';
import { printPositionFormula } from 'src/engine/metadata-modules/page-layout-tab/utils/print-position-formula.util';

export const fromFlatPageLayoutTabToPageLayoutTabDto = (
  flatPageLayoutTab: FlatPageLayoutTab,
  maps: PageLayoutTabPositionMaps,
): Omit<PageLayoutTabDTO, 'widgets'> => {
  const effectiveFlatPageLayoutTab = resolveEffectiveFlatEntity({
    metadataName: 'pageLayoutTab',
    flatEntity: flatPageLayoutTab,
  });
  const {
    createdAt,
    updatedAt,
    deletedAt,
    widgetIds: _widgetIds,
    positionFormula: _positionFormula,
    ...rest
  } = effectiveFlatPageLayoutTab;

  const position = getEffectivePageLayoutTabPosition(flatPageLayoutTab);

  return {
    ...rest,
    position: printPositionFormula(
      position,
      getTabPositionFields(
        {
          ...position,
          pageLayoutUniversalIdentifier:
            flatPageLayoutTab.pageLayoutUniversalIdentifier,
        },
        maps,
      ),
    ),
    isOverridden: false,
    createdAt: new Date(createdAt),
    updatedAt: new Date(updatedAt),
    deletedAt: deletedAt ? new Date(deletedAt) : null,
  };
};

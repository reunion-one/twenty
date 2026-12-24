import { type FlatPageLayoutTabWithWidgets } from 'src/engine/metadata-modules/flat-page-layout-tab/utils/reconstruct-flat-page-layout-tab-with-widgets.util';
import { type PageLayoutTabDTO } from 'src/engine/metadata-modules/page-layout-tab/dtos/page-layout-tab.dto';
import { fromFlatPageLayoutTabToPageLayoutTabDto } from 'src/engine/metadata-modules/page-layout-tab/utils/from-flat-page-layout-tab-to-page-layout-tab-dto.util';
import { fromFlatPageLayoutWidgetToPageLayoutWidgetDto } from 'src/engine/metadata-modules/page-layout-widget/utils/from-flat-page-layout-widget-to-page-layout-widget-dto.util';
import { type PageLayoutTabPositionMaps } from 'src/engine/metadata-modules/page-layout-tab/utils/get-tab-position-fields.util';

export const fromFlatPageLayoutTabWithWidgetsToPageLayoutTabDto = (
  flatPageLayoutTabWithWidgets: FlatPageLayoutTabWithWidgets,
  maps: PageLayoutTabPositionMaps,
): PageLayoutTabDTO => {
  const { widgets, ...flatPageLayoutTab } = flatPageLayoutTabWithWidgets;

  return {
    ...fromFlatPageLayoutTabToPageLayoutTabDto(flatPageLayoutTab, maps),
    widgets: widgets.map(fromFlatPageLayoutWidgetToPageLayoutWidgetDto),
  };
};

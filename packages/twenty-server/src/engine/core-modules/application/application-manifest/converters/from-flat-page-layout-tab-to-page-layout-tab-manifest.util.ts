import {
  type PageLayoutTabManifest,
  type PageLayoutWidgetManifest,
} from 'twenty-shared/application';
import { type ValidationRuleFieldDescriptor } from 'twenty-shared/types';
import { isDefined, isNonEmptyArray } from 'twenty-shared/utils';

import { type UniversalFlatPageLayoutTab } from 'src/engine/workspace-manager/workspace-migration/universal-flat-entity/types/universal-flat-page-layout-tab.type';
import { printPositionFormula } from 'src/engine/metadata-modules/page-layout-tab/utils/print-position-formula.util';

export const fromFlatPageLayoutTabToPageLayoutTabManifest = ({
  flatPageLayoutTab,
  widgets = [],
  objectFields = [],
}: {
  flatPageLayoutTab: UniversalFlatPageLayoutTab;
  widgets?: PageLayoutWidgetManifest[];
  objectFields?: ValidationRuleFieldDescriptor[];
}): PageLayoutTabManifest => ({
  universalIdentifier: flatPageLayoutTab.universalIdentifier,
  title: flatPageLayoutTab.title,
  position: printPositionFormula(flatPageLayoutTab, objectFields),
  ...(isDefined(flatPageLayoutTab.icon)
    ? { icon: flatPageLayoutTab.icon }
    : {}),
  layoutMode: flatPageLayoutTab.layoutMode,
  ...(isNonEmptyArray(widgets) ? { widgets } : {}),
});

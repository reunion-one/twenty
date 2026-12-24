import { type FlatPageLayoutTab } from 'src/engine/metadata-modules/flat-page-layout-tab/types/flat-page-layout-tab.type';
import { type OverrideAuthorReadContext } from 'src/engine/metadata-modules/overrides/types/override-author-context.type';
import { listAuthoredOverrideEntries } from 'src/engine/metadata-modules/overrides/utils/read-authored-override-property.util';
import { type PageLayoutTabOverrides } from 'src/engine/metadata-modules/page-layout-tab/entities/page-layout-tab.entity';

export const getEffectivePageLayoutTabPosition = (
  tab: Pick<
    FlatPageLayoutTab,
    | 'position'
    | 'positionFormula'
    | 'overrides'
    | 'applicationUniversalIdentifier'
  >,
  authorContext: OverrideAuthorReadContext = {
    ownerApplicationUniversalIdentifier: tab.applicationUniversalIdentifier,
  },
): Pick<FlatPageLayoutTab, 'position' | 'positionFormula'> => {
  const positionOverride = (
    listAuthoredOverrideEntries({
      metadataName: 'pageLayoutTab',
      overrides: tab.overrides,
      authorContext,
    }) as PageLayoutTabOverrides[]
  ).find((entry) => typeof entry.position === 'number');

  if (positionOverride?.position === undefined) {
    return { position: tab.position, positionFormula: tab.positionFormula };
  }

  return {
    position: positionOverride.position,
    // Older position overrides have no formula key.
    positionFormula: positionOverride.positionFormula ?? null,
  };
};

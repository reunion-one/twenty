import { type ExpressionNode } from 'twenty-shared/expression';

import { addFlatEntityToFlatEntityMapsOrThrow } from 'src/engine/metadata-modules/flat-entity/utils/add-flat-entity-to-flat-entity-maps-or-throw.util';
import { createEmptyFlatEntityMaps } from 'src/engine/metadata-modules/flat-entity/constant/create-empty-flat-entity-maps.constant';
import { fromUpdatePageLayoutTabInputToFlatPageLayoutTabToUpdateOrThrow } from 'src/engine/metadata-modules/flat-page-layout-tab/utils/from-update-page-layout-tab-input-to-flat-page-layout-tab-to-update-or-throw.util';

import { type FlatPageLayoutTab } from 'src/engine/metadata-modules/flat-page-layout-tab/types/flat-page-layout-tab.type';
import { buildUniversalFlatPageLayoutTab } from 'src/engine/workspace-manager/workspace-migration/utils/__tests__/build-universal-flat-page-layout-tab.test-util';
import { buildUniversalFlatPageLayout } from 'src/engine/workspace-manager/workspace-migration/utils/__tests__/build-universal-flat-page-layout.test-util';
import { type FlatPageLayout } from 'src/engine/metadata-modules/flat-page-layout/types/flat-page-layout.type';

const POSITION_FORMULA: ExpressionNode = { type: 'LITERAL', value: 0 };

const TAB = {
  ...buildUniversalFlatPageLayoutTab({
    universalIdentifier: 'tab',
    pageLayoutUniversalIdentifier: 'layout',
  }),
  id: 'tab-id',
  pageLayoutId: 'layout-id',
  applicationId: 'app-id',
  workspaceId: 'workspace',
  widgetIds: [],
  widgetUniversalIdentifiers: [],
  positionFormula: POSITION_FORMULA,
} satisfies FlatPageLayoutTab;

const PAGE_LAYOUT = {
  ...buildUniversalFlatPageLayout({
    universalIdentifier: TAB.pageLayoutUniversalIdentifier,
  }),
  id: TAB.pageLayoutId,
  applicationId: TAB.applicationId,
  workspaceId: TAB.workspaceId,
  objectMetadataId: 'object-id',
  objectMetadataUniversalIdentifier: 'object',
  defaultTabToFocusOnMobileAndSidePanelId: null,
  navigationMenuItemIds: [],
  navigationMenuItemUniversalIdentifiers: [],
  tabUniversalIdentifiers: [],
  tabIds: [],
} satisfies FlatPageLayout;

const POSITION_MAPS = {
  flatPageLayoutMaps: {
    ...createEmptyFlatEntityMaps(),
    byUniversalIdentifier: { [PAGE_LAYOUT.universalIdentifier]: PAGE_LAYOUT },
  },
  flatObjectMetadataMaps: createEmptyFlatEntityMaps(),
  flatFieldMetadataMaps: createEmptyFlatEntityMaps(),
};

const updatePosition = (
  position?: number | string,
  author = TAB.applicationUniversalIdentifier,
  tab: FlatPageLayoutTab = TAB,
) =>
  fromUpdatePageLayoutTabInputToFlatPageLayoutTabToUpdateOrThrow({
    ...POSITION_MAPS,
    updatePageLayoutTabInput: { id: tab.id, update: { position } },
    flatPageLayoutTabMaps: addFlatEntityToFlatEntityMapsOrThrow({
      flatEntity: tab,
      flatEntityMaps: createEmptyFlatEntityMaps(),
    }),
    callerApplicationUniversalIdentifier: author,
    workspaceCustomApplicationUniversalIdentifier: author,
  });

describe('custom-app tab position updates', () => {
  it('clears the formula even when the number matches the fallback @custom', () => {
    expect(updatePosition(TAB.position)).toMatchObject({
      position: TAB.position,
      positionFormula: null,
    });
  });

  it('stores a formula on a tab owned by the caller @custom', () => {
    expect(updatePosition('12')).toMatchObject({
      position: 12,
      positionFormula: { type: 'LITERAL', value: 12 },
      overrides: null,
    });
  });

  it('overrides both values when only the formula differs from the app @custom', () => {
    const appTab = { ...TAB, position: 12, positionFormula: null };

    expect(updatePosition('12', 'custom', appTab)).toMatchObject({
      position: 12,
      positionFormula: null,
      overrides: {
        custom: {
          position: 12,
          positionFormula: { type: 'LITERAL', value: 12 },
        },
      },
    });
  });

  it('removes both overrides when restoring the app position @custom', () => {
    const overridden = updatePosition('12', 'custom');

    expect(updatePosition('0', 'custom', overridden)).toMatchObject({
      position: TAB.position,
      positionFormula: POSITION_FORMULA,
      overrides: null,
    });
  });

  it('leaves both values alone when no position is provided @custom', () => {
    expect(updatePosition()).toMatchObject({
      position: TAB.position,
      positionFormula: POSITION_FORMULA,
    });
  });
});

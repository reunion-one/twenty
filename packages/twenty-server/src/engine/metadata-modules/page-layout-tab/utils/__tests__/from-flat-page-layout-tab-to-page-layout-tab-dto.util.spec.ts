import { FieldMetadataType } from 'twenty-shared/types';

import { type ExpressionNode } from 'twenty-shared/expression';

import { fromFlatPageLayoutTabToPageLayoutTabDto } from 'src/engine/metadata-modules/page-layout-tab/utils/from-flat-page-layout-tab-to-page-layout-tab-dto.util';

import { type FlatPageLayoutTab } from 'src/engine/metadata-modules/flat-page-layout-tab/types/flat-page-layout-tab.type';
import { buildUniversalFlatPageLayoutTab } from 'src/engine/workspace-manager/workspace-migration/utils/__tests__/build-universal-flat-page-layout-tab.test-util';
import { buildUniversalFlatPageLayout } from 'src/engine/workspace-manager/workspace-migration/utils/__tests__/build-universal-flat-page-layout.test-util';
import { type FlatPageLayout } from 'src/engine/metadata-modules/flat-page-layout/types/flat-page-layout.type';
import { type FlatFieldMetadata } from 'src/engine/metadata-modules/flat-field-metadata/types/flat-field-metadata.type';
import { createEmptyFlatEntityMaps } from 'src/engine/metadata-modules/flat-entity/constant/create-empty-flat-entity-maps.constant';

const POSITION_FORMULA: ExpressionNode = {
  type: 'FIELD',
  fieldUniversalIdentifier: 'amount-field',
};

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

const renamedField = {
  universalIdentifier: 'amount-field',
  name: 'renamedAmount',
  type: FieldMetadataType.NUMBER,
  objectMetadataUniversalIdentifier: 'object',
  isActive: true,
} as FlatFieldMetadata;

const MAPS_WITH_FIELD = {
  ...POSITION_MAPS,
  flatFieldMetadataMaps: {
    ...POSITION_MAPS.flatFieldMetadataMaps,
    byUniversalIdentifier: { [renamedField.universalIdentifier]: renamedField },
  },
};

describe('tab position DTO', () => {
  it('prints the current name of a renamed field @custom', () => {
    const result = fromFlatPageLayoutTabToPageLayoutTabDto(
      TAB,
      MAPS_WITH_FIELD,
    );

    expect(result.position).toBe('renamedAmount');
    expect(result).not.toHaveProperty('positionFormula');
  });

  it('uses the fallback when a field was deleted @custom', () => {
    expect(
      fromFlatPageLayoutTabToPageLayoutTabDto(TAB, POSITION_MAPS).position,
    ).toBe(TAB.position);
  });

  it('returns a user number instead of the app formula @custom', () => {
    const result = fromFlatPageLayoutTabToPageLayoutTabDto(
      {
        ...TAB,
        overrides: { custom: { position: 12, positionFormula: null } },
      },
      MAPS_WITH_FIELD,
    );

    expect(result.position).toBe(12);
  });

  it('returns the user formula @custom', () => {
    const result = fromFlatPageLayoutTabToPageLayoutTabDto(
      {
        ...TAB,
        overrides: {
          custom: {
            position: 7,
            positionFormula: { type: 'LITERAL', value: 7 },
          },
        },
      },
      MAPS_WITH_FIELD,
    );

    expect(result.position).toBe('7');
  });

  it('treats an old numeric override as clearing the formula @custom', () => {
    const result = fromFlatPageLayoutTabToPageLayoutTabDto(
      {
        ...TAB,
        overrides: { custom: { position: 3 } },
      },
      MAPS_WITH_FIELD,
    );

    expect(result.position).toBe(3);
  });
});

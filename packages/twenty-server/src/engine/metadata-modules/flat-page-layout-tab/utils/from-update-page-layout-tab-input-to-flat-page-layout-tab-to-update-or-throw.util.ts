import { t } from '@lingui/core/macro';
import {
  extractAndSanitizeObjectStringFields,
  isDefined,
} from 'twenty-shared/utils';

import { FLAT_PAGE_LAYOUT_TAB_EDITABLE_PROPERTIES } from 'src/engine/metadata-modules/flat-page-layout-tab/constants/flat-page-layout-tab-editable-properties.constant';
import { findFlatEntityByIdInFlatEntityMaps } from 'src/engine/metadata-modules/flat-entity/utils/find-flat-entity-by-id-in-flat-entity-maps.util';
import { type FlatPageLayoutTabMaps } from 'src/engine/metadata-modules/flat-page-layout-tab/types/flat-page-layout-tab-maps.type';
import { type FlatPageLayoutTab } from 'src/engine/metadata-modules/flat-page-layout-tab/types/flat-page-layout-tab.type';
import { type UpdatePageLayoutTabInput } from 'src/engine/metadata-modules/page-layout-tab/dtos/inputs/update-page-layout-tab.input';
import {
  PageLayoutTabException,
  PageLayoutTabExceptionCode,
} from 'src/engine/metadata-modules/page-layout-tab/exceptions/page-layout-tab.exception';
import { isCallerOverridingEntity } from 'src/engine/metadata-modules/overrides/utils/is-caller-overriding-entity.util';
import { mergeUpdateInExistingRecord } from 'src/utils/merge-update-in-existing-record.util';
import { type PageLayoutTabPositionMaps } from 'src/engine/metadata-modules/page-layout-tab/utils/get-tab-position-fields.util';
import { resolvePageLayoutTabInputPosition } from 'src/engine/metadata-modules/page-layout-tab/utils/resolve-page-layout-tab-input-position.util';
import { getEffectivePageLayoutTabPosition } from 'src/engine/metadata-modules/page-layout-tab/utils/get-effective-page-layout-tab-position.util';
import { sanitizePageLayoutTabInput } from 'src/engine/metadata-modules/page-layout-tab/utils/sanitize-page-layout-tab-input.util';

export type UpdatePageLayoutTabInputWithId = {
  id: string;
  update: UpdatePageLayoutTabInput;
};

export const fromUpdatePageLayoutTabInputToFlatPageLayoutTabToUpdateOrThrow = ({
  updatePageLayoutTabInput: rawUpdatePageLayoutTabInput,
  flatPageLayoutTabMaps,
  callerApplicationUniversalIdentifier,
  workspaceCustomApplicationUniversalIdentifier,
  ...maps
}: {
  updatePageLayoutTabInput: UpdatePageLayoutTabInputWithId;
  flatPageLayoutTabMaps: FlatPageLayoutTabMaps;
  callerApplicationUniversalIdentifier: string;
  workspaceCustomApplicationUniversalIdentifier: string;
} & PageLayoutTabPositionMaps): FlatPageLayoutTab => {
  const { id: pageLayoutTabToUpdateId } = extractAndSanitizeObjectStringFields(
    rawUpdatePageLayoutTabInput,
    ['id'],
  );

  const existingFlatPageLayoutTabToUpdate = findFlatEntityByIdInFlatEntityMaps({
    flatEntityId: pageLayoutTabToUpdateId,
    flatEntityMaps: flatPageLayoutTabMaps,
  });

  if (!isDefined(existingFlatPageLayoutTabToUpdate)) {
    throw new PageLayoutTabException(
      t`Page layout tab to update not found`,
      PageLayoutTabExceptionCode.PAGE_LAYOUT_TAB_NOT_FOUND,
    );
  }

  const existingTab = existingFlatPageLayoutTabToUpdate;
  const { position, ...update } = rawUpdatePageLayoutTabInput.update;
  const editableProperties = {
    ...extractAndSanitizeObjectStringFields(update, [
      'title',
      'icon',
      'layoutMode',
    ]),
    ...(isDefined(position) &&
      resolvePageLayoutTabInputPosition({
        tab: { ...existingTab, position },
        pageLayout:
          maps.flatPageLayoutMaps.byUniversalIdentifier[
            existingTab.pageLayoutUniversalIdentifier
          ],
        maps,
        now: new Date().toISOString(),
        previousPositions: [
          getEffectivePageLayoutTabPosition(existingTab),
          existingTab,
        ],
      })),
  };

  const shouldOverride = isCallerOverridingEntity({
    callerApplicationUniversalIdentifier,
    entityApplicationUniversalIdentifier:
      existingFlatPageLayoutTabToUpdate.applicationUniversalIdentifier,
    workspaceCustomApplicationUniversalIdentifier,
    isSystemSideEffect: existingFlatPageLayoutTabToUpdate.isSystemSideEffect,
  });

  const { overrides, updatedEditableProperties } = sanitizePageLayoutTabInput({
    existingFlatEntity: existingFlatPageLayoutTabToUpdate,
    updatedEditableProperties: editableProperties,
    shouldOverride,
    callerApplicationUniversalIdentifier,
    workspaceCustomApplicationUniversalIdentifier,
  });

  return {
    ...mergeUpdateInExistingRecord({
      existing: existingFlatPageLayoutTabToUpdate,
      properties: [...FLAT_PAGE_LAYOUT_TAB_EDITABLE_PROPERTIES],
      update: updatedEditableProperties,
    }),
    overrides,
  } as FlatPageLayoutTab;
};

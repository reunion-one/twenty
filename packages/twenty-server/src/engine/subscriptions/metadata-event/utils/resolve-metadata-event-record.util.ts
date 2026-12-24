import { isNonEmptyString } from '@sniptt/guards';
import { TRANSLATABLE_PROPERTIES_BY_METADATA_NAME } from 'twenty-shared/i18n';
import { type AllMetadataName } from 'twenty-shared/metadata';

import { ALL_OVERRIDABLE_PROPERTIES_BY_METADATA_NAME } from 'src/engine/metadata-modules/overrides/constants/all-overridable-properties-by-metadata-name.constant';
import { type EffectiveEntityI18nContext } from 'src/engine/metadata-modules/overrides/types/effective-entity-i18n-context.type';
import { resolveEffectiveEntityPropertyByName } from 'src/engine/metadata-modules/overrides/utils/resolve-effective-entity-property.util';
import { readAuthoredOverrideProperty } from 'src/engine/metadata-modules/overrides/utils/read-authored-override-property.util';
import { isTranslatableMetadataName } from 'src/engine/subscriptions/metadata-event/utils/is-translatable-metadata-name.util';
import { type FlatPageLayoutTab } from 'src/engine/metadata-modules/flat-page-layout-tab/types/flat-page-layout-tab.type';
import { getEffectivePageLayoutTabPosition } from 'src/engine/metadata-modules/page-layout-tab/utils/get-effective-page-layout-tab-position.util';
import {
  getTabPositionFields,
  type PageLayoutTabPositionMaps,
} from 'src/engine/metadata-modules/page-layout-tab/utils/get-tab-position-fields.util';
import { printPositionFormula } from 'src/engine/metadata-modules/page-layout-tab/utils/print-position-formula.util';
import { findFlatEntityByIdInFlatEntityMaps } from 'src/engine/metadata-modules/flat-entity/utils/find-flat-entity-by-id-in-flat-entity-maps.util';

const TRANSLATIONS_OVERRIDE_KEY = 'translations';

export const resolveMetadataEventRecord = ({
  metadataName,
  record,
  i18nContext,
  pageLayoutTabPositionMaps,
}: {
  metadataName: string;
  record: Record<string, unknown>;
  i18nContext: EffectiveEntityI18nContext;
  pageLayoutTabPositionMaps?: PageLayoutTabPositionMaps;
}): Record<string, unknown> => {
  const { overrides, ...baseRecord } = record;

  const translatable = isTranslatableMetadataName(metadataName);
  const translatableProperties = new Set<string>(
    translatable ? TRANSLATABLE_PROPERTIES_BY_METADATA_NAME[metadataName] : [],
  );
  const overridableProperties: readonly string[] =
    ALL_OVERRIDABLE_PROPERTIES_BY_METADATA_NAME[
      metadataName as AllMetadataName
    ] ?? [];

  const resolved: Record<string, unknown> = { ...baseRecord };

  if (metadataName === 'pageLayoutTab') {
    const tab = record as FlatPageLayoutTab;
    const position = getEffectivePageLayoutTabPosition(tab, i18nContext);
    const pageLayout =
      pageLayoutTabPositionMaps &&
      findFlatEntityByIdInFlatEntityMaps({
        flatEntityId: tab.pageLayoutId,
        flatEntityMaps: pageLayoutTabPositionMaps.flatPageLayoutMaps,
      });

    delete resolved.positionFormula;
    resolved.position = printPositionFormula(
      position,
      pageLayout && pageLayoutTabPositionMaps
        ? getTabPositionFields(
            {
              ...position,
              pageLayoutUniversalIdentifier: pageLayout.universalIdentifier,
            },
            pageLayoutTabPositionMaps,
          )
        : [],
    );
  }

  // Non-translatable overridable properties may be numbers or booleans, so they bypass the resolver
  for (const property of overridableProperties) {
    if (
      property === TRANSLATIONS_OVERRIDE_KEY ||
      (metadataName === 'pageLayoutTab' &&
        (property === 'position' || property === 'positionFormula')) ||
      translatableProperties.has(property)
    ) {
      continue;
    }

    const overrideValue = readAuthoredOverrideProperty({
      metadataName: metadataName as AllMetadataName,
      overrides,
      path: [property],
      authorContext: i18nContext,
    });

    if (overrideValue !== undefined) {
      resolved[property] = overrideValue;
    }
  }

  if (!translatable) {
    return resolved;
  }

  for (const property of translatableProperties) {
    const effectiveValue = resolveEffectiveEntityPropertyByName({
      metadataName,
      baseValue: baseRecord[property],
      overrides,
      property,
      i18nContext,
    });

    if (isNonEmptyString(effectiveValue)) {
      resolved[property] = effectiveValue;
    }
  }

  return resolved;
};

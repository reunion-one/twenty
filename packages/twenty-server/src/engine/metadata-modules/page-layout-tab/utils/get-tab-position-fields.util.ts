import { isDefined } from 'twenty-shared/utils';

import { listDatabaseEventTriggerManifestConditionFields } from 'src/engine/core-modules/application/application-manifest/utils/list-database-event-trigger-manifest-condition-fields.util';
import { type FlatPageLayoutTab } from 'src/engine/metadata-modules/flat-page-layout-tab/types/flat-page-layout-tab.type';
import { type AllFlatEntityMaps } from 'src/engine/metadata-modules/flat-entity/types/all-flat-entity-maps.type';

export type PageLayoutTabPositionMaps = Pick<
  AllFlatEntityMaps,
  'flatPageLayoutMaps' | 'flatObjectMetadataMaps' | 'flatFieldMetadataMaps'
>;

export const getTabPositionFields = (
  tab: Pick<
    FlatPageLayoutTab,
    'pageLayoutUniversalIdentifier' | 'positionFormula'
  >,
  maps: PageLayoutTabPositionMaps,
) => {
  const objectUniversalIdentifier =
    maps.flatPageLayoutMaps.byUniversalIdentifier[
      tab.pageLayoutUniversalIdentifier
    ]?.objectMetadataUniversalIdentifier;

  if (
    !isDefined(tab.positionFormula) ||
    !isDefined(objectUniversalIdentifier)
  ) {
    return [];
  }

  return listDatabaseEventTriggerManifestConditionFields({
    objectUniversalIdentifier,
    lookup: {
      objectMaps: [maps.flatObjectMetadataMaps],
      fieldMaps: [maps.flatFieldMetadataMaps],
    },
  });
};

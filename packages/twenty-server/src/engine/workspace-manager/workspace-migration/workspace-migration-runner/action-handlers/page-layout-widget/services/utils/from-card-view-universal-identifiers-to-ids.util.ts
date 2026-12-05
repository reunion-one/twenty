import { isDefined } from 'twenty-shared/utils';

import { type MetadataFlatEntityMaps } from 'src/engine/metadata-modules/flat-entity/types/metadata-flat-entity-maps.type';
import { findFlatEntityByUniversalIdentifier } from 'src/engine/metadata-modules/flat-entity/utils/find-flat-entity-by-universal-identifier.util';

export const fromCardViewUniversalIdentifiersToIds = ({
  cardViewUniversalIdentifiers,
  flatViewMaps,
}: {
  cardViewUniversalIdentifiers: string[] | null | undefined;
  flatViewMaps: MetadataFlatEntityMaps<'view'>;
}): string[] | null | undefined =>
  cardViewUniversalIdentifiers
    ?.map(
      (universalIdentifier) =>
        findFlatEntityByUniversalIdentifier({
          flatEntityMaps: flatViewMaps,
          universalIdentifier,
        })?.id,
    )
    .filter(isDefined) ?? cardViewUniversalIdentifiers;

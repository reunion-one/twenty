import { isDefined } from 'twenty-shared/utils';

import {
  FlatEntityMapsException,
  FlatEntityMapsExceptionCode,
} from 'src/engine/metadata-modules/flat-entity/exceptions/flat-entity-maps.exception';

export const fromCardViewIdsToUniversalIdentifiers = ({
  cardViewIds,
  viewUniversalIdentifierById,
  shouldThrowOnMissingIdentifier,
}: {
  cardViewIds: string[] | null | undefined;
  viewUniversalIdentifierById: Partial<Record<string, string>>;
  shouldThrowOnMissingIdentifier: boolean;
}): string[] | null | undefined =>
  cardViewIds
    ?.map((viewId) => {
      const universalIdentifier = viewUniversalIdentifierById[viewId];

      if (!isDefined(universalIdentifier) && shouldThrowOnMissingIdentifier) {
        throw new FlatEntityMapsException(
          `View universal identifier not found for id: ${viewId}`,
          FlatEntityMapsExceptionCode.RELATION_UNIVERSAL_IDENTIFIER_NOT_FOUND,
        );
      }

      return universalIdentifier;
    })
    .filter(isDefined) ?? cardViewIds;

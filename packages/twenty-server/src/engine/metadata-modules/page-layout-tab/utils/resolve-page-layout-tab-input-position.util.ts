import { fastDeepEqual, isDefined } from 'twenty-shared/utils';

import { ApplicationException } from 'src/engine/core-modules/application/application.exception';
import { resolvePageLayoutTabPositionOrThrow } from 'src/engine/core-modules/application/application-manifest/utils/resolve-page-layout-tab-position-or-throw.util';
import { type FlatPageLayoutTab } from 'src/engine/metadata-modules/flat-page-layout-tab/types/flat-page-layout-tab.type';
import {
  PageLayoutTabException,
  PageLayoutTabExceptionCode,
} from 'src/engine/metadata-modules/page-layout-tab/exceptions/page-layout-tab.exception';
import { type PageLayoutTabPositionMaps } from 'src/engine/metadata-modules/page-layout-tab/utils/get-tab-position-fields.util';

export const resolvePageLayoutTabInputPosition = ({
  tab,
  pageLayout,
  maps,
  now,
  previousPositions = [],
}: {
  tab: Parameters<typeof resolvePageLayoutTabPositionOrThrow>[0]['tab'];
  pageLayout: Parameters<
    typeof resolvePageLayoutTabPositionOrThrow
  >[0]['pageLayout'];
  maps: Pick<
    PageLayoutTabPositionMaps,
    'flatObjectMetadataMaps' | 'flatFieldMetadataMaps'
  >;
  now: string;
  previousPositions?: Pick<FlatPageLayoutTab, 'position' | 'positionFormula'>[];
}): Pick<FlatPageLayoutTab, 'position' | 'positionFormula'> => {
  try {
    const resolved = resolvePageLayoutTabPositionOrThrow({
      tab,
      pageLayout,
      lookup: {
        objectMaps: [maps.flatObjectMetadataMaps],
        fieldMaps: [maps.flatFieldMetadataMaps],
      },
      now,
    });

    // Keep the stored fallback when the same formula is sent back, even if it reads now.
    const previous = isDefined(resolved.positionFormula)
      ? previousPositions.find(({ positionFormula }) =>
          fastDeepEqual(positionFormula, resolved.positionFormula),
        )
      : undefined;

    return isDefined(previous)
      ? {
          position: previous.position,
          positionFormula: previous.positionFormula,
        }
      : resolved;
  } catch (error) {
    if (error instanceof ApplicationException) {
      throw new PageLayoutTabException(
        error.message,
        PageLayoutTabExceptionCode.INVALID_PAGE_LAYOUT_TAB_DATA,
      );
    }

    throw error;
  }
};

import { sanitizeOverridableEntityInput } from 'src/engine/metadata-modules/overrides/utils/sanitize-overridable-entity-input.util';
import { type PageLayoutTabOverrides } from 'src/engine/metadata-modules/page-layout-tab/entities/page-layout-tab.entity';

export const sanitizePageLayoutTabInput = <
  TProperties extends Partial<PageLayoutTabOverrides> & Record<string, unknown>,
>(
  args: Omit<
    Parameters<
      typeof sanitizeOverridableEntityInput<
        'pageLayoutTab',
        TProperties,
        PageLayoutTabOverrides
      >
    >[0],
    'metadataName'
  >,
) => {
  const result = sanitizeOverridableEntityInput({
    ...args,
    metadataName: 'pageLayoutTab',
  });
  const entry = result.overrides?.[args.callerApplicationUniversalIdentifier];
  const { position, positionFormula } = args.updatedEditableProperties;

  if (
    args.shouldOverride &&
    position !== undefined &&
    positionFormula !== undefined &&
    entry &&
    (entry.position !== undefined || entry.positionFormula !== undefined)
  ) {
    // A later app update must leave both parts of the user's position intact.
    entry.position = position;
    entry.positionFormula = positionFormula;
  }

  return result;
};

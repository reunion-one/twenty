import { ValidateBy } from 'class-validator';

import { isPageLayoutTabPosition } from 'src/engine/metadata-modules/page-layout-tab/page-layout-tab-position.scalar';

export const IsPageLayoutTabPosition = () =>
  ValidateBy({
    name: 'isPageLayoutTabPosition',
    validator: {
      validate: isPageLayoutTabPosition,
      defaultMessage: () =>
        'Position must be a finite number or a non-blank formula',
    },
  });

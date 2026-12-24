import { type PageLayoutManifest } from 'twenty-shared/application';

import { type LooseEnumValues } from '@/sdk/define/common/types/loose-enum-values.type';
import { type ValidationResult } from '@/sdk/define/common/types/define-entity.type';
import { createValidationResult } from '@/sdk/define/common/utils/create-validation-result';
import { type PageLayoutConfig } from '@/sdk/define/page-layouts/page-layout-config';
import { validatePageLayoutWidget } from '@/sdk/define/page-layouts/validate-page-layout-widget';
import { resolvePageLayoutTabPosition } from '@/sdk/define/page-layouts/resolve-page-layout-tab-position';

export const definePageLayout = (
  config: LooseEnumValues<PageLayoutConfig>,
): ValidationResult<LooseEnumValues<PageLayoutManifest>> => {
  const errors: string[] = [];

  if (!config.universalIdentifier) {
    errors.push('PageLayout must have a universalIdentifier');
  }

  if (!config.name) {
    errors.push('PageLayout must have a name');
  }

  if (!config.type) {
    errors.push('PageLayout must have a type');
  }

  const { tabs: inputTabs, ...layout } = config;
  const tabs = inputTabs?.map((tab) => {
    if (!tab.universalIdentifier) {
      errors.push('PageLayoutTab must have a universalIdentifier');
    }
    if (!tab.title) {
      errors.push('PageLayoutTab must have a title');
    }

    for (const widget of tab.widgets ?? []) {
      errors.push(...validatePageLayoutWidget(widget));
    }
    return { ...tab, position: resolvePageLayoutTabPosition(tab, errors) };
  });

  return createValidationResult({
    config: { ...layout, ...(tabs && { tabs }) },
    errors,
  });
};

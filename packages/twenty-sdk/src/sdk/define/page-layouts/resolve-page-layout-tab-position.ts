import { type PageLayoutTabConfig } from '@/sdk/define/page-layouts/page-layout-tab-config';

export const resolvePageLayoutTabPosition = (
  tab: Pick<PageLayoutTabConfig, 'position' | 'title'>,
  errors: string[],
): number | string => {
  const position =
    typeof tab.position === 'object' ? tab.position.source : tab.position;

  if (typeof position === 'string' && position.trim() === '') {
    errors.push(
      `Page layout tab "${tab.title}" must have a non-blank position formula`,
    );
  }

  return position;
};

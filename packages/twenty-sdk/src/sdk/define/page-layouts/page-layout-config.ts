import { type PageLayoutManifest } from 'twenty-shared/application';

import { type PageLayoutTabConfig } from '@/sdk/define/page-layouts/page-layout-tab-config';

export type PageLayoutConfig = Omit<PageLayoutManifest, 'tabs'> & {
  tabs?: (Omit<PageLayoutTabConfig, 'pageLayoutUniversalIdentifier'> & {
    pageLayoutUniversalIdentifier?: string;
  })[];
};

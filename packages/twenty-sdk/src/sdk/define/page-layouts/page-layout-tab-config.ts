import { type PageLayoutTabManifest } from 'twenty-shared/application';

import { type RuleExpression } from '@/sdk/define/validation-rules/rule-expression';

export type PageLayoutTabConfig = Omit<
  PageLayoutTabManifest,
  'pageLayoutUniversalIdentifier' | 'position'
> & {
  position: PageLayoutTabManifest['position'] | RuleExpression;
  pageLayoutUniversalIdentifier: string;
};

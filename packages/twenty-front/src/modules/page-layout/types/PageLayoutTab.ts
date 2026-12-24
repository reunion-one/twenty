import { type PageLayoutWidget } from '@/page-layout/types/PageLayoutWidget';
import { type PageLayoutTab as PageLayoutTabGenerated } from '~/generated-metadata/graphql';

export type PageLayoutTab = Omit<
  PageLayoutTabGenerated,
  'widgets' | 'position'
> & {
  position: number;
  positionFormula?: string | null;
  widgets: PageLayoutWidget[];
};

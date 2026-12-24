import { type PageLayoutTab } from '~/generated-metadata/graphql';

export type FlatPageLayoutTab = Omit<PageLayoutTab, 'widgets'>;

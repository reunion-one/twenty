import { type EnrichedObjectMetadataItem } from '@/object-metadata/types/EnrichedObjectMetadataItem';
import { type PageLayout } from '@/page-layout/types/PageLayout';
import { type PageLayoutTab } from '@/page-layout/types/PageLayoutTab';
import { sortTabsByPosition } from '@/page-layout/utils/sortTabsByPosition';
import { splitPageLayoutTabPosition } from '@/page-layout/utils/splitPageLayoutTabPosition';
import { buildValidationRuleFieldDescriptors } from '@/validation-rules/utils/buildValidationRuleFieldDescriptors';
import { isDefined } from 'twenty-shared/utils';
import {
  type PageLayout as PageLayoutGenerated,
  type PageLayoutTab as PageLayoutTabGenerated,
} from '~/generated-metadata/graphql';

type PageLayoutWithRawTabPositions = Omit<PageLayoutGenerated, 'tabs'> & {
  tabs?:
    | (Omit<PageLayoutTabGenerated, 'widgets'> & {
        widgets?: PageLayoutTab['widgets'] | null;
      })[]
    | null;
};

export const transformPageLayout = (
  pageLayout: PageLayoutWithRawTabPositions,
  objectMetadataItems: EnrichedObjectMetadataItem[],
): PageLayout => {
  const tabs = pageLayout.tabs ?? [];
  const objectMetadataItem = tabs.some(
    ({ position }) => typeof position === 'string',
  )
    ? objectMetadataItems.find(({ id }) => id === pageLayout.objectMetadataId)
    : undefined;
  const fields = isDefined(objectMetadataItem)
    ? buildValidationRuleFieldDescriptors({
        objectMetadataItem,
        objectMetadataItems,
      })
    : [];
  const now = new Date().toISOString();

  return {
    ...pageLayout,
    tabs: sortTabsByPosition(
      tabs.map((tab) => ({
        ...tab,
        ...splitPageLayoutTabPosition(tab.position, fields, now),
        widgets: tab.widgets ?? [],
      })),
    ),
  };
};

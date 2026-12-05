import { type PageLayoutWidget } from '@/page-layout/types/PageLayoutWidget';
import { buildDraftPageLayoutWidget } from '@/page-layout/utils/buildDraftPageLayoutWidget';
import { t } from '@lingui/core/macro';
import {
  PageLayoutTabLayoutMode,
  WidgetConfigurationType,
  WidgetType,
} from '~/generated-metadata/graphql';

export const createDefaultFieldsGroupFromRelationWidget = ({
  id,
  pageLayoutTabId,
  objectMetadataId,
  positionIndex,
}: {
  id: string;
  pageLayoutTabId: string;
  objectMetadataId: string;
  positionIndex: number;
}): PageLayoutWidget =>
  buildDraftPageLayoutWidget({
    id,
    pageLayoutTabId,
    title: t`Fields group from relation`,
    type: WidgetType.FIELDS_GROUP_FROM_RELATION,
    configuration: {
      __typename: 'FieldsGroupFromRelationConfiguration',
      configurationType: WidgetConfigurationType.FIELDS_GROUP_FROM_RELATION,
      viewId: null,
      relationFieldMetadataId: '',
      isReadOnly: false,
      newFieldDefaultVisibility: true,
    },
    position: {
      layoutMode: PageLayoutTabLayoutMode.VERTICAL_LIST,
      index: positionIndex,
    },
    objectMetadataId,
  });

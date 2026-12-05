import { PageLayoutComponentInstanceContext } from '@/page-layout/states/contexts/PageLayoutComponentInstanceContext';
import { type FieldsWidgetEditorMode } from '@/page-layout/widgets/fields/types/FieldsWidgetEditorMode';
import {
  type FieldsWidgetGroup,
  type FieldsWidgetGroupField,
} from '@/page-layout/widgets/fields/types/FieldsWidgetGroup';
import { createAtomComponentState } from '@/ui/utilities/state/jotai/utils/createAtomComponentState';

// Pending views need an object identity before they exist in the metadata store.
export const cardFieldsViewObjectMetadataIdsComponentState =
  createAtomComponentState<Record<string, string>>({
    key: 'cardFieldsViewObjectMetadataIdsComponentState',
    defaultValue: {},
    componentInstanceContext: PageLayoutComponentInstanceContext,
  });

export const cardFieldsTargetObjectIdComponentState = createAtomComponentState<
  string | null
>({
  key: 'cardFieldsTargetObjectIdComponentState',
  defaultValue: null,
  componentInstanceContext: PageLayoutComponentInstanceContext,
});

export const cardFieldsDraftBaselineComponentState = createAtomComponentState<
  Record<
    string,
    {
      groups: FieldsWidgetGroup[];
      ungroupedFields: FieldsWidgetGroupField[];
      editorMode: FieldsWidgetEditorMode;
    }
  >
>({
  key: 'cardFieldsDraftBaselineComponentState',
  defaultValue: {},
  componentInstanceContext: PageLayoutComponentInstanceContext,
});

import { useObjectMetadataItems } from '@/object-metadata/hooks/useObjectMetadataItems';
import { type EnrichedObjectMetadataItem } from '@/object-metadata/types/EnrichedObjectMetadataItem';
import { isFieldCellSupported } from '@/object-record/utils/isFieldCellSupported';
import { fieldsWidgetEditorModeDraftComponentState } from '@/page-layout/states/fieldsWidgetEditorModeDraftComponentState';
import { fieldsWidgetGroupsDraftComponentState } from '@/page-layout/states/fieldsWidgetGroupsDraftComponentState';
import { fieldsWidgetUngroupedFieldsDraftComponentState } from '@/page-layout/states/fieldsWidgetUngroupedFieldsDraftComponentState';
import { useAtomComponentStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';
import { viewsSelector } from '@/views/states/selectors/viewsSelector';
import { FieldMetadataType } from 'twenty-shared/types';
import { isDefined } from 'twenty-shared/utils';

export const useCardFieldsVisibleFieldCounts = ({
  pageLayoutId,
  targetObjects,
  cardFieldsViews,
}: {
  pageLayoutId: string;
  targetObjects: EnrichedObjectMetadataItem[];
  cardFieldsViews: { id: string; objectMetadataId: string | undefined }[];
}): Record<string, number> => {
  const { objectMetadataItems } = useObjectMetadataItems();
  const views = useAtomStateValue(viewsSelector);
  const fieldsWidgetEditorModeDraft = useAtomComponentStateValue(
    fieldsWidgetEditorModeDraftComponentState,
    pageLayoutId,
  );
  const fieldsWidgetGroupsDraft = useAtomComponentStateValue(
    fieldsWidgetGroupsDraftComponentState,
    pageLayoutId,
  );
  const fieldsWidgetUngroupedFieldsDraft = useAtomComponentStateValue(
    fieldsWidgetUngroupedFieldsDraftComponentState,
    pageLayoutId,
  );

  return Object.fromEntries(
    targetObjects.map((object) => {
      const viewId = cardFieldsViews.find(
        (view) => view.objectMetadataId === object.id,
      )?.id;

      if (!isDefined(viewId)) {
        return [
          object.id,
          object.readableFields.filter(
            (field) =>
              field.id !== object.labelIdentifierFieldMetadataId &&
              field.name !== 'createdAt' &&
              field.name !== 'deletedAt' &&
              field.type !== FieldMetadataType.RELATION &&
              field.type !== FieldMetadataType.MORPH_RELATION &&
              isFieldCellSupported(field, objectMetadataItems),
          ).length,
        ];
      }

      if (
        fieldsWidgetEditorModeDraft[viewId] === 'ungrouped' &&
        isDefined(fieldsWidgetUngroupedFieldsDraft[viewId])
      ) {
        return [
          object.id,
          fieldsWidgetUngroupedFieldsDraft[viewId].filter(
            (field) => field.isVisible,
          ).length,
        ];
      }

      if (
        isDefined(fieldsWidgetGroupsDraft[viewId]) &&
        fieldsWidgetGroupsDraft[viewId].length > 0
      ) {
        return [
          object.id,
          fieldsWidgetGroupsDraft[viewId]
            .filter((group) => group.isVisible)
            .flatMap((group) => group.fields)
            .filter((field) => field.isVisible).length,
        ];
      }

      const view = views.find((view) => view.id === viewId);
      const fields = view?.viewFieldGroups?.length
        ? view.viewFieldGroups
            .filter((group) => group.isVisible)
            .flatMap((group) => group.viewFields ?? [])
        : (view?.viewFields ?? []);

      return [
        object.id,
        fields.filter(
          (field) =>
            field.isVisible &&
            object.readableFields.some(
              (metadata) =>
                metadata.id === field.fieldMetadataId && metadata.isActive,
            ),
        ).length,
      ];
    }),
  );
};

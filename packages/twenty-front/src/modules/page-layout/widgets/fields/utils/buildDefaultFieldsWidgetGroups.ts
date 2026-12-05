import { t } from '@lingui/core/macro';
import { type FieldMetadataItem } from '@/object-metadata/types/FieldMetadataItem';
import { getIsMetadataItemCustom } from '@/object-metadata/utils/getIsMetadataItemCustom';
import { type FieldsWidgetGroup } from '@/page-layout/widgets/fields/types/FieldsWidgetGroup';
import { FieldMetadataType } from 'twenty-shared/types';
import { isFieldMetadataEligibleForFieldsWidget } from 'twenty-shared/utils';
import { v4 as uuidv4 } from 'uuid';

export const buildDefaultFieldsWidgetGroups = ({
  fields,
  shouldIncludeLabelIdentifierField = false,
  labelIdentifierFieldMetadataItemId,
  workspaceCustomApplicationId,
}: {
  fields: FieldMetadataItem[];
  shouldIncludeLabelIdentifierField?: boolean;
  labelIdentifierFieldMetadataItemId: string | undefined;
  workspaceCustomApplicationId?: string | null;
}): FieldsWidgetGroup[] => {
  const eligibleFields = fields.filter(
    (field) =>
      field.isActive &&
      isFieldMetadataEligibleForFieldsWidget({
        shouldIncludeLabelIdentifierField,
        fieldName: field.name,
        fieldType: field.type,
        isLabelIdentifierField: field.id === labelIdentifierFieldMetadataItemId,
      }),
  );

  const isTitleField = (field: FieldMetadataItem) =>
    shouldIncludeLabelIdentifierField &&
    field.id === labelIdentifierFieldMetadataItemId;
  eligibleFields.sort(
    (left, right) => Number(isTitleField(right)) - Number(isTitleField(left)),
  );
  const nonCustomFields = eligibleFields.filter(
    (field) =>
      isTitleField(field) ||
      !getIsMetadataItemCustom(field, workspaceCustomApplicationId),
  );
  const customFields = eligibleFields.filter(
    (field) =>
      !isTitleField(field) &&
      getIsMetadataItemCustom(field, workspaceCustomApplicationId),
  );

  const isFieldVisible = (fieldType: FieldMetadataType) =>
    fieldType !== FieldMetadataType.RELATION &&
    fieldType !== FieldMetadataType.MORPH_RELATION;

  const groups: FieldsWidgetGroup[] = [];
  let globalIndex = 0;

  if (nonCustomFields.length > 0) {
    groups.push({
      id: uuidv4(),
      name: t`General`,
      position: 0,
      isVisible: true,
      fields: nonCustomFields.map((field, index) => ({
        fieldMetadataItem: field,
        position: index,
        isVisible: isTitleField(field) || isFieldVisible(field.type),
        globalIndex: globalIndex++,
      })),
    });
  }

  if (customFields.length > 0) {
    groups.push({
      id: uuidv4(),
      name: t`Other`,
      position: 1,
      isVisible: true,
      fields: customFields.map((field, index) => ({
        fieldMetadataItem: field,
        position: index,
        isVisible: isTitleField(field) || isFieldVisible(field.type),
        globalIndex: globalIndex++,
      })),
    });
  }

  return groups;
};

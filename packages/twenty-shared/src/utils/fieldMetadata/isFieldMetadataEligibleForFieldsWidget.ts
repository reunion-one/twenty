import { FieldMetadataType } from '@/types';

export const isFieldMetadataEligibleForFieldsWidget = ({
  fieldName,
  fieldType,
  isLabelIdentifierField,
  shouldIncludeLabelIdentifierField = false,
}: {
  fieldName: string;
  fieldType: FieldMetadataType;
  isLabelIdentifierField: boolean;
  shouldIncludeLabelIdentifierField?: boolean;
}): boolean => {
  if (fieldName === 'deletedAt') {
    return false;
  }

  if (fieldType === FieldMetadataType.TS_VECTOR) {
    return false;
  }

  if (fieldType === FieldMetadataType.POSITION) {
    return false;
  }

  if (fieldName === 'id' && !isLabelIdentifierField) {
    return false;
  }

  if (isLabelIdentifierField && !shouldIncludeLabelIdentifierField) {
    return false;
  }

  return true;
};

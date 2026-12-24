import { FieldMetadataType } from '@/types/FieldMetadataType';
import { type ValidationRuleFieldDescriptor } from '@/types/ValidationRuleFieldDescriptor';

export const PAGE_LAYOUT_TAB_POSITION_FIELDS: ValidationRuleFieldDescriptor[] =
  ['currentDevice', 'currentRole'].map((name) => ({
    name,
    type: FieldMetadataType.TEXT,
    universalIdentifier: name,
  }));

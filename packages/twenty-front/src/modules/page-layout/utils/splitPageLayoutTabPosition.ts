import { PAGE_LAYOUT_TAB_POSITION_FIELDS } from 'twenty-shared/application';
import { type ValidationRuleFieldDescriptor } from 'twenty-shared/types';
import { createExpressionEvaluator } from 'twenty-shared/utils';

export const splitPageLayoutTabPosition = (
  position: number | string,
  fields: ValidationRuleFieldDescriptor[],
  now: string,
): { position: number; positionFormula: string | null } => {
  if (typeof position === 'number') {
    return { position, positionFormula: null };
  }

  const extraFields = PAGE_LAYOUT_TAB_POSITION_FIELDS.filter(
    (extraField) => !fields.some((field) => field.name === extraField.name),
  );
  const result = createExpressionEvaluator({
    expression: position,
    fields: [...fields, ...extraFields],
  })({
    record: Object.fromEntries(extraFields.map(({ name }) => [name, ''])),
    now,
  });

  return {
    position:
      result.status === 'evaluated' &&
      typeof result.value === 'number' &&
      Number.isFinite(result.value)
        ? result.value
        : 0,
    positionFormula: position,
  };
};

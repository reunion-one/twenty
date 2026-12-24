import { type PageLayoutTab } from '@/page-layout/types/PageLayoutTab';
import { PAGE_LAYOUT_TAB_POSITION_FIELDS } from 'twenty-shared/application';
import { type ValidationRuleFieldDescriptor } from 'twenty-shared/types';
import {
  compileExpression,
  createExpressionEvaluator,
  isDefined,
  isValidationRulePreviousValuePath,
  parseValidationRuleExpression,
} from 'twenty-shared/utils';

export const computePageLayoutTabPositions = ({
  tabs,
  record,
  fields: recordFields,
  device,
  roleUniversalIdentifier,
  now,
}: {
  tabs: Pick<PageLayoutTab, 'id' | 'positionFormula'>[];
  record: Record<string, unknown>;
  fields: ValidationRuleFieldDescriptor[];
  device: 'MOBILE' | 'DESKTOP';
  roleUniversalIdentifier: string | null;
  now: string;
}): Map<string, number> => {
  const extraFields = PAGE_LAYOUT_TAB_POSITION_FIELDS.filter(
    (extraField) =>
      !recordFields.some((field) => field.name === extraField.name),
  );
  const fields = [...recordFields, ...extraFields];
  const extraValues: Record<string, string> = {
    currentDevice: device,
    currentRole: roleUniversalIdentifier ?? '',
  };
  const values = {
    ...Object.fromEntries(
      extraFields.map(({ name }) => [name, extraValues[name]]),
    ),
    ...record,
  };
  const positionByTabId = new Map<string, number>();

  for (const tab of tabs) {
    const { positionFormula } = tab;

    if (!isDefined(positionFormula)) {
      continue;
    }

    const compilation = compileExpression({
      expression: positionFormula,
      fields,
    });

    if (
      !compilation.isValid ||
      Object.keys(compilation.bindings).some(isValidationRulePreviousValuePath)
    ) {
      continue;
    }

    // Bindings collapse composite parts to their parent field.
    const hasUnavailableField = parseValidationRuleExpression(positionFormula)
      .variables({ withMembers: true })
      .filter((path) => Object.hasOwn(compilation.bindings, path.split('.')[0]))
      .some(
        (path) =>
          path
            .split('.')
            .reduce<unknown>(
              (parent, key) =>
                parent === null
                  ? null
                  : typeof parent === 'object' && Object.hasOwn(parent, key)
                    ? (parent as Record<string, unknown>)[key]
                    : undefined,
              values,
            ) === undefined,
      );

    if (hasUnavailableField) {
      continue;
    }

    const result = createExpressionEvaluator({
      expression: positionFormula,
      fields,
    })({ record: values, now });

    if (
      result.status === 'evaluated' &&
      typeof result.value === 'number' &&
      Number.isFinite(result.value)
    ) {
      positionByTabId.set(tab.id, result.value);
    }
  }

  return positionByTabId;
};

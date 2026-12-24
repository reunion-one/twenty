import { PAGE_LAYOUT_TAB_POSITION_FIELDS } from 'twenty-shared/application';
import {
  parseStoredExpressionTree,
  printExpressionNode,
} from 'twenty-shared/expression';
import { type ValidationRuleFieldDescriptor } from 'twenty-shared/types';
import {
  buildExpressionFieldPrinter,
  isDefined,
  listExpressionFieldNodes,
} from 'twenty-shared/utils';

import { type FlatPageLayoutTab } from 'src/engine/metadata-modules/flat-page-layout-tab/types/flat-page-layout-tab.type';

export const printPositionFormula = (
  flatPageLayoutTab: Pick<FlatPageLayoutTab, 'position' | 'positionFormula'>,
  objectFields: ValidationRuleFieldDescriptor[],
): number | string => {
  const node = parseStoredExpressionTree({
    tree: flatPageLayoutTab.positionFormula,
  });

  if (!isDefined(node)) {
    return flatPageLayoutTab.position;
  }

  const fields = [
    ...objectFields,
    ...PAGE_LAYOUT_TAB_POSITION_FIELDS.filter(
      (extraField) =>
        !objectFields.some((field) => field.name === extraField.name),
    ),
  ];
  const hasMissingField = listExpressionFieldNodes(node).some(
    ({ fieldUniversalIdentifier, relationFieldUniversalIdentifier }) =>
      !fields.some((field) =>
        isDefined(relationFieldUniversalIdentifier)
          ? field.universalIdentifier === relationFieldUniversalIdentifier &&
            field.relationTargetFields?.some(
              (targetField) =>
                targetField.universalIdentifier === fieldUniversalIdentifier,
            )
          : field.universalIdentifier === fieldUniversalIdentifier,
      ),
  );

  return hasMissingField
    ? flatPageLayoutTab.position
    : printExpressionNode({
        node,
        printField: buildExpressionFieldPrinter({ fields }),
      });
};

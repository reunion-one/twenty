import {
  type PageLayoutTabManifest,
  PAGE_LAYOUT_TAB_POSITION_FIELDS,
} from 'twenty-shared/application';
import { FieldMetadataType, PageLayoutType } from 'twenty-shared/types';
import {
  compileExpression,
  createExpressionEvaluator,
  isDefined,
  listExpressionFieldNodes,
} from 'twenty-shared/utils';

import { type DatabaseEventTriggerManifestLookup } from 'src/engine/core-modules/application/application-manifest/types/database-event-trigger-manifest-lookup.type';
import { listDatabaseEventTriggerManifestConditionFields } from 'src/engine/core-modules/application/application-manifest/utils/list-database-event-trigger-manifest-condition-fields.util';
import {
  ApplicationException,
  ApplicationExceptionCode,
} from 'src/engine/core-modules/application/application.exception';
import { buildFormulaSqlReferenceResolverFromDescriptors } from 'src/engine/metadata-modules/formula-field/utils/build-formula-sql-reference-resolver-from-descriptors.util';
import { compileFormulaFieldToSql } from 'src/engine/metadata-modules/formula-field/utils/compile-formula-field-to-sql.util';
import { compileValidationRuleTree } from 'src/engine/metadata-modules/validation-rule/utils/compile-validation-rule-tree.util';
import { type UniversalFlatPageLayout } from 'src/engine/workspace-manager/workspace-migration/universal-flat-entity/types/universal-flat-page-layout.type';
import { type UniversalFlatPageLayoutTab } from 'src/engine/workspace-manager/workspace-migration/universal-flat-entity/types/universal-flat-page-layout-tab.type';

export const resolvePageLayoutTabPositionOrThrow = ({
  tab,
  pageLayout,
  lookup,
  now,
}: {
  tab: Pick<
    PageLayoutTabManifest,
    'title' | 'position' | 'universalIdentifier'
  >;
  pageLayout:
    | Pick<
        UniversalFlatPageLayout,
        'type' | 'objectMetadataUniversalIdentifier'
      >
    | undefined;
  lookup: DatabaseEventTriggerManifestLookup;
  now: string;
}): Pick<UniversalFlatPageLayoutTab, 'position' | 'positionFormula'> => {
  const { position } = tab;

  if (typeof position === 'number') {
    return { position, positionFormula: null };
  }

  const invalidPosition = (reason: string) =>
    new ApplicationException(
      `Page layout tab "${tab.title}" (${tab.universalIdentifier}): ${reason}`,
      ApplicationExceptionCode.INVALID_INPUT,
    );

  if (
    pageLayout?.type !== PageLayoutType.RECORD_PAGE ||
    !isDefined(pageLayout.objectMetadataUniversalIdentifier)
  ) {
    throw invalidPosition(
      'a position formula requires a record page with an object',
    );
  }

  const objectFields = listDatabaseEventTriggerManifestConditionFields({
    lookup,
    objectUniversalIdentifier: pageLayout.objectMetadataUniversalIdentifier,
  });
  const extraFields = PAGE_LAYOUT_TAB_POSITION_FIELDS.filter(
    (extraField) =>
      !objectFields.some((field) => field.name === extraField.name),
  );
  const fields = [...objectFields, ...extraFields];
  const validation = compileExpression({ expression: position, fields });

  if (!validation.isValid) {
    throw invalidPosition(validation.errorMessage);
  }

  const compilation = compileValidationRuleTree({
    expression: position,
    fields,
    isParseOnly: true,
  });

  if (!compilation.isValid) {
    throw invalidPosition(compilation.errorMessage);
  }

  if (
    listExpressionFieldNodes(compilation.tree).some(
      (field) => field.isPreviousValue,
    )
  ) {
    throw invalidPosition('a position formula cannot read previous values');
  }

  const typeCheck = compileFormulaFieldToSql({
    fieldMetadataType: FieldMetadataType.NUMBER,
    expression: position,
    selectEnumSqlType: 'text',
    resolveReference: buildFormulaSqlReferenceResolverFromDescriptors({
      fields,
    }),
  });

  if (!typeCheck.isValid) {
    throw invalidPosition(typeCheck.errorMessage);
  }

  const evaluation = createExpressionEvaluator({
    expression: position,
    fields,
  })({
    record: Object.fromEntries(extraFields.map(({ name }) => [name, ''])),
    now,
  });

  if (
    evaluation.status !== 'evaluated' ||
    typeof evaluation.value !== 'number' ||
    !Number.isFinite(evaluation.value)
  ) {
    throw invalidPosition(
      'a position formula must return a finite number on an empty record',
    );
  }

  return { position: evaluation.value, positionFormula: compilation.tree };
};

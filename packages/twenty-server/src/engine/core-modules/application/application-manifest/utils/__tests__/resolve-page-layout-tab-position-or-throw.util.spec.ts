import { parseStoredExpressionTree } from 'twenty-shared/expression';
import { listExpressionFieldNodes } from 'twenty-shared/utils';
import { FieldMetadataType, PageLayoutType } from 'twenty-shared/types';

import { type DatabaseEventTriggerManifestLookup } from 'src/engine/core-modules/application/application-manifest/types/database-event-trigger-manifest-lookup.type';
import { resolvePageLayoutTabPositionOrThrow } from 'src/engine/core-modules/application/application-manifest/utils/resolve-page-layout-tab-position-or-throw.util';
import { ApplicationExceptionCode } from 'src/engine/core-modules/application/application.exception';

const OBJECT_IDENTIFIER = 'object';
const FIELD_IDENTIFIER = 'status-field';
const RECORD_PAGE = {
  type: PageLayoutType.RECORD_PAGE,
  objectMetadataUniversalIdentifier: OBJECT_IDENTIFIER,
};
const LOOKUP: DatabaseEventTriggerManifestLookup = {
  objectMaps: [],
  fieldMaps: [
    {
      byUniversalIdentifier: Object.fromEntries(
        (
          [
            [FIELD_IDENTIFIER, 'status', FieldMetadataType.TEXT],
            ['amount-field', 'amount', FieldMetadataType.NUMBER],
            ['urgent-field', 'isUrgent', FieldMetadataType.BOOLEAN],
            ['date-field', 'closedOn', FieldMetadataType.DATE],
          ] as const
        ).map(([universalIdentifier, name, type]) => [
          universalIdentifier,
          {
            universalIdentifier,
            name,
            type,
            objectMetadataUniversalIdentifier: OBJECT_IDENTIFIER,
            universalSettings: null,
            relationTargetObjectMetadataUniversalIdentifier: null,
            isActive: true,
          },
        ]),
      ),
    },
  ],
};

const resolvePosition = (
  position: number | string,
  pageLayout: Parameters<
    typeof resolvePageLayoutTabPositionOrThrow
  >[0]['pageLayout'] = RECORD_PAGE,
) =>
  resolvePageLayoutTabPositionOrThrow({
    tab: { title: 'Closure', universalIdentifier: 'closure-tab', position },
    pageLayout,
    lookup: LOOKUP,
    now: '2026-12-24T00:00:00.000Z',
  });

describe('@custom tab position sync', () => {
  it('binds fields and evaluates a nested if on an empty record', () => {
    const { position, positionFormula } = resolvePosition(
      'if(status == "CLOSED", 5, if(currentDevice != "" or currentRole != "", 10, 50))',
    );
    const tree = parseStoredExpressionTree({ tree: positionFormula });

    expect(position).toBe(50);
    expect(
      tree &&
        listExpressionFieldNodes(tree).map(
          (field) => field.fieldUniversalIdentifier,
        ),
    ).toEqual([FIELD_IDENTIFIER, 'currentDevice', 'currentRole']);
  });

  it.each([
    ['invalid syntax', 'if('],
    ['unknown names', 'if(missing, 1, 2)'],
    ['previous values', 'if(previous.status == "CLOSED", 1, 2)'],
    ['aggregates', 'count(status)'],
    ['a non-number', '"first"'],
    ['a non-finite number', '1 / 0'],
  ])('refuses %s', (_, expression) => {
    expect(() => resolvePosition(expression)).toThrow(
      expect.objectContaining({
        code: ApplicationExceptionCode.INVALID_INPUT,
        message: expect.stringContaining('Closure'),
      }),
    );
  });

  it.each([
    ['if(status == "CLOSED", "first", 50)', /text/i],
    ['status', /text/i],
    ['isUrgent', /true or false/i],
    ['closedOn', /date/i],
    ['amount * 10', 0],
    ['if(isUrgent, 5, amount)', /finite number on an empty record/],
    ['if(isUrgent, 5, amount * 1)', 0],
  ] as const)('checks the result type of %s', (expression, expected) => {
    if (typeof expected === 'number') {
      expect(resolvePosition(expression)).toMatchObject({ position: expected });

      return;
    }

    expect(() => resolvePosition(expression)).toThrow(
      expect.objectContaining({
        code: ApplicationExceptionCode.INVALID_INPUT,
        message: expect.stringMatching(
          new RegExp(`Closure.*${expected.source}`, expected.flags),
        ),
      }),
    );
  });

  it.each([
    [
      'a non-record layout',
      { ...RECORD_PAGE, type: PageLayoutType.STANDALONE_PAGE },
    ],
    [
      'a layout without an object',
      { ...RECORD_PAGE, objectMetadataUniversalIdentifier: null },
    ],
  ] as const)('refuses a formula on %s', (_, pageLayout) => {
    expect(() => resolvePosition('5', pageLayout)).toThrow(
      expect.objectContaining({
        code: ApplicationExceptionCode.INVALID_INPUT,
        message: expect.stringContaining('Closure'),
      }),
    );
  });

  it('keeps a numeric position without storing a formula', () => {
    expect(resolvePosition(5)).toEqual({ position: 5, positionFormula: null });
  });
});

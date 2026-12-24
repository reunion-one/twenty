import { validateSync } from 'class-validator';
import { Kind } from 'graphql';

import { ValidationError } from 'src/engine/core-modules/graphql/utils/graphql-errors.util';
import { PageLayoutTabPositionScalarType } from 'src/engine/metadata-modules/page-layout-tab/page-layout-tab-position.scalar';

import { CreatePageLayoutTabInput } from 'src/engine/metadata-modules/page-layout-tab/dtos/inputs/create-page-layout-tab.input';

import { UpdatePageLayoutTabInput } from 'src/engine/metadata-modules/page-layout-tab/dtos/inputs/update-page-layout-tab.input';

import { UpdatePageLayoutTabWithWidgetsInput } from 'src/engine/metadata-modules/page-layout-tab/dtos/inputs/update-page-layout-tab-with-widgets.input';

describe('PageLayoutTabPosition', () => {
  it('accepts finite numbers including negative literals @custom', () => {
    expect(PageLayoutTabPositionScalarType.serialize(-3.5)).toBe(-3.5);
    expect(PageLayoutTabPositionScalarType.parseValue(0)).toBe(0);
    expect(
      PageLayoutTabPositionScalarType.parseLiteral({
        kind: Kind.FLOAT,
        value: '-3.5',
      }),
    ).toBe(-3.5);
    expect(
      PageLayoutTabPositionScalarType.parseLiteral({
        kind: Kind.INT,
        value: '-3',
      }),
    ).toBe(-3);
  });

  it('accepts formula text @custom', () => {
    const formula = 'if(status == "CLOSED", 5, 50)';

    expect(PageLayoutTabPositionScalarType.serialize(formula)).toBe(formula);
    expect(PageLayoutTabPositionScalarType.parseValue(formula)).toBe(formula);
    expect(
      PageLayoutTabPositionScalarType.parseLiteral({
        kind: Kind.STRING,
        value: formula,
      }),
    ).toBe(formula);
  });

  it('refuses blank text, non-finite numbers and values of other types @custom', () => {
    for (const value of [
      ' ',
      '',
      NaN,
      Infinity,
      true,
      null,
      undefined,
      {},
      [],
    ]) {
      expect(() => PageLayoutTabPositionScalarType.serialize(value)).toThrow(
        ValidationError,
      );
      expect(() => PageLayoutTabPositionScalarType.parseValue(value)).toThrow(
        ValidationError,
      );
    }
    expect(() =>
      PageLayoutTabPositionScalarType.parseLiteral({
        kind: Kind.STRING,
        value: ' ',
      }),
    ).toThrow(ValidationError);
    expect(() =>
      PageLayoutTabPositionScalarType.parseLiteral({
        kind: Kind.FLOAT,
        value: '1e999',
      }),
    ).toThrow(ValidationError);
    expect(() =>
      PageLayoutTabPositionScalarType.parseLiteral({
        kind: Kind.BOOLEAN,
        value: false,
      }),
    ).toThrow(ValidationError);
  });
});

it('validates the same position values on mutation inputs without GraphQL coercion @custom', () => {
  for (const Input of [
    CreatePageLayoutTabInput,
    UpdatePageLayoutTabInput,
    UpdatePageLayoutTabWithWidgetsInput,
  ]) {
    const positionErrors = (position: unknown) =>
      validateSync(Object.assign(new Input(), { position })).filter(
        ({ property }) => property === 'position',
      );

    expect(positionErrors(-3)).toHaveLength(0);
    expect(positionErrors('5 + 10')).toHaveLength(0);
    expect(positionErrors(' ')).not.toHaveLength(0);
    expect(positionErrors(Infinity)).not.toHaveLength(0);
    expect(positionErrors({})).not.toHaveLength(0);
  }
});

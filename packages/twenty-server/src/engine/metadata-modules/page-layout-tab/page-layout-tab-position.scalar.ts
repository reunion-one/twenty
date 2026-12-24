import { GraphQLScalarType, Kind } from 'graphql';

import { ValidationError } from 'src/engine/core-modules/graphql/utils/graphql-errors.util';

export type PageLayoutTabPosition = number | string;

export const isPageLayoutTabPosition = (
  value: unknown,
): value is PageLayoutTabPosition =>
  (typeof value === 'number' && Number.isFinite(value)) ||
  (typeof value === 'string' && value.trim().length > 0);

const checkPosition = (value: unknown): PageLayoutTabPosition => {
  if (!isPageLayoutTabPosition(value)) {
    throw new ValidationError(
      'Position must be a finite number or a non-blank formula',
    );
  }

  return value;
};

export const PageLayoutTabPositionScalarType = new GraphQLScalarType({
  name: 'PageLayoutTabPosition',
  serialize: checkPosition,
  parseValue: checkPosition,
  parseLiteral(ast): PageLayoutTabPosition {
    switch (ast.kind) {
      case Kind.INT:
      case Kind.FLOAT:
        return checkPosition(Number(ast.value));
      case Kind.STRING:
        return checkPosition(ast.value);
      default:
        return checkPosition(undefined);
    }
  },
});

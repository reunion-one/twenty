import { TEMPORARY_ID_PREFIX } from 'twenty-shared/constants';
import { type FieldMetadataFunctionDefaultValue } from 'twenty-shared/types';

export const serializeFunctionDefaultValue = (
  defaultValue?: FieldMetadataFunctionDefaultValue,
) => {
  switch (defaultValue) {
    case 'uuid':
      return 'public.uuid_generate_v4()';
    case 'now':
      return 'now()';
    case 'tempId':
      return `('${TEMPORARY_ID_PREFIX}' || pg_catalog.lpad(pg_catalog.floor(pg_catalog.random() * 100000000)::bigint::text, 8, '0'))`;
    default:
      return null;
  }
};

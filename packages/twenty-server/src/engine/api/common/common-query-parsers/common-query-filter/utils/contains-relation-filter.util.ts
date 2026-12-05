import { isMorphOrRelationFlatFieldMetadata } from 'src/engine/metadata-modules/flat-field-metadata/utils/is-morph-or-relation-flat-field-metadata.util';
import { isPlainObject } from 'twenty-shared/utils';

import { type FlatEntityMaps } from 'src/engine/metadata-modules/flat-entity/types/flat-entity-maps.type';
import { getFlatFieldsFromFlatObjectMetadata } from 'src/engine/metadata-modules/flat-object-metadata/utils/get-flat-fields-for-flat-object-metadata.util';
import { type OrmFlatFieldMetadata } from 'src/engine/metadata-modules/flat-field-metadata/types/orm-flat-field-metadata.type';
import { type FlatObjectMetadata } from 'src/engine/metadata-modules/flat-object-metadata/types/flat-object-metadata.type';

export const containsRelationFilter = ({
  filter,
  flatObjectMetadata,
  flatFieldMetadataMaps,
}: {
  filter: unknown;
  flatObjectMetadata: FlatObjectMetadata;
  flatFieldMetadataMaps: FlatEntityMaps<OrmFlatFieldMetadata>;
}): boolean => {
  const relationNames = new Set(
    getFlatFieldsFromFlatObjectMetadata(
      flatObjectMetadata,
      flatFieldMetadataMaps,
    )
      .filter(isMorphOrRelationFlatFieldMetadata)
      .map((field) => field.name),
  );

  const visit = (value: unknown): boolean =>
    isPlainObject(value) &&
    Object.entries(value).some(([key, nested]) =>
      key === 'and' || key === 'or' || key === 'not'
        ? Array.isArray(nested)
          ? nested.some(visit)
          : visit(nested)
        : relationNames.has(key),
    );

  return visit(filter);
};

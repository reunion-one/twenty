import { FieldDisplayMode } from '~/generated-metadata/graphql';
import { type EnrichedObjectMetadataItem } from '@/object-metadata/types/EnrichedObjectMetadataItem';
import { getObjectPermissionsForObject } from '@/object-metadata/utils/getObjectPermissionsForObject';
import { doesFieldMetadataItemMatchFieldMetadataId } from '@/object-metadata/utils/doesFieldMetadataItemMatchFieldMetadataId';
import { getFieldPermissions } from '@/object-metadata/utils/getFieldPermissions';
import { type ObjectPermissionsByObjectMetadataId } from '@/object-metadata/types/ObjectPermissionsByObjectMetadataId';
import { type PageLayoutWidget } from '@/page-layout/types/PageLayoutWidget';
import { type View } from '@/views/types/View';
import { resolveFieldWidgetRelationPath } from '@/page-layout/widgets/field/relation-path/resolveFieldWidgetRelationPath';
import { isDefined } from 'twenty-shared/utils';

type IsPageLayoutWidgetReadableArguments = {
  widget: Pick<PageLayoutWidget, 'type' | 'objectMetadataId'> & {
    configuration?: PageLayoutWidget['configuration'] | null;
  };
  pageObjectMetadataId: string | null | undefined;
  objectMetadataItems: EnrichedObjectMetadataItem[];
  viewsByIdMap: Map<string, Pick<View, 'objectMetadataId'>>;
  objectPermissionsByObjectMetadataId: ObjectPermissionsByObjectMetadataId;
};

export const getFieldWidgetReadObjectMetadataIds = ({
  widget,
  pageObjectMetadataId,
  objectMetadataItems,
  viewsByIdMap,
  objectPermissionsByObjectMetadataId,
}: IsPageLayoutWidgetReadableArguments): (string | undefined)[] | null => {
  if (widget.configuration?.__typename !== 'FieldConfiguration') {
    return [];
  }

  const {
    fieldMetadataId,
    nestedRelationFieldMetadataId,
    viewId,
    fieldDisplayMode,
  } = widget.configuration;

  const sourceFieldMetadataItem = objectMetadataItems
    .find(
      (objectMetadataItem) => objectMetadataItem.id === pageObjectMetadataId,
    )
    ?.fields.find(
      (fieldMetadataItem) =>
        fieldMetadataItem.name === fieldMetadataId ||
        doesFieldMetadataItemMatchFieldMetadataId({
          fieldMetadataItem,
          fieldMetadataId,
        }),
    );

  if (
    isDefined(sourceFieldMetadataItem) &&
    !getFieldPermissions({
      objectPermissions: getObjectPermissionsForObject(
        objectPermissionsByObjectMetadataId,
        pageObjectMetadataId ?? '',
      ),
      fieldMetadataId: sourceFieldMetadataItem.id,
    }).canReadField
  ) {
    return null;
  }
  if (!isDefined(sourceFieldMetadataItem?.relation)) {
    return [];
  }
  const path = resolveFieldWidgetRelationPath({
    sourceFieldMetadataItem,
    nestedRelationFieldMetadataId,
    objectMetadataItems,
    viewObjectMetadataId:
      fieldDisplayMode === FieldDisplayMode.TABLE && isDefined(viewId)
        ? viewsByIdMap.get(viewId)?.objectMetadataId
        : undefined,
  });
  if (!isDefined(path)) {
    return null;
  }
  const canReadFields = path.hops.every((hop) =>
    [
      [hop.sourceObjectMetadataId, hop.field.id],
      [hop.targetObjectMetadataId, hop.inverseField.id],
    ].every(
      ([objectMetadataId, fieldMetadataId]) =>
        getFieldPermissions({
          objectPermissions: getObjectPermissionsForObject(
            objectPermissionsByObjectMetadataId,
            objectMetadataId,
          ),
          fieldMetadataId,
        }).canReadField,
    ),
  );
  return canReadFields
    ? path.hops.flatMap((hop) => [
        hop.sourceObjectMetadataId,
        hop.targetObjectMetadataId,
      ])
    : null;
};

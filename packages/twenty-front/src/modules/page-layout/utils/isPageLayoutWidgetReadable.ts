import { getFieldPermissions } from '@/object-metadata/utils/getFieldPermissions';
import { getFieldsGroupFromRelationSources } from '@/page-layout/widgets/fields-group-from-relation/utils/getFieldsGroupFromRelationSources';
import {
  canAccessThroughAllRecordsOrRlsPermission,
  isDefined,
} from 'twenty-shared/utils';

import { type EnrichedObjectMetadataItem } from '@/object-metadata/types/EnrichedObjectMetadataItem';
import { type ObjectPermissionsByObjectMetadataId } from '@/object-metadata/types/ObjectPermissionsByObjectMetadataId';
import { getObjectPermissionsForObject } from '@/object-metadata/utils/getObjectPermissionsForObject';
import { WIDGET_TYPE_TO_READ_OBJECT_NAME_SINGULAR } from '@/page-layout/constants/WidgetTypeToReadObjectNameSingular';
import { type PageLayoutWidget } from '@/page-layout/types/PageLayoutWidget';
import { getFieldWidgetReadObjectMetadataIds } from '@/page-layout/widgets/field/relation-path/getFieldWidgetReadObjectMetadataIds';
import { type View } from '@/views/types/View';

type IsPageLayoutWidgetReadableArguments = {
  widget: Pick<PageLayoutWidget, 'type' | 'objectMetadataId'> & {
    configuration?: PageLayoutWidget['configuration'] | null;
  };
  pageObjectMetadataId: string | null | undefined;
  objectMetadataItems: EnrichedObjectMetadataItem[];
  viewsByIdMap: Map<string, Pick<View, 'objectMetadataId'>>;
  objectPermissionsByObjectMetadataId: ObjectPermissionsByObjectMetadataId;
};

// TODO(@thomtrp): temporary, remove once conditional availability supports object read access
export const isPageLayoutWidgetReadable = ({
  widget,
  pageObjectMetadataId,
  objectMetadataItems,
  viewsByIdMap,
  objectPermissionsByObjectMetadataId,
}: IsPageLayoutWidgetReadableArguments): boolean => {
  const relationReadObjectMetadataIds: string[] = [];
  if (
    widget.configuration?.__typename ===
      'FieldsGroupFromRelationConfiguration' &&
    widget.configuration.relationFieldMetadataId
  ) {
    const configuration = widget.configuration;
    let sourceObject = objectMetadataItems.find(
      (object) => object.id === pageObjectMetadataId,
    );
    for (const fieldMetadataId of [
      configuration.relationFieldMetadataId,
      configuration.nestedRelationFieldMetadataId,
    ].filter(isDefined)) {
      if (!isDefined(sourceObject)) {
        return false;
      }
      relationReadObjectMetadataIds.push(sourceObject.id);
      const source = getFieldsGroupFromRelationSources(
        sourceObject,
        objectMetadataItems,
      ).find((item) => item.fieldMetadataId === fieldMetadataId);
      if (
        !isDefined(source) ||
        !getFieldPermissions({
          objectPermissions: getObjectPermissionsForObject(
            objectPermissionsByObjectMetadataId,
            sourceObject.id,
          ),
          fieldMetadataId,
        }).canReadField
      ) {
        return false;
      }
      sourceObject = source.objectMetadataItem;
      relationReadObjectMetadataIds.push(sourceObject.id);
    }
  }
  const readObjectNameSingular =
    WIDGET_TYPE_TO_READ_OBJECT_NAME_SINGULAR[widget.type];

  const readObjectMetadataId = isDefined(readObjectNameSingular)
    ? objectMetadataItems.find(
        (objectMetadataItem) =>
          objectMetadataItem.nameSingular === readObjectNameSingular,
      )?.id
    : undefined;

  const fieldWidgetReadObjectMetadataIds = getFieldWidgetReadObjectMetadataIds({
    widget,
    pageObjectMetadataId,
    objectMetadataItems,
    viewsByIdMap,
    objectPermissionsByObjectMetadataId,
  });
  if (!isDefined(fieldWidgetReadObjectMetadataIds)) {
    return false;
  }
  return [
    widget.objectMetadataId,
    ...relationReadObjectMetadataIds,
    readObjectMetadataId,
    ...fieldWidgetReadObjectMetadataIds,
  ]
    .filter(isDefined)
    .every((objectMetadataId) =>
      canAccessThroughAllRecordsOrRlsPermission({
        objectRecordsPermissions: getObjectPermissionsForObject(
          objectPermissionsByObjectMetadataId,
          objectMetadataId,
        ),
        operationType: 'read',
      }),
    );
};

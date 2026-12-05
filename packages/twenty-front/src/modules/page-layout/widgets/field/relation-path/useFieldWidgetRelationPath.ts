import { useObjectPermissions } from '@/object-record/hooks/useObjectPermissions';
import { getObjectPermissionsForObject } from '@/object-metadata/utils/getObjectPermissionsForObject';
import { useObjectMetadataItems } from '@/object-metadata/hooks/useObjectMetadataItems';
import { recordStoreFamilySelector } from '@/object-record/record-store/states/selectors/recordStoreFamilySelector';
import { resolveFieldWidgetRelationPath } from '@/page-layout/widgets/field/relation-path/resolveFieldWidgetRelationPath';
import { getFieldWidgetJunctionCreateThrough } from '@/page-layout/widgets/field/utils/getFieldWidgetJunctionCreateThrough';
import { useAtomFamilySelectorValue } from '@/ui/utilities/state/jotai/hooks/useAtomFamilySelectorValue';
import { useMemo } from 'react';
import { isNonEmptyString } from '@sniptt/guards';
import { FieldMetadataType } from 'twenty-shared/types';
import {
  buildRelationPathFilter,
  computeRelationGqlFieldJoinColumnName,
  isDefined,
} from 'twenty-shared/utils';
import { RelationType } from '~/generated-metadata/graphql';

export const useFieldWidgetRelationPath = ({
  fieldMetadataId,
  nestedRelationFieldMetadataId,
  recordId,
  viewObjectMetadataId,
}: {
  fieldMetadataId: string;
  nestedRelationFieldMetadataId?: string | null;
  recordId: string;
  viewObjectMetadataId?: string;
}) => {
  const { objectMetadataItems } = useObjectMetadataItems();
  const { objectPermissionsByObjectMetadataId } = useObjectPermissions();
  const sourceField = objectMetadataItems
    .flatMap((object) => object.fields)
    .find((field) => field.id === fieldMetadataId);
  const path = useMemo(
    () =>
      resolveFieldWidgetRelationPath({
        sourceFieldMetadataItem: sourceField,
        nestedRelationFieldMetadataId,
        objectMetadataItems,
        viewObjectMetadataId,
      }),
    [
      sourceField,
      nestedRelationFieldMetadataId,
      objectMetadataItems,
      viewObjectMetadataId,
    ],
  );

  const firstRelatedRecordId = useAtomFamilySelectorValue(
    recordStoreFamilySelector,
    {
      recordId,
      fieldName: computeRelationGqlFieldJoinColumnName({
        name: sourceField?.name ?? '',
      }),
    },
  );

  return useMemo(() => {
    if (!isDefined(path)) {
      return undefined;
    }
    const parentRecordId = isDefined(nestedRelationFieldMetadataId)
      ? isNonEmptyString(firstRelatedRecordId)
        ? firstRelatedRecordId
        : undefined
      : recordId;
    const parentObject = objectMetadataItems.find(
      (object) => object.id === path.parentObjectMetadataId,
    );
    const lastHop = path.hops[path.hops.length - 1];
    const inversePermissions = getObjectPermissionsForObject(
      objectPermissionsByObjectMetadataId,
      path.targetObjectMetadataId,
    );
    const isAddNewHidden =
      path.hasMultipleParents ||
      path.lastField.relation?.type === RelationType.MANY_TO_ONE ||
      (isDefined(nestedRelationFieldMetadataId) &&
        lastHop.inverseField.type === FieldMetadataType.MORPH_RELATION) ||
      !isDefined(parentRecordId) ||
      (!isDefined(path.lastJunctionConfig) &&
        inversePermissions.uneditableFields.includes(lastHop.inverseField.id));
    const junctionCreateThrough =
      !isAddNewHidden &&
      isDefined(path.lastJunctionConfig) &&
      isDefined(parentObject) &&
      isDefined(parentRecordId)
        ? getFieldWidgetJunctionCreateThrough({
            junctionConfig: path.lastJunctionConfig,
            sourceObjectMetadataItem: parentObject,
            objectMetadataItems,
            recordId: parentRecordId,
          })
        : undefined;
    return {
      objectMetadataId: path.targetObjectMetadataId,
      scopeFilter: buildRelationPathFilter(path.hops, recordId),
      relationPathObjectMetadataIds: [
        ...new Set(
          path.hops.flatMap((hop) => [
            hop.sourceObjectMetadataId,
            hop.targetObjectMetadataId,
          ]),
        ),
      ],
      isAddNewHidden,
      junctionCreateThrough,
      relationRecordInput:
        !isAddNewHidden &&
        !isDefined(path.lastJunctionConfig) &&
        isDefined(parentRecordId)
          ? {
              [lastHop.inverseJoinColumnName]: parentRecordId,
            }
          : undefined,
    };
  }, [
    path,
    nestedRelationFieldMetadataId,
    firstRelatedRecordId,
    objectMetadataItems,
    recordId,
    objectPermissionsByObjectMetadataId,
  ]);
};

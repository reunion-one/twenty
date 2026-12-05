import { type FieldMetadataItem } from '@/object-metadata/types/FieldMetadataItem';
import { type JunctionObjectMetadataItem } from '@/object-record/record-field/ui/utils/junction/types/JunctionObjectMetadataItem';
import { resolveFieldWidgetRelationPath } from '@/page-layout/widgets/field/relation-path/resolveFieldWidgetRelationPath';

type GetFieldWidgetRelationTraversalArgs = {
  sourceFieldMetadataItem: FieldMetadataItem | undefined;
  nestedRelationFieldMetadataItem?: FieldMetadataItem;
  objectMetadataItems: JunctionObjectMetadataItem[];
};

type FieldWidgetRelationTraversal = {
  targetObjectMetadataId: string | undefined;
  inverseFieldMetadataId: string | undefined;
  relationTargetFieldMetadataId: string | null;
};

export const getFieldWidgetRelationTraversal = ({
  sourceFieldMetadataItem,
  nestedRelationFieldMetadataItem,
  objectMetadataItems,
}: GetFieldWidgetRelationTraversalArgs): FieldWidgetRelationTraversal => {
  const path = resolveFieldWidgetRelationPath({
    sourceFieldMetadataItem,
    nestedRelationFieldMetadataId: nestedRelationFieldMetadataItem?.id,
    objectMetadataItems,
  });
  return {
    targetObjectMetadataId: path?.targetObjectMetadataId,
    inverseFieldMetadataId: path?.hops.at(-1)?.inverseField.id,
    relationTargetFieldMetadataId: null,
  };
};

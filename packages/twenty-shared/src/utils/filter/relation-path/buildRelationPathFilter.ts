import { type RecordGqlOperationFilter, RelationType } from '@/types';

export type RelationPathHop = {
  inverseFieldName: string;
  inverseRelationType: RelationType;
  inverseJoinColumnName?: string;
};

export const buildRelationPathFilter = (
  hops: RelationPathHop[],
  recordId: string,
): RecordGqlOperationFilter => {
  if (hops.length === 0 || hops.length > 4 || recordId.length === 0) {
    throw new Error(
      'A relation path requires one to four hops and a record id',
    );
  }

  return hops.reduce<RecordGqlOperationFilter>(
    (filter, hop, index) => {
      if (index === 0 && hop.inverseRelationType === RelationType.MANY_TO_ONE) {
        if (!hop.inverseJoinColumnName) {
          throw new Error('A many-to-one inverse requires its join column');
        }
        return { [hop.inverseJoinColumnName]: { eq: recordId } };
      }
      return { [hop.inverseFieldName]: filter };
    },
    { id: { eq: recordId } },
  );
};

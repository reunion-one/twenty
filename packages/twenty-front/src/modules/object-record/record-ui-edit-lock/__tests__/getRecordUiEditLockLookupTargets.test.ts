import { type EnrichedObjectMetadataItem } from '@/object-metadata/types/EnrichedObjectMetadataItem';
import { addLookupTargetsToRecordGqlFields } from '@/object-record/record-column-lookup/utils/addLookupTargetsToRecordGqlFields';
import { getRecordUiEditLockLookupTargets } from '@/object-record/record-ui-edit-lock/utils/getRecordUiEditLockLookupTargets';
import { FieldMetadataType } from '~/generated-metadata/graphql';

const buildObjectMetadataItem = (fieldNames: string[]) =>
  ({
    readableFields: fieldNames.map((name) => ({
      name,
      isActive: true,
      type: FieldMetadataType.BOOLEAN,
    })),
  }) as unknown as EnrichedObjectMetadataItem;

describe('getRecordUiEditLockLookupTargets @custom record UI edit lock', () => {
  it('fetches the lock of lookup targets whose object has one', () => {
    expect(
      addLookupTargetsToRecordGqlFields({
        recordGqlFields: {
          company: { id: true, name: true },
          owner: { id: true },
        },
        lookupTargets: getRecordUiEditLockLookupTargets([
          {
            relationFieldName: 'company',
            relationObjectMetadataItem: buildObjectMetadataItem([
              'isLockedForUiEdit',
            ]),
          },
          {
            relationFieldName: 'owner',
            relationObjectMetadataItem: buildObjectMetadataItem([]),
          },
        ]),
      }),
    ).toEqual({
      company: { id: true, name: true, isLockedForUiEdit: true },
      owner: { id: true },
    });
  });
});

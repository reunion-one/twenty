import { createManyOperation } from 'test/integration/graphql/utils/create-many-operation.util';
import { createOneOperation } from 'test/integration/graphql/utils/create-one-operation.util';
import { updateOneOperation } from 'test/integration/graphql/utils/update-one-operation.util';
import { createOneFieldMetadata } from 'test/integration/metadata/suites/field-metadata/utils/create-one-field-metadata.util';
import { createOneObjectMetadata } from 'test/integration/metadata/suites/object-metadata/utils/create-one-object-metadata.util';
import { deleteOneObjectMetadata } from 'test/integration/metadata/suites/object-metadata/utils/delete-one-object-metadata.util';
import { updateOneObjectMetadata } from 'test/integration/metadata/suites/object-metadata/utils/update-one-object-metadata.util';
import {
  fieldMetadataDefaultValueFunctionName,
  FieldMetadataType,
} from 'twenty-shared/types';

const OBJECT_NAME = 'tempIdTestRecord';
const OBJECT_PLURAL_NAME = 'tempIdTestRecords';
const TEMP_ID_PATTERN = /^TEMP-\d{8}$/;

describe('Temporary ID defaults', () => {
  let objectMetadataId: string | undefined;

  beforeAll(async () => {
    const { data, errors } = await createOneObjectMetadata({
      input: {
        nameSingular: OBJECT_NAME,
        namePlural: OBJECT_PLURAL_NAME,
        labelSingular: 'Temp ID Test Record',
        labelPlural: 'Temp ID Test Records',
      },
    });

    expect(errors).toBeUndefined();
    objectMetadataId = data.createOneObject.id;
  });

  afterAll(async () => {
    if (objectMetadataId === undefined) {
      return;
    }

    await updateOneObjectMetadata({
      input: {
        idToUpdate: objectMetadataId,
        updatePayload: { isActive: false },
      },
    });
    await deleteOneObjectMetadata({
      input: { idToDelete: objectMetadataId },
    });
  });

  it('rejects tempId on a non-text field @custom', async () => {
    const { errors } = await createOneFieldMetadata({
      expectToFail: true,
      input: {
        objectMetadataId: objectMetadataId!,
        name: 'nonTextId',
        label: 'Non Text ID',
        type: FieldMetadataType.NUMBER,
        defaultValue: fieldMetadataDefaultValueFunctionName.TEMP_ID,
      },
    });

    expect(errors[0].extensions.code).toBe('METADATA_VALIDATION_FAILED');
    expect(JSON.stringify(errors[0].extensions.errors)).toContain(
      'The tempId default is supported only on TEXT fields',
    );
  });

  describe('Records with a unique temporary ID field', () => {
    beforeAll(async () => {
      const { errors } = await createOneFieldMetadata({
        input: {
          objectMetadataId: objectMetadataId!,
          name: 'accountId',
          label: 'Account ID',
          type: FieldMetadataType.TEXT,
          isUnique: true,
          isNullable: true,
          defaultValue: fieldMetadataDefaultValueFunctionName.TEMP_ID,
        },
      });

      expect(errors).toBeUndefined();
    });

    it.each([
      { label: 'missing', input: {} },
      { label: 'null', input: { accountId: null } },
      { label: 'empty', input: { accountId: '' } },
      { label: 'spaces-only', input: { accountId: '   ' } },
    ])('generates an ID for a $label value @custom', async ({ input }) => {
      const { data, errors } = await createOneOperation({
        objectMetadataSingularName: OBJECT_NAME,
        input,
        gqlFields: 'accountId',
      });

      expect(errors).toBeUndefined();
      expect(data.createOneResponse.accountId).toMatch(TEMP_ID_PATTERN);
    });

    it('keeps an explicit real ID @custom', async () => {
      const { data, errors } = await createOneOperation({
        objectMetadataSingularName: OBJECT_NAME,
        input: { accountId: 'REAL-ID' },
        gqlFields: 'accountId',
      });

      expect(errors).toBeUndefined();
      expect(data.createOneResponse.accountId).toBe('REAL-ID');
    });

    it('generates distinct temporary IDs on bulk create @custom', async () => {
      const { data, errors } = await createManyOperation({
        objectMetadataSingularName: OBJECT_NAME,
        objectMetadataPluralName: OBJECT_PLURAL_NAME,
        data: [{}, {}],
        gqlFields: 'accountId',
      });

      expect(errors).toBeUndefined();
      expect(data.createdRecords).toHaveLength(2);

      const [first, second] = data.createdRecords;

      expect(first.accountId).toMatch(TEMP_ID_PATTERN);
      expect(second.accountId).toMatch(TEMP_ID_PATTERN);
      expect(first.accountId).not.toBe(second.accountId);
    });

    it('replaces a temporary ID with a real ID @custom', async () => {
      const { data, errors } = await createOneOperation({
        objectMetadataSingularName: OBJECT_NAME,
        input: {},
        gqlFields: 'id accountId',
      });

      expect(errors).toBeUndefined();
      expect(data.createOneResponse.accountId).toMatch(TEMP_ID_PATTERN);

      const result = await updateOneOperation({
        objectMetadataSingularName: OBJECT_NAME,
        recordId: data.createOneResponse.id,
        input: { accountId: 'REPLACEMENT-ID' },
        gqlFields: 'accountId',
      });

      expect(result.errors).toBeUndefined();
      expect(result.data.updateOneResponse.accountId).toBe('REPLACEMENT-ID');
    });
  });
});

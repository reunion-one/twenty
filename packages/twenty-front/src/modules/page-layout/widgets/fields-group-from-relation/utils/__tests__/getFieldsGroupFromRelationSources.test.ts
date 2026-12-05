import { getFieldsGroupFromRelationSources } from '@/page-layout/widgets/fields-group-from-relation/utils/getFieldsGroupFromRelationSources';
import { getMockObjectMetadataItemOrThrow } from '~/testing/utils/getMockObjectMetadataItemOrThrow';
import { getTestEnrichedObjectMetadataItemsMock } from '~/testing/utils/getTestEnrichedObjectMetadataItemsMock';
import { FieldMetadataType, RelationType } from '~/generated-metadata/graphql';

const objects = getTestEnrichedObjectMetadataItemsMock();
const person = getMockObjectMetadataItemOrThrow('person');
const company = getMockObjectMetadataItemOrThrow('company');

describe('getFieldsGroupFromRelationSources @custom', () => {
  it('offers a person’s company, but never a company’s people collection', () => {
    expect(getFieldsGroupFromRelationSources(person, objects)).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          fieldName: 'company',
          objectMetadataItem: expect.objectContaining({ id: company.id }),
        }),
      ]),
    );
    expect(
      getFieldsGroupFromRelationSources(company, objects).some(
        (source) => source.fieldName === 'people',
      ),
    ).toBe(false);
  });

  it('does not offer unreadable or inactive relations or missing target objects', () => {
    expect(
      getFieldsGroupFromRelationSources(
        { ...person, readableFields: [] },
        objects,
      ),
    ).toEqual([]);
    expect(
      getFieldsGroupFromRelationSources(
        {
          ...person,
          readableFields: person.readableFields.map((field) => ({
            ...field,
            isActive: false,
          })),
        },
        objects,
      ),
    ).toEqual([]);
    expect(getFieldsGroupFromRelationSources(person, [])).toEqual([]);
  });

  it('excludes polymorphic single-record sources', () => {
    const field = person.readableFields.find((item) => item.name === 'company');
    if (!field?.relation) {
      throw new Error('Expected company fixture relation');
    }
    const source = {
      ...person,
      readableFields: [
        {
          ...field,
          type: FieldMetadataType.MORPH_RELATION,
          name: 'owner',
          relation: null,
          morphRelations: [
            { ...field.relation, type: RelationType.MANY_TO_ONE },
          ],
        },
      ],
    };
    expect(getFieldsGroupFromRelationSources(source, objects)).toEqual([]);
  });
});

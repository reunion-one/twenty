import { getTestEnrichedObjectMetadataItemsMock } from '~/testing/utils/getTestEnrichedObjectMetadataItemsMock';
import { type FieldMetadataItem } from '@/object-metadata/types/FieldMetadataItem';
import { type JunctionObjectMetadataItem } from '@/object-record/record-field/ui/utils/junction/types/JunctionObjectMetadataItem';
import { resolveFieldWidgetRelationPath } from '@/page-layout/widgets/field/relation-path/resolveFieldWidgetRelationPath';
import { FieldMetadataType } from 'twenty-shared/types';
import { buildRelationPathFilter } from 'twenty-shared/utils';
import { getFieldWidgetEligibleNestedFields } from '@/page-layout/widgets/field/utils/getFieldWidgetEligibleNestedFields';
import { RelationType } from '~/generated-metadata/graphql';
import { getMockObjectMetadataItemOrThrow } from '~/testing/utils/getMockObjectMetadataItemOrThrow';

const buildPathMetadata = (
  first: 'one' | 'many' | 'junction',
  second: 'one' | 'many' | 'junction',
) => {
  const template = getMockObjectMetadataItemOrThrow('company');
  const fieldTemplate = getMockObjectMetadataItemOrThrow('person').fields.find(
    (field) => field.name === 'company',
  )!;
  const objects: JunctionObjectMetadataItem[] = ['a', 'b', 'c', 'ab', 'bc'].map(
    (id) => ({
      ...template,
      id,
      nameSingular: id,
      namePlural: `${id}s`,
      fields: [],
      readableFields: [],
      updatableFields: [],
    }),
  );
  const object = (id: string) =>
    objects.find((candidate) => candidate.id === id)!;
  const relation = (
    source: string,
    target: string,
    name: string,
    inverse: string,
    type: RelationType,
  ): FieldMetadataItem => {
    const field = {
      ...fieldTemplate,
      id: `${source}-${name}`,
      name,
      isActive: true,
      type: FieldMetadataType.RELATION,
      settings: { relationType: type },
      relation: {
        ...fieldTemplate.relation!,
        type,
        sourceObjectMetadata: object(source),
        targetObjectMetadata: object(target),
        sourceFieldMetadata: { id: `${source}-${name}`, name },
        targetFieldMetadata: { id: `${target}-${inverse}`, name: inverse },
      },
    };
    object(source).fields.push(field);
    object(source).readableFields.push(field);
    return field;
  };
  const pair = (
    source: string,
    target: string,
    name: string,
    inverse: string,
    type: RelationType,
  ) => {
    const field = relation(source, target, name, inverse, type);
    relation(
      target,
      source,
      inverse,
      name,
      type === RelationType.MANY_TO_ONE
        ? RelationType.ONE_TO_MANY
        : RelationType.MANY_TO_ONE,
    );
    return field;
  };
  const hop = (
    source: string,
    target: string,
    junctionObject: string,
    kind: 'one' | 'many' | 'junction',
  ) => {
    if (kind !== 'junction') {
      return pair(
        source,
        target,
        `${target}Forward`,
        `${source}Inverse`,
        kind === 'one' ? RelationType.MANY_TO_ONE : RelationType.ONE_TO_MANY,
      );
    }
    const field = pair(
      source,
      junctionObject,
      `${target}Forward`,
      `${source}Inverse`,
      RelationType.ONE_TO_MANY,
    );
    const targetField = pair(
      junctionObject,
      target,
      `${target}Target`,
      `${junctionObject}Inverse`,
      RelationType.MANY_TO_ONE,
    );
    field.settings = {
      relationType: RelationType.ONE_TO_MANY,
      junctionTargetFieldId: targetField.id,
    };
    return field;
  };
  const source = hop('a', 'b', 'ab', first);
  const nested = hop('b', 'c', 'bc', second);
  return { objects, source, nested };
};

describe('resolveFieldWidgetRelationPath @custom', () => {
  it.each([
    ['one', 'one'],
    ['one', 'many'],
    ['one', 'junction'],
    ['many', 'one'],
    ['many', 'many'],
    ['many', 'junction'],
    ['junction', 'one'],
    ['junction', 'many'],
    ['junction', 'junction'],
  ] as const)('expands %s followed by %s @custom', (first, second) => {
    const { objects, source, nested } = buildPathMetadata(first, second);
    const path = resolveFieldWidgetRelationPath({
      sourceFieldMetadataItem: source,
      nestedRelationFieldMetadataId: nested.id,
      objectMetadataItems: objects,
    });
    expect(path?.targetObjectMetadataId).toBe('c');
    expect(path?.hops).toHaveLength(
      (first === 'junction' ? 2 : 1) + (second === 'junction' ? 2 : 1),
    );
    expect(path?.hasMultipleParents).toBe(first !== 'one');
    expect(path?.lastJunctionConfig?.junctionObjectMetadata.id).toBe(
      second === 'junction' ? 'bc' : undefined,
    );
    expect(buildRelationPathFilter(path!.hops, 'A')).toBeDefined();
  });

  it('rejects broken, inactive, morph and wrong-object hops @custom', () => {
    const { objects, source, nested } = buildPathMetadata('junction', 'one');
    const resolve = () =>
      resolveFieldWidgetRelationPath({
        sourceFieldMetadataItem: source,
        nestedRelationFieldMetadataId: nested.id,
        objectMetadataItems: objects,
      });
    nested.isActive = false;
    expect(resolve()).toBeUndefined();
    nested.isActive = true;
    nested.type = FieldMetadataType.MORPH_RELATION;
    expect(resolve()).toBeUndefined();
    nested.type = FieldMetadataType.RELATION;
    objects
      .find((object) => object.id === 'ab')!
      .fields.find((field) => field.name === 'bTarget')!.type =
      FieldMetadataType.MORPH_RELATION;
    expect(resolve()).toBeUndefined();
    expect(
      resolveFieldWidgetRelationPath({
        sourceFieldMetadataItem: source,
        nestedRelationFieldMetadataId: 'unknown',
        objectMetadataItems: objects,
      }),
    ).toBeUndefined();
  });

  it('rejects an inverse that no longer points back to its source @custom', () => {
    const { objects, source, nested } = buildPathMetadata('one', 'many');
    objects
      .find((object) => object.id === 'b')!
      .fields.find((field) => field.name === 'aInverse')!.relation = null;
    expect(
      resolveFieldWidgetRelationPath({
        sourceFieldMetadataItem: source,
        nestedRelationFieldMetadataId: nested.id,
        objectMetadataItems: objects,
      }),
    ).toBeUndefined();
  });

  it('preserves a one-box view on its junction object @custom', () => {
    const { objects, source } = buildPathMetadata('junction', 'one');
    const path = resolveFieldWidgetRelationPath({
      sourceFieldMetadataItem: source,
      objectMetadataItems: objects,
      viewObjectMetadataId: 'ab',
    });
    expect(path?.targetObjectMetadataId).toBe('ab');
    expect(path?.hops).toHaveLength(1);
  });
  it('rejects a persisted view on an unrelated object @custom', () => {
    const { objects, source } = buildPathMetadata('junction', 'one');
    expect(
      resolveFieldWidgetRelationPath({
        sourceFieldMetadataItem: source,
        objectMetadataItems: objects,
        viewObjectMetadataId: 'c',
      }),
    ).toBeUndefined();
  });
  it('preserves the one-hop Attachments filter @custom', () => {
    const source = getMockObjectMetadataItemOrThrow('company').fields.find(
      (field) => field.name === 'attachments',
    )!;
    const objectMetadataItems = getTestEnrichedObjectMetadataItemsMock();
    const path = resolveFieldWidgetRelationPath({
      sourceFieldMetadataItem: source,
      objectMetadataItems,
    })!;
    expect(path.targetObjectMetadataId).toBe(
      getMockObjectMetadataItemOrThrow('attachment').id,
    );
    expect(buildRelationPathFilter(path.hops, 'company-record')).toEqual({
      targetCompanyId: { eq: 'company-record' },
    });
  });

  it('resolves and offers a plain second box with a polymorphic inverse @custom', () => {
    const objectMetadataItems = getTestEnrichedObjectMetadataItemsMock();
    const company = getMockObjectMetadataItemOrThrow('company');
    const source = getMockObjectMetadataItemOrThrow('person').fields.find(
      (field) => field.name === 'company',
    )!;
    const nested = company.fields.find(
      (field) => field.name === 'attachments',
    )!;
    const path = resolveFieldWidgetRelationPath({
      sourceFieldMetadataItem: source,
      nestedRelationFieldMetadataId: nested.id,
      objectMetadataItems,
    })!;
    expect(path.hops[1].inverseField.type).toBe(
      FieldMetadataType.MORPH_RELATION,
    );
    expect(path.hops[1].inverseFieldName).toBe('targetCompany');
    expect(path.hops[1].inverseJoinColumnName).toBe('targetCompanyId');
    expect(buildRelationPathFilter(path.hops, 'person-record')).toEqual({
      targetCompany: { people: { id: { eq: 'person-record' } } },
    });
    expect(
      getFieldWidgetEligibleNestedFields(company, objectMetadataItems),
    ).toContainEqual(nested);
  });
});

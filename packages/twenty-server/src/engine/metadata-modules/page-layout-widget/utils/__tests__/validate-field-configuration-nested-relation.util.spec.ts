import { FieldMetadataType, RelationType } from 'twenty-shared/types';

import { type FlatEntityMaps } from 'src/engine/metadata-modules/flat-entity/types/flat-entity-maps.type';
import { getFlatFieldMetadataMock } from 'src/engine/metadata-modules/flat-field-metadata/__mocks__/get-flat-field-metadata.mock';
import { type FlatFieldMetadata } from 'src/engine/metadata-modules/flat-field-metadata/types/flat-field-metadata.type';
import { FieldDisplayMode } from 'src/engine/metadata-modules/page-layout-widget/enums/field-display-mode.enum';
import { WidgetConfigurationType } from 'src/engine/metadata-modules/page-layout-widget/enums/widget-configuration-type.type';
import { type AllPageLayoutWidgetConfiguration } from 'src/engine/metadata-modules/page-layout-widget/types/all-page-layout-widget-configuration.type';
import { validateFieldConfigurationNestedRelationOrThrow } from 'src/engine/metadata-modules/page-layout-widget/utils/validate-field-configuration-nested-relation.util';

const COMPANY_OBJECT_ID = 'company-object-id';
const PERSON_OBJECT_ID = 'person-object-id';
const OPPORTUNITY_OBJECT_ID = 'opportunity-object-id';

const PEOPLE_FIELD_ID = 'company-people-field-id';
const OWNED_OPPORTUNITIES_FIELD_ID = 'person-owned-opportunities-field-id';
const PERSON_COMPANY_FIELD_ID = 'person-company-field-id';
const COMPANY_NAME_FIELD_ID = 'company-name-field-id';

const peopleField = getFlatFieldMetadataMock({
  id: PEOPLE_FIELD_ID,
  universalIdentifier: 'company-people-field-ui',
  objectMetadataId: COMPANY_OBJECT_ID,
  type: FieldMetadataType.RELATION,
  name: 'people',
  label: 'People',
  settings: { relationType: RelationType.ONE_TO_MANY },
  relationTargetObjectMetadataId: PERSON_OBJECT_ID,
});

const ownedOpportunitiesField = getFlatFieldMetadataMock({
  id: OWNED_OPPORTUNITIES_FIELD_ID,
  universalIdentifier: 'person-owned-opportunities-field-ui',
  objectMetadataId: PERSON_OBJECT_ID,
  type: FieldMetadataType.RELATION,
  name: 'ownedOpportunities',
  label: 'Owned opportunities',
  settings: { relationType: RelationType.ONE_TO_MANY },
  relationTargetObjectMetadataId: OPPORTUNITY_OBJECT_ID,
});

const personCompanyField = getFlatFieldMetadataMock({
  id: PERSON_COMPANY_FIELD_ID,
  universalIdentifier: 'person-company-field-ui',
  objectMetadataId: PERSON_OBJECT_ID,
  type: FieldMetadataType.RELATION,
  name: 'company',
  label: 'Company',
  settings: {
    relationType: RelationType.MANY_TO_ONE,
    joinColumnName: 'companyId',
  },
  relationTargetObjectMetadataId: COMPANY_OBJECT_ID,
});

const companyNameField = getFlatFieldMetadataMock({
  id: COMPANY_NAME_FIELD_ID,
  universalIdentifier: 'company-name-field-ui',
  objectMetadataId: COMPANY_OBJECT_ID,
  type: FieldMetadataType.TEXT,
  name: 'name',
  label: 'Name',
  settings: null,
});

const buildFlatFieldMetadataMaps = (
  fields: FlatFieldMetadata[],
): FlatEntityMaps<FlatFieldMetadata> => ({
  byUniversalIdentifier: Object.fromEntries(
    fields.map((field) => [field.universalIdentifier, field]),
  ),
  universalIdentifierById: Object.fromEntries(
    fields.map((field) => [field.id, field.universalIdentifier]),
  ),
  universalIdentifiersByApplicationId: {},
});

const flatFieldMetadataMaps = buildFlatFieldMetadataMaps([
  peopleField,
  ownedOpportunitiesField,
  personCompanyField,
  companyNameField,
]);

const buildFieldConfiguration = (
  overrides: Partial<{
    fieldMetadataId: string;
    nestedRelationFieldMetadataId: string | null;
    fieldDisplayMode: FieldDisplayMode;
  }> = {},
): AllPageLayoutWidgetConfiguration =>
  ({
    configurationType: WidgetConfigurationType.FIELD,
    fieldMetadataId: PEOPLE_FIELD_ID,
    fieldDisplayMode: FieldDisplayMode.TABLE,
    nestedRelationFieldMetadataId: OWNED_OPPORTUNITIES_FIELD_ID,
    ...overrides,
  }) as AllPageLayoutWidgetConfiguration;

describe('validateFieldConfigurationNestedRelationOrThrow', () => {
  it('should pass for a valid one-to-many chain', () => {
    expect(() =>
      validateFieldConfigurationNestedRelationOrThrow({
        widgetConfiguration: buildFieldConfiguration(),
        widgetObjectMetadataId: COMPANY_OBJECT_ID,
        flatFieldMetadataMaps,
      }),
    ).not.toThrow();
  });

  it('should ignore non-FIELD configurations', () => {
    expect(() =>
      validateFieldConfigurationNestedRelationOrThrow({
        widgetConfiguration: {
          configurationType: WidgetConfigurationType.IFRAME,
        } as AllPageLayoutWidgetConfiguration,
        widgetObjectMetadataId: COMPANY_OBJECT_ID,
        flatFieldMetadataMaps,
      }),
    ).not.toThrow();
  });

  it('should ignore FIELD configurations without a nested relation', () => {
    expect(() =>
      validateFieldConfigurationNestedRelationOrThrow({
        widgetConfiguration: buildFieldConfiguration({
          nestedRelationFieldMetadataId: null,
        }),
        widgetObjectMetadataId: COMPANY_OBJECT_ID,
        flatFieldMetadataMaps,
      }),
    ).not.toThrow();
  });

  it('should throw when a nested relation is combined with an inline display mode', () => {
    expect(() =>
      validateFieldConfigurationNestedRelationOrThrow({
        widgetConfiguration: buildFieldConfiguration({
          fieldDisplayMode: FieldDisplayMode.FIELD,
        }),
        widgetObjectMetadataId: COMPANY_OBJECT_ID,
        flatFieldMetadataMaps,
      }),
    ).toThrow(/fieldDisplayMode/);
  });

  it('should throw when the source field does not exist', () => {
    expect(() =>
      validateFieldConfigurationNestedRelationOrThrow({
        widgetConfiguration: buildFieldConfiguration({
          fieldMetadataId: 'unknown-field-id',
        }),
        widgetObjectMetadataId: COMPANY_OBJECT_ID,
        flatFieldMetadataMaps,
      }),
    ).toThrow(/not found/);
  });

  it('should pass for a valid many-to-one first hop chain', () => {
    expect(() =>
      validateFieldConfigurationNestedRelationOrThrow({
        widgetConfiguration: buildFieldConfiguration({
          fieldMetadataId: PERSON_COMPANY_FIELD_ID,
          nestedRelationFieldMetadataId: PEOPLE_FIELD_ID,
        }),
        widgetObjectMetadataId: PERSON_OBJECT_ID,
        flatFieldMetadataMaps,
      }),
    ).not.toThrow();
  });

  it('should throw when the source field is not a relation', () => {
    expect(() =>
      validateFieldConfigurationNestedRelationOrThrow({
        widgetConfiguration: buildFieldConfiguration({
          fieldMetadataId: COMPANY_NAME_FIELD_ID,
        }),
        widgetObjectMetadataId: COMPANY_OBJECT_ID,
        flatFieldMetadataMaps,
      }),
    ).toThrow(/one-to-many or many-to-one/);
  });

  it('should throw when the source field belongs to another object', () => {
    expect(() =>
      validateFieldConfigurationNestedRelationOrThrow({
        widgetConfiguration: buildFieldConfiguration(),
        widgetObjectMetadataId: PERSON_OBJECT_ID,
        flatFieldMetadataMaps,
      }),
    ).toThrow(/does not belong to the widget object/);
  });

  it('should throw when the nested field does not exist', () => {
    expect(() =>
      validateFieldConfigurationNestedRelationOrThrow({
        widgetConfiguration: buildFieldConfiguration({
          nestedRelationFieldMetadataId: 'unknown-nested-field-id',
        }),
        widgetObjectMetadataId: COMPANY_OBJECT_ID,
        flatFieldMetadataMaps,
      }),
    ).toThrow(/not found/);
  });

  it('should throw when the nested field is not a relation', () => {
    expect(() =>
      validateFieldConfigurationNestedRelationOrThrow({
        widgetConfiguration: buildFieldConfiguration({
          fieldMetadataId: PERSON_COMPANY_FIELD_ID,
          nestedRelationFieldMetadataId: COMPANY_NAME_FIELD_ID,
        }),
        widgetObjectMetadataId: PERSON_OBJECT_ID,
        flatFieldMetadataMaps,
      }),
    ).toThrow(/one-to-many/);
  });

  it('should throw when the source field is a junction many-to-one relation', () => {
    const junctionSourceField = getFlatFieldMetadataMock({
      id: 'company-junction-source-field-id',
      universalIdentifier: 'company-junction-source-field-ui',
      objectMetadataId: COMPANY_OBJECT_ID,
      type: FieldMetadataType.RELATION,
      name: 'primaryAgreement',
      label: 'Primary agreement',
      settings: {
        relationType: RelationType.MANY_TO_ONE,
        junctionTargetFieldId: 'junction-target-field-id',
      },
      relationTargetObjectMetadataId: PERSON_OBJECT_ID,
    });

    expect(() =>
      validateFieldConfigurationNestedRelationOrThrow({
        widgetConfiguration: buildFieldConfiguration({
          fieldMetadataId: junctionSourceField.id,
        }),
        widgetObjectMetadataId: COMPANY_OBJECT_ID,
        flatFieldMetadataMaps: buildFlatFieldMetadataMaps([
          junctionSourceField,
          ownedOpportunitiesField,
        ]),
      }),
    ).toThrow(/one-to-many or many-to-one/);
  });

  it('rejects a junction with a missing target @custom', () => {
    const junctionField = getFlatFieldMetadataMock({
      id: 'person-junction-field-id',
      universalIdentifier: 'person-junction-field-ui',
      objectMetadataId: PERSON_OBJECT_ID,
      type: FieldMetadataType.RELATION,
      name: 'petCareAgreements',
      label: 'Pet care agreements',
      settings: {
        relationType: RelationType.ONE_TO_MANY,
        junctionTargetFieldId: 'junction-target-field-id',
      },
      relationTargetObjectMetadataId: OPPORTUNITY_OBJECT_ID,
    });

    expect(() =>
      validateFieldConfigurationNestedRelationOrThrow({
        widgetConfiguration: buildFieldConfiguration({
          nestedRelationFieldMetadataId: junctionField.id,
        }),
        widgetObjectMetadataId: COMPANY_OBJECT_ID,
        flatFieldMetadataMaps: buildFlatFieldMetadataMaps([
          peopleField,
          ownedOpportunitiesField,
          junctionField,
        ]),
      }),
    ).toThrow(/one-to-many/);
  });

  it('should throw when the nested field does not belong to the relation target', () => {
    const opportunityStagesField = getFlatFieldMetadataMock({
      id: 'opportunity-stages-field-id',
      universalIdentifier: 'opportunity-stages-field-ui',
      objectMetadataId: OPPORTUNITY_OBJECT_ID,
      type: FieldMetadataType.RELATION,
      name: 'stages',
      label: 'Stages',
      settings: { relationType: RelationType.ONE_TO_MANY },
      relationTargetObjectMetadataId: COMPANY_OBJECT_ID,
    });

    expect(() =>
      validateFieldConfigurationNestedRelationOrThrow({
        widgetConfiguration: buildFieldConfiguration({
          nestedRelationFieldMetadataId: opportunityStagesField.id,
        }),
        widgetObjectMetadataId: COMPANY_OBJECT_ID,
        flatFieldMetadataMaps: buildFlatFieldMetadataMaps([
          peopleField,
          ownedOpportunitiesField,
          opportunityStagesField,
        ]),
      }),
    ).toThrow(/does not belong to the relation target/);
  });
});

describe('many-to-one nested Field widgets @custom', () => {
  it.each([RelationType.MANY_TO_ONE, RelationType.ONE_TO_MANY])(
    'accepts a %s first hop followed by a many-to-one hop',
    (relationType) => {
      const sourceField = getFlatFieldMetadataMock({
        ...peopleField,
        type: FieldMetadataType.RELATION,
        settings: { relationType },
      });
      expect(() =>
        validateFieldConfigurationNestedRelationOrThrow({
          widgetConfiguration: buildFieldConfiguration({
            nestedRelationFieldMetadataId: personCompanyField.id,
          }),
          widgetObjectMetadataId: COMPANY_OBJECT_ID,
          flatFieldMetadataMaps: buildFlatFieldMetadataMaps([
            sourceField,
            personCompanyField,
          ]),
        }),
      ).not.toThrow();
    },
  );

  it.each([0, 1])(
    'rejects invalid junction and polymorphic fields at hop %s',
    (hopIndex) => {
      for (const type of [
        FieldMetadataType.RELATION,
        FieldMetadataType.MORPH_RELATION,
      ]) {
        const fields = [peopleField, personCompanyField].map((field, index) =>
          index !== hopIndex
            ? field
            : getFlatFieldMetadataMock({
                ...field,
                type,
                settings: {
                  relationType: RelationType.MANY_TO_ONE,
                  ...(type === FieldMetadataType.RELATION
                    ? { junctionTargetFieldId: 'junction-target' }
                    : {}),
                },
              }),
        );
        expect(() =>
          validateFieldConfigurationNestedRelationOrThrow({
            widgetConfiguration: buildFieldConfiguration({
              nestedRelationFieldMetadataId: personCompanyField.id,
            }),
            widgetObjectMetadataId: COMPANY_OBJECT_ID,
            flatFieldMetadataMaps: buildFlatFieldMetadataMaps(fields),
          }),
        ).toThrow(/one-to-many or many-to-one/);
      }
    },
  );
});

describe('polymorphic inverse validation @custom', () => {
  it('accepts a plain second-box field whose inverse is polymorphic @custom', () => {
    const inverse = getFlatFieldMetadataMock({
      id: 'attachment-target',
      universalIdentifier: 'attachment-target',
      objectMetadataId: 'attachment-object',
      type: FieldMetadataType.MORPH_RELATION,
      name: 'target',
      settings: { relationType: RelationType.MANY_TO_ONE },
      relationTargetObjectMetadataId: PERSON_OBJECT_ID,
      relationTargetFieldMetadataId: OWNED_OPPORTUNITIES_FIELD_ID,
    });
    const nested = getFlatFieldMetadataMock({
      ...ownedOpportunitiesField,
      type: FieldMetadataType.RELATION,
      name: 'attachments',
      relationTargetObjectMetadataId: inverse.objectMetadataId,
      relationTargetFieldMetadataId: inverse.id,
    });
    expect(() =>
      validateFieldConfigurationNestedRelationOrThrow({
        widgetConfiguration: buildFieldConfiguration(),
        widgetObjectMetadataId: COMPANY_OBJECT_ID,
        flatFieldMetadataMaps: buildFlatFieldMetadataMaps([
          peopleField,
          nested,
          inverse,
        ]),
      }),
    ).not.toThrow();
  });
});

describe('junction relation paths @custom', () => {
  const buildJunctionPath = (
    firstJunction: boolean,
    secondJunction: boolean,
    lastRelationType = RelationType.ONE_TO_MANY,
  ) => {
    const source = getFlatFieldMetadataMock({
      ...peopleField,
      type: FieldMetadataType.RELATION,
      settings: {
        relationType: RelationType.ONE_TO_MANY,
        ...(firstJunction
          ? { junctionTargetFieldId: personCompanyField.id }
          : {}),
      },
    });
    const nested = getFlatFieldMetadataMock({
      ...ownedOpportunitiesField,
      objectMetadataId: firstJunction ? COMPANY_OBJECT_ID : PERSON_OBJECT_ID,
      type: FieldMetadataType.RELATION,
      settings: {
        relationType: lastRelationType,
        ...(secondJunction ? { junctionTargetFieldId: 'nested-target' } : {}),
      },
    });
    const target = getFlatFieldMetadataMock({
      ...personCompanyField,
      id: 'nested-target',
      universalIdentifier: 'nested-target',
      objectMetadataId: OPPORTUNITY_OBJECT_ID,
    });
    return [source, nested, personCompanyField, target];
  };

  it.each([
    [true, false, RelationType.MANY_TO_ONE],
    [true, false, RelationType.ONE_TO_MANY],
    [false, true, RelationType.ONE_TO_MANY],
    [true, true, RelationType.ONE_TO_MANY],
  ] as const)(
    'accepts junction boxes %s / %s ending %s on the far-side object @custom',
    (first, second, lastRelationType) => {
      expect(() =>
        validateFieldConfigurationNestedRelationOrThrow({
          widgetConfiguration: buildFieldConfiguration(),
          widgetObjectMetadataId: COMPANY_OBJECT_ID,
          flatFieldMetadataMaps: buildFlatFieldMetadataMaps(
            buildJunctionPath(first, second, lastRelationType),
          ),
        }),
      ).not.toThrow();
    },
  );

  it.each(['morph', 'inactive', 'wrong-object', 'one-to-many'])(
    'rejects a %s junction target @custom',
    (kind) => {
      const fields = buildJunctionPath(true, true);
      const target = fields[3];
      fields[3] = getFlatFieldMetadataMock({
        ...target,
        ...(kind === 'morph' ? { type: FieldMetadataType.MORPH_RELATION } : {}),
        ...(kind === 'inactive' ? { isActive: false } : {}),
        ...(kind === 'wrong-object'
          ? { objectMetadataId: COMPANY_OBJECT_ID }
          : {}),
        ...(kind === 'one-to-many'
          ? { settings: { relationType: RelationType.ONE_TO_MANY } }
          : {}),
      });
      expect(() =>
        validateFieldConfigurationNestedRelationOrThrow({
          widgetConfiguration: buildFieldConfiguration(),
          widgetObjectMetadataId: COMPANY_OBJECT_ID,
          flatFieldMetadataMaps: buildFlatFieldMetadataMaps(fields),
        }),
      ).toThrow();
    },
  );
});

describe('reverse junction path validation @custom', () => {
  it('uses the configured owning side to resolve a reverse junction @custom', () => {
    const target = getFlatFieldMetadataMock({
      ...personCompanyField,
      id: 'junction-target',
      universalIdentifier: 'junction-target',
      relationTargetObjectMetadataId: OPPORTUNITY_OBJECT_ID,
    });
    const owner = getFlatFieldMetadataMock({
      ...peopleField,
      type: FieldMetadataType.RELATION,
      settings: {
        relationType: RelationType.ONE_TO_MANY,
        junctionTargetFieldId: target.id,
      },
    });
    const source = getFlatFieldMetadataMock({
      ...peopleField,
      id: 'reverse-source',
      universalIdentifier: 'reverse-source',
      objectMetadataId: OPPORTUNITY_OBJECT_ID,
      relationTargetFieldMetadataId: target.id,
    });
    const owningSource = getFlatFieldMetadataMock({
      ...personCompanyField,
      relationTargetFieldMetadataId: owner.id,
    });
    expect(() =>
      validateFieldConfigurationNestedRelationOrThrow({
        widgetConfiguration: buildFieldConfiguration({
          fieldMetadataId: source.id,
          nestedRelationFieldMetadataId: owner.id,
        }),
        widgetObjectMetadataId: OPPORTUNITY_OBJECT_ID,
        flatFieldMetadataMaps: buildFlatFieldMetadataMaps([
          source,
          owner,
          target,
          owningSource,
        ]),
      }),
    ).not.toThrow();
  });
});

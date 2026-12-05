import { validateFieldsGroupFromRelationFlatPageLayoutWidget } from 'src/engine/metadata-modules/flat-page-layout-widget/validators/utils/validate-fields-group-from-relation-flat-page-layout-widget.util';
import { type ValidateFlatPageLayoutWidgetTypeSpecificitiesForCreationArgs } from 'src/engine/metadata-modules/flat-page-layout-widget/services/flat-page-layout-widget-type-validator.service';
import {
  AggregateOperations,
  FieldMetadataType,
  PageLayoutType,
  RelationType,
  type ChartFilter,
  type UniversalChartFilter,
  ViewFilterOperand,
} from 'twenty-shared/types';

import { fromPageLayoutWidgetConfigurationToUniversalConfiguration } from 'src/engine/metadata-modules/flat-page-layout-widget/utils/from-page-layout-widget-configuration-to-universal-configuration.util';
import { FieldDisplayMode } from 'src/engine/metadata-modules/page-layout-widget/enums/field-display-mode.enum';
import { WidgetConfigurationType } from 'src/engine/metadata-modules/page-layout-widget/enums/widget-configuration-type.type';

const RELATION_FIELD_ID = '11111111-1111-4111-8111-000000000001';
const RELATION_FIELD_UNIVERSAL_IDENTIFIER =
  '20202020-1111-4111-8111-000000000001';
const TARGET_TEXT_FIELD_ID = '11111111-2222-4222-8222-000000000002';
const TARGET_TEXT_FIELD_UNIVERSAL_IDENTIFIER =
  '20202020-2222-4222-8222-000000000002';
const AGGREGATE_FIELD_ID = '11111111-3333-4333-8333-000000000003';
const AGGREGATE_FIELD_UNIVERSAL_IDENTIFIER =
  '20202020-3333-4333-8333-000000000003';
const DELETED_FIELD_ID = '11111111-9999-4999-8999-000000000009';

const fieldMetadataUniversalIdentifierById = {
  [RELATION_FIELD_ID]: RELATION_FIELD_UNIVERSAL_IDENTIFIER,
  [TARGET_TEXT_FIELD_ID]: TARGET_TEXT_FIELD_UNIVERSAL_IDENTIFIER,
  [AGGREGATE_FIELD_ID]: AGGREGATE_FIELD_UNIVERSAL_IDENTIFIER,
};

const getUniversalRecordFilters = (
  recordFilters: NonNullable<ChartFilter['recordFilters']>,
): UniversalChartFilter['recordFilters'] => {
  const universalConfiguration =
    fromPageLayoutWidgetConfigurationToUniversalConfiguration({
      configuration: {
        configurationType: WidgetConfigurationType.AGGREGATE_CHART,
        aggregateFieldMetadataId: AGGREGATE_FIELD_ID,
        aggregateOperation: AggregateOperations.SUM,
        filter: { recordFilters },
      },
      fieldMetadataUniversalIdentifierById,
    });

  if (
    universalConfiguration.configurationType !==
    WidgetConfigurationType.AGGREGATE_CHART
  ) {
    throw new Error('Expected an aggregate chart universal configuration');
  }

  return universalConfiguration.filter?.recordFilters;
};

describe('fromPageLayoutWidgetConfigurationToUniversalConfiguration', () => {
  it('should preserve front component widget header command menu item references', () => {
    const headerCommandMenuItemUniversalIdentifiers = [
      '30303030-3333-4333-8333-000000000003',
    ];

    expect(
      fromPageLayoutWidgetConfigurationToUniversalConfiguration({
        configuration: {
          configurationType: WidgetConfigurationType.FRONT_COMPONENT,
          frontComponentId: '11111111-4444-4444-8444-000000000004',
          headerCommandMenuItemUniversalIdentifiers,
        },
        fieldMetadataUniversalIdentifierById: {},
        frontComponentUniversalIdentifierById: {
          '11111111-4444-4444-8444-000000000004':
            '20202020-4444-4444-8444-000000000004',
        },
      }),
    ).toEqual({
      configurationType: WidgetConfigurationType.FRONT_COMPONENT,
      frontComponentUniversalIdentifier: '20202020-4444-4444-8444-000000000004',
      headerCommandMenuItemUniversalIdentifiers,
    });
  });

  it('should convert the relation target field id of a relation-traversal chart filter to its universal identifier', () => {
    const recordFilters = getUniversalRecordFilters([
      {
        fieldMetadataId: RELATION_FIELD_ID,
        relationTargetFieldMetadataId: TARGET_TEXT_FIELD_ID,
        operand: ViewFilterOperand.DOES_NOT_CONTAIN,
        value: 'foo',
      },
    ]);

    expect(recordFilters).toEqual([
      {
        fieldMetadataUniversalIdentifier: RELATION_FIELD_UNIVERSAL_IDENTIFIER,
        relationTargetFieldMetadataUniversalIdentifier:
          TARGET_TEXT_FIELD_UNIVERSAL_IDENTIFIER,
        operand: ViewFilterOperand.DOES_NOT_CONTAIN,
        value: 'foo',
      },
    ]);
  });

  it('should resolve a deleted relation target field to null instead of throwing', () => {
    const recordFilters = getUniversalRecordFilters([
      {
        fieldMetadataId: RELATION_FIELD_ID,
        relationTargetFieldMetadataId: DELETED_FIELD_ID,
        operand: ViewFilterOperand.DOES_NOT_CONTAIN,
        value: 'foo',
      },
    ]);

    expect(
      recordFilters?.[0].relationTargetFieldMetadataUniversalIdentifier,
    ).toBeNull();
  });

  it('should preserve disabled widget content editing on field configurations', () => {
    const fieldMetadataId = '3e20d40a-0e85-44c1-8fa8-f802e8a1edce';
    const fieldMetadataUniversalIdentifier =
      'eb7b0329-4069-4de3-8f7c-6e6e3451e4f0';

    expect(
      fromPageLayoutWidgetConfigurationToUniversalConfiguration({
        configuration: {
          configurationType: WidgetConfigurationType.FIELD,
          fieldMetadataId,
          fieldDisplayMode: FieldDisplayMode.TABLE,
          isUIEditable: false,
        },
        fieldMetadataUniversalIdentifierById: {
          [fieldMetadataId]: fieldMetadataUniversalIdentifier,
        },
      }),
    ).toMatchObject({
      fieldMetadataId: fieldMetadataUniversalIdentifier,
      isUIEditable: false,
    });
  });

  it('should preserve disabled widget content editing on record table configurations', () => {
    expect(
      fromPageLayoutWidgetConfigurationToUniversalConfiguration({
        configuration: {
          configurationType: WidgetConfigurationType.RECORD_TABLE,
          isUIEditable: false,
        },
        fieldMetadataUniversalIdentifierById: {},
      }),
    ).toMatchObject({
      isUIEditable: false,
    });
  });
});

describe('fields group from relation configuration @custom', () => {
  it('serializes the relation using its universal identifier', () => {
    expect(
      fromPageLayoutWidgetConfigurationToUniversalConfiguration({
        configuration: {
          configurationType: WidgetConfigurationType.FIELDS_GROUP_FROM_RELATION,
          relationFieldMetadataId: RELATION_FIELD_ID,
          nestedRelationFieldMetadataId: TARGET_TEXT_FIELD_ID,
          isLabelWidthAutoFit: true,
          newFieldDefaultVisibility: false,
          viewId: null,
        },
        fieldMetadataUniversalIdentifierById,
      }),
    ).toEqual({
      configurationType: WidgetConfigurationType.FIELDS_GROUP_FROM_RELATION,
      relationFieldMetadataUniversalIdentifier:
        RELATION_FIELD_UNIVERSAL_IDENTIFIER,
      nestedRelationFieldMetadataUniversalIdentifier:
        TARGET_TEXT_FIELD_UNIVERSAL_IDENTIFIER,
      isLabelWidthAutoFit: true,
      newFieldDefaultVisibility: false,
      viewUniversalIdentifier: null,
    });
  });
  it('accepts two plain many-to-one hops and rejects polymorphic, to-many, and junction hops', () => {
    const firstHop = {
      isActive: true,
      type: FieldMetadataType.RELATION,
      universalSettings: { relationType: RelationType.MANY_TO_ONE },
      objectMetadataUniversalIdentifier: 'page-object',
      relationTargetObjectMetadataUniversalIdentifier: 'intermediate-object',
    };
    const secondHop = {
      ...firstHop,
      objectMetadataUniversalIdentifier: 'intermediate-object',
      relationTargetObjectMetadataUniversalIdentifier: 'final-object',
    };
    const validate = (hops: (typeof firstHop)[]) =>
      validateFieldsGroupFromRelationFlatPageLayoutWidget({
        flatEntityToValidate: {
          title: 'Related fields',
          objectMetadataUniversalIdentifier: 'final-object',
          pageLayoutTabUniversalIdentifier: 'tab',
          universalConfiguration: {
            configurationType:
              WidgetConfigurationType.FIELDS_GROUP_FROM_RELATION,
            relationFieldMetadataUniversalIdentifier: 'first',
            nestedRelationFieldMetadataUniversalIdentifier: 'second',
            viewUniversalIdentifier: RELATION_FIELD_ID,
          },
        },
        optimisticFlatEntityMapsAndRelatedFlatEntityMaps: {
          flatFieldMetadataMaps: {
            byUniversalIdentifier: { first: hops[0], second: hops[1] },
          },
          flatPageLayoutTabMaps: {
            byUniversalIdentifier: {
              tab: { pageLayoutUniversalIdentifier: 'page' },
            },
          },
          flatPageLayoutMaps: {
            byUniversalIdentifier: {
              page: {
                type: PageLayoutType.RECORD_PAGE,
                objectMetadataUniversalIdentifier: 'page-object',
              },
            },
          },
          flatViewMaps: {
            byUniversalIdentifier: {
              [RELATION_FIELD_ID]: {
                objectMetadataUniversalIdentifier: 'final-object',
              },
            },
          },
        },
      } as unknown as ValidateFlatPageLayoutWidgetTypeSpecificitiesForCreationArgs);
    expect(validate([firstHop, secondHop])).toEqual([]);
    for (const hopIndex of [0, 1]) {
      for (const invalidHop of [
        { type: FieldMetadataType.MORPH_RELATION },
        { universalSettings: { relationType: RelationType.ONE_TO_MANY } },
        {
          universalSettings: {
            relationType: RelationType.MANY_TO_ONE,
            junctionTargetFieldUniversalIdentifier: 'junction-field',
          },
        },
      ]) {
        const hops = [firstHop, secondHop].map((hop, index) =>
          index === hopIndex ? { ...hop, ...invalidHop } : hop,
        );
        expect(validate(hops)).not.toEqual([]);
      }
    }
  });
});

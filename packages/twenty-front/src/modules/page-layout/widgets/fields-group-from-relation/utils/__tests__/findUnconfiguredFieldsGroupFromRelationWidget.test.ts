import { findUnconfiguredFieldsGroupFromRelationWidget } from '@/page-layout/widgets/fields-group-from-relation/utils/findUnconfiguredFieldsGroupFromRelationWidget';
import { createDefaultFieldsGroupFromRelationWidget } from '@/page-layout/widgets/fields-group-from-relation/utils/createDefaultFieldsGroupFromRelationWidget';
import {
  makeDraft,
  makeTab,
  makeWidget,
} from '@/page-layout/testing/pageLayoutDraftFixtures';

const widget = createDefaultFieldsGroupFromRelationWidget({
  id: 'widget',
  pageLayoutTabId: 'tab',
  objectMetadataId: 'company',
  positionIndex: 0,
});

describe('findUnconfiguredFieldsGroupFromRelationWidget @custom', () => {
  it('accepts missing drafts and ordinary fields widgets', () => {
    expect(
      findUnconfiguredFieldsGroupFromRelationWidget(undefined),
    ).toBeUndefined();
    expect(
      findUnconfiguredFieldsGroupFromRelationWidget(
        makeDraft([makeTab('tab', [makeWidget('fields', 0)])]),
      ),
    ).toBeUndefined();
  });

  it.each([
    { relationFieldMetadataId: '', viewId: 'view' },
    { relationFieldMetadataId: 'relation', viewId: '' },
  ])('finds a widget missing a source or view: %s', (configuration) => {
    const unconfigured = {
      ...widget,
      configuration: { ...widget.configuration, ...configuration },
    };
    expect(
      findUnconfiguredFieldsGroupFromRelationWidget(
        makeDraft([makeTab('tab', [unconfigured])]),
      ),
    ).toBe(unconfigured);
  });

  it('accepts a configured widget', () => {
    const configured = {
      ...widget,
      configuration: {
        ...widget.configuration,
        relationFieldMetadataId: 'relation',
        viewId: 'view',
      },
    };
    expect(
      findUnconfiguredFieldsGroupFromRelationWidget(
        makeDraft([makeTab('tab', [configured])]),
      ),
    ).toBeUndefined();
  });

  it('rejects a widget with the wrong configuration type', () => {
    const unconfigured = {
      ...widget,
      configuration: makeWidget('fields', 0).configuration,
    };
    expect(
      findUnconfiguredFieldsGroupFromRelationWidget(
        makeDraft([makeTab('tab', [unconfigured])]),
      ),
    ).toBe(unconfigured);
  });
});

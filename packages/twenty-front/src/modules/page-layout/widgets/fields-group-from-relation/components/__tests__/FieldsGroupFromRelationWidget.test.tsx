import { isPageLayoutWidgetReadable } from '@/page-layout/utils/isPageLayoutWidgetReadable';
import { getFieldsGroupFromRelationSources } from '@/page-layout/widgets/fields-group-from-relation/utils/getFieldsGroupFromRelationSources';
import { getDefaultObjectPermissions } from '@/object-metadata/utils/getDefaultObjectPermissions';
import { type ObjectRecordsPermissions } from 'twenty-shared/types';
import { isDefined } from 'twenty-shared/utils';
import { FieldsGroupFromRelationWidget } from '@/page-layout/widgets/fields-group-from-relation/components/FieldsGroupFromRelationWidget';
import { createDefaultFieldsGroupFromRelationWidget } from '@/page-layout/widgets/fields-group-from-relation/utils/createDefaultFieldsGroupFromRelationWidget';
import { render, screen } from '@testing-library/react';
import { getMockObjectMetadataItemOrThrow } from '~/testing/utils/getMockObjectMetadataItemOrThrow';
import { getTestEnrichedObjectMetadataItemsMock } from '~/testing/utils/getTestEnrichedObjectMetadataItemsMock';

const mockPerson = getMockObjectMetadataItemOrThrow('person');
const mockCompany = getMockObjectMetadataItemOrThrow('company');
const mockObjects = getTestEnrichedObjectMetadataItemsMock();
const mockCompanyField = mockPerson.readableFields.find(
  (field) => field.name === 'company',
)!;
let mockPointedRecordId: string | null = 'company-record';
let mockRestrictedNames: string[] = [];
let mockSourceReadable = true;

jest.mock('@/object-metadata/hooks/useObjectMetadataItem', () => ({
  useObjectMetadataItem: () => ({
    objectMetadataItem: {
      ...mockPerson,
      readableFields: mockSourceReadable ? mockPerson.readableFields : [],
    },
  }),
}));
jest.mock('@/object-metadata/hooks/useObjectMetadataItems', () => ({
  useObjectMetadataItems: () => ({ objectMetadataItems: mockObjects }),
}));
jest.mock('@/ui/layout/contexts/useTargetRecord', () => ({
  useTargetRecord: () => ({
    id: 'person-record',
    targetObjectNameSingular: 'person',
  }),
}));
jest.mock(
  '@/ui/utilities/state/jotai/hooks/useAtomFamilySelectorValue',
  () => ({ useAtomFamilySelectorValue: () => mockPointedRecordId }),
);
jest.mock(
  '@/object-record/record-store/hooks/useRecordRestrictedFieldNames',
  () => ({ useRecordRestrictedFieldNames: () => mockRestrictedNames }),
);
jest.mock(
  '@/page-layout/widgets/fields-group-from-relation/components/FieldsGroupFromRelationWidgetRecord',
  () => ({
    FieldsGroupFromRelationWidgetRecord: ({
      objectNameSingular,
      recordId,
    }: {
      objectNameSingular: string;
      recordId: string;
    }) => (
      <div role="status">
        {objectNameSingular}:{recordId}
      </div>
    ),
  }),
);

const makeWidget = (relationFieldMetadataId = mockCompanyField.id) => {
  const widget = createDefaultFieldsGroupFromRelationWidget({
    id: 'widget',
    pageLayoutTabId: 'tab',
    positionIndex: 0,
    objectMetadataId: mockCompany.id,
  });
  if (
    widget.configuration.__typename !== 'FieldsGroupFromRelationConfiguration'
  ) {
    throw new Error('Missing related fields configuration');
  }
  return {
    ...widget,
    configuration: { ...widget.configuration, relationFieldMetadataId },
  };
};

describe('FieldsGroupFromRelationWidget @custom', () => {
  beforeEach(() => {
    mockPointedRecordId = 'company-record';
    mockRestrictedNames = [];
    mockSourceReadable = true;
  });

  it('hides a chain when any hop field or object cannot be read', () => {
    const nestedSource = getFieldsGroupFromRelationSources(
      mockCompany,
      mockObjects,
    )[0];
    if (!isDefined(nestedSource)) {
      throw new Error('Missing nested relation fixture');
    }
    const widget = makeWidget();
    widget.objectMetadataId = nestedSource.objectMetadataItem.id;
    widget.configuration.nestedRelationFieldMetadataId =
      nestedSource.fieldMetadataId;
    const permissions: Record<string, ObjectRecordsPermissions> =
      Object.fromEntries(
        mockObjects.map((object) => [object.id, getDefaultObjectPermissions()]),
      );
    const isReadable = () =>
      isPageLayoutWidgetReadable({
        widget,
        pageObjectMetadataId: mockPerson.id,
        objectMetadataItems: mockObjects,
        viewsByIdMap: new Map(),
        objectPermissionsByObjectMetadataId: permissions,
      });
    expect(isReadable()).toBe(true);
    for (const [objectId, fieldId] of [
      [mockPerson.id, mockCompanyField.id],
      [mockCompany.id, nestedSource.fieldMetadataId],
    ]) {
      permissions[objectId].unreadableFields = [fieldId];
      expect(isReadable()).toBe(false);
      permissions[objectId].unreadableFields = [];
    }
    for (const objectId of [
      mockPerson.id,
      mockCompany.id,
      nestedSource.objectMetadataItem.id,
    ]) {
      permissions[objectId].canReadAllRecords = false;
      expect(isReadable()).toBe(false);
      permissions[objectId].canReadAllRecords = true;
    }
  });

  it('loads exactly the selected related object and record', () => {
    render(<FieldsGroupFromRelationWidget widget={makeWidget()} />);
    expect(screen.getByRole('status')).toHaveTextContent(
      'company:company-record',
    );
  });

  it('renders no body until a relation is configured', () => {
    const { container } = render(
      <FieldsGroupFromRelationWidget widget={makeWidget('')} />,
    );
    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it.each([
    'no link',
    'record restricted',
    'source unreadable',
    'invalid relation',
  ])('does not load the linked record for %s', (scenario) => {
    if (scenario === 'no link') {
      mockPointedRecordId = null;
    }
    if (scenario === 'record restricted') {
      mockRestrictedNames = ['company'];
    }
    if (scenario === 'source unreadable') {
      mockSourceReadable = false;
    }
    const { container } = render(
      <FieldsGroupFromRelationWidget
        widget={makeWidget(
          scenario === 'invalid relation' ? 'unknown' : mockCompanyField.id,
        )}
      />,
    );
    expect(container).toBeEmptyDOMElement();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('does not allocate a fields view until a source is selected', () => {
    expect(
      createDefaultFieldsGroupFromRelationWidget({
        id: 'widget',
        pageLayoutTabId: 'tab',
        positionIndex: 0,
        objectMetadataId: mockPerson.id,
      }).configuration,
    ).toMatchObject({ viewId: null, relationFieldMetadataId: '' });
  });
});

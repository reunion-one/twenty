import { FieldsGroupFromRelationWidgetRecord } from '@/page-layout/widgets/fields-group-from-relation/components/FieldsGroupFromRelationWidgetRecord';
import {
  LayoutRenderingProvider,
  useLayoutRenderingContext,
} from '@/ui/layout/contexts/LayoutRenderingContext';
import { recordLoadingFamilyState } from '@/object-record/record-store/states/recordLoadingFamilyState';
import { render, screen } from '@testing-library/react';
import { getDefaultStore } from 'jotai';
import { PageLayoutType } from '~/generated-metadata/graphql';

const mockFindOneRecord = jest.fn();
const mockUpsertRecordsInStore = jest.fn();
jest.mock('@/object-record/hooks/useFindOneRecord', () => ({
  useFindOneRecord: (args: unknown) => mockFindOneRecord(args),
}));
jest.mock('@/object-record/record-store/hooks/useUpsertRecordsInStore', () => ({
  useUpsertRecordsInStore: () => ({
    upsertRecordsInStore: mockUpsertRecordsInStore,
  }),
}));

jest.mock(
  '@/page-layout/widgets/components/PageLayoutWidgetErrorDisplay',
  () => ({
    PageLayoutWidgetErrorDisplay: () => (
      <div role="alert">Native widget error</div>
    ),
  }),
);

const Target = () => {
  const { targetRecordIdentifier } = useLayoutRenderingContext();
  return (
    <div>
      {targetRecordIdentifier?.targetObjectNameSingular}:
      {targetRecordIdentifier?.id}
    </div>
  );
};
const renderRelated = () =>
  render(
    <LayoutRenderingProvider
      value={{
        layoutType: PageLayoutType.RECORD_PAGE,
        targetRecordIdentifier: {
          id: 'person-id',
          targetObjectNameSingular: 'person',
        },
      }}
    >
      <FieldsGroupFromRelationWidgetRecord
        widgetId="widget-id"
        objectNameSingular="company"
        recordId="company-id"
      >
        <Target />
      </FieldsGroupFromRelationWidgetRecord>
      <Target />
    </LayoutRenderingProvider>,
  );

describe('FieldsGroupFromRelationWidgetRecord @custom', () => {
  beforeEach(() => {
    jest.resetAllMocks();
  });
  it('loads the linked record and changes context only inside the widget', () => {
    const record = { id: 'company-id', name: 'Company' };
    mockFindOneRecord.mockReturnValue({ record, loading: false });
    renderRelated();
    expect(screen.getByText('company:company-id')).toBeVisible();
    expect(screen.getByText('person:person-id')).toBeVisible();
    expect(mockUpsertRecordsInStore).toHaveBeenCalledWith({
      partialRecords: [record],
    });
    expect(mockFindOneRecord).toHaveBeenCalledWith({
      objectNameSingular: 'company',
      objectRecordId: 'company-id',
    });
  });
  it('renders the linked record context while loading, never parent data', () => {
    mockFindOneRecord.mockReturnValue({ loading: true });
    renderRelated();
    expect(screen.getByText('company:company-id')).toBeVisible();
    expect(screen.getAllByText('person:person-id')).toHaveLength(1);
  });
  it('clears the linked record loading state when unmounted mid-load', () => {
    mockFindOneRecord.mockReturnValue({ loading: true });
    const loadingAtom = recordLoadingFamilyState.atomFamily('company-id');
    const { unmount } = renderRelated();
    expect(getDefaultStore().get(loadingAtom)).toBe(true);
    unmount();
    expect(getDefaultStore().get(loadingAtom)).toBe(false);
  });
  it('does not render fields when the linked record is unavailable', () => {
    mockFindOneRecord.mockReturnValue({ loading: false });
    renderRelated();
    expect(screen.getByText('person:person-id')).toBeVisible();
    expect(screen.queryByText('No record')).not.toBeInTheDocument();
    expect(screen.queryByText('company:company-id')).toBeNull();
  });
  it('uses the native widget error display on a failed load', () => {
    mockFindOneRecord.mockReturnValue({
      error: new Error('Failed'),
      loading: false,
      refetch: jest.fn(),
    });
    renderRelated();
    expect(screen.getByRole('alert')).toHaveTextContent('Native widget error');
    expect(
      screen.queryByRole('button', { name: 'Retry' }),
    ).not.toBeInTheDocument();
  });
});

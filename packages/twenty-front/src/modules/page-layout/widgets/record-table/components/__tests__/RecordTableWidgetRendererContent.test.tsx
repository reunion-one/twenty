import { RecordTableWidgetContext } from '@/object-record/record-table-widget/contexts/RecordTableWidgetContext';
import { useListenToRelationPathRecordOperation } from '@/page-layout/widgets/field/relation-path/useListenToRelationPathRecordOperation';
import { useFieldWidgetRelationPath } from '@/page-layout/widgets/field/relation-path/useFieldWidgetRelationPath';
import { FieldWidgetRelationTable } from '@/page-layout/widgets/field/components/FieldWidgetRelationTable';
import { formatFieldMetadataItemAsColumnDefinition } from '@/object-metadata/utils/formatFieldMetadataItemAsColumnDefinition';
import { type FieldDefinition } from '@/object-record/record-field/ui/types/FieldDefinition';
import { type FieldRelationMetadata } from '@/object-record/record-field/ui/types/FieldMetadata';
import { getMockObjectMetadataItemOrThrow } from '~/testing/utils/getMockObjectMetadataItemOrThrow';
import { getTestEnrichedObjectMetadataItemsMock } from '~/testing/utils/getTestEnrichedObjectMetadataItemsMock';

import { act, render, renderHook, screen } from '@testing-library/react';

import { RecordTableWidgetRendererContent } from '@/page-layout/widgets/record-table/components/RecordTableWidgetRendererContent';
import {
  FieldDisplayMode,
  WidgetType,
  ViewCalendarLayout,
  ViewType,
} from '~/generated-metadata/graphql';

const mockListenToRecordOperation = jest.fn();
jest.mock(
  '@/browser-event/hooks/useListenToObjectRecordOperationBrowserEvent',
  () => ({
    useListenToObjectRecordOperationBrowserEvent: (options: unknown) =>
      mockListenToRecordOperation(options),
  }),
);
const mockUseViewById = jest.fn();
const mockUseCurrentWidget = jest.fn();
jest.mock('@/page-layout/widgets/hooks/useCurrentWidget', () => ({
  useCurrentWidget: () => mockUseCurrentWidget(),
}));
jest.mock('@/object-metadata/hooks/useObjectMetadataItems', () => ({
  useObjectMetadataItems: () => ({
    objectMetadataItems: getTestEnrichedObjectMetadataItemsMock(),
  }),
}));
jest.mock('@/object-record/hooks/useObjectPermissions', () => ({
  useObjectPermissions: () => ({ objectPermissionsByObjectMetadataId: {} }),
}));
jest.mock('@/ui/layout/hooks/useWorkspaceSurface', () => ({
  useWorkspaceSurface: () => ({ type: 'main' }),
}));
jest.mock(
  '@/ui/utilities/state/jotai/hooks/useAtomFamilySelectorValue',
  () => ({ useAtomFamilySelectorValue: () => 'intermediate-record' }),
);
const mockIsPageLayoutInEditMode = jest.fn();

jest.mock('@/object-metadata/hooks/useObjectMetadataItemById', () => ({
  useObjectMetadataItemById: jest.fn(() => ({
    objectMetadataItem: { nameSingular: 'company' },
  })),
}));
jest.mock('@/page-layout/hooks/useIsPageLayoutInEditMode', () => ({
  useIsPageLayoutInEditMode: () => mockIsPageLayoutInEditMode(),
}));
jest.mock(
  '@/ui/utilities/state/jotai/hooks/useAtomComponentFamilySelectorValue',
  () => ({ useAtomComponentFamilySelectorValue: jest.fn(() => undefined) }),
);
jest.mock('@/views/hooks/useViewById', () => ({
  useViewById: () => mockUseViewById(),
}));
jest.mock(
  '@/object-record/record-table-widget/components/RecordTableWidgetProvider',
  () => ({
    RecordTableWidgetProvider: ({
      children,
      isAddNewHidden,
    }: {
      children: React.ReactNode;
      isAddNewHidden?: boolean;
    }) => (
      <>
        {children}
        {isAddNewHidden !== true && <button>Add New</button>}
      </>
    ),
  }),
);
jest.mock(
  '@/object-record/record-table-widget/components/RecordTableWidget',
  () => ({
    RecordTableWidget: ({ isUIEditable }: { isUIEditable: boolean }) => (
      <div>
        record table widget{isUIEditable && <span>editable cells</span>}
      </div>
    ),
  }),
);
jest.mock(
  '@/object-record/record-board-widget/components/RecordBoardWidget',
  () => ({ RecordBoardWidget: () => <div>record board widget</div> }),
);
jest.mock(
  '@/object-record/record-list-widget/components/RecordListWidget',
  () => ({
    RecordListWidget: () => <div>record list widget</div>,
  }),
);
jest.mock(
  '@/object-record/record-calendar-widget/components/RecordCalendarWidget',
  () => ({
    RecordCalendarWidget: ({ isReadOnly }: { isReadOnly: boolean }) => (
      <div>
        record calendar widget
        <button disabled={isReadOnly}>Create calendar record</button>
      </div>
    ),
  }),
);

const renderWidgetForViewType = (viewType: ViewType | undefined) => {
  mockUseViewById.mockReturnValue({
    view:
      viewType === undefined ? undefined : { id: 'view-id', type: viewType },
  });

  render(
    <RecordTableWidgetRendererContent
      objectMetadataId="object-metadata-id"
      viewId="view-id"
      widgetId="widget-id"
    />,
  );
};

describe('RecordTableWidgetRendererContent', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockIsPageLayoutInEditMode.mockReturnValue(false);
  });

  it.each([
    [ViewCalendarLayout.DAY, false, false],
    [ViewCalendarLayout.WEEK, false, false],
    [ViewCalendarLayout.MONTH, false, true],
    [ViewCalendarLayout.DAY, true, true],
    [ViewCalendarLayout.WEEK, true, true],
  ])(
    'renders %s with edit mode %s as read-only %s',
    (calendarLayout, isEditMode, isReadOnly) => {
      mockIsPageLayoutInEditMode.mockReturnValue(isEditMode);
      mockUseViewById.mockReturnValue({
        view: { id: 'view-id', type: ViewType.CALENDAR_WIDGET, calendarLayout },
      });

      render(
        <RecordTableWidgetRendererContent
          objectMetadataId="object-metadata-id"
          viewId="view-id"
          widgetId="widget-id"
        />,
      );

      const createButton = screen.getByRole('button', {
        name: 'Create calendar record',
      });

      if (isReadOnly) {
        expect(createButton).toBeDisabled();
      } else {
        expect(createButton).toBeEnabled();
      }
    },
  );

  it.each([
    [ViewType.TABLE_WIDGET, 'record table widget'],
    [ViewType.KANBAN_WIDGET, 'record board widget'],
    [ViewType.LIST_WIDGET, 'record list widget'],
    [ViewType.CALENDAR_WIDGET, 'record calendar widget'],
  ])('should render %s with its own widget', (viewType, expectedWidget) => {
    renderWidgetForViewType(viewType);

    expect(screen.getByText(expectedWidget)).toBeVisible();
  });

  it('should render a non-widget list view as a list', () => {
    renderWidgetForViewType(ViewType.LIST);

    expect(screen.getByText('record list widget')).toBeVisible();
  });

  it('should render a widget with no view as a table', () => {
    renderWidgetForViewType(undefined);

    expect(screen.getByText('record table widget')).toBeVisible();
  });
});

describe('Field widget many-to-one terminal table @custom', () => {
  it('hides Add New for a many-to-one last hop while keeping the table', () => {
    const person = getMockObjectMetadataItemOrThrow('person');
    const source = getMockObjectMetadataItemOrThrow('company').fields.find(
      (field) => field.name === 'people',
    )!;
    const nestedField = person.fields.find(
      (field) => field.name === 'company',
    )!;
    const configuration = {
      __typename: 'FieldConfiguration',
      viewId: 'view-id',
      fieldDisplayMode: FieldDisplayMode.TABLE,
      nestedRelationFieldMetadataId: nestedField.id,
    };
    mockUseCurrentWidget.mockReturnValue({
      id: 'widget',
      type: WidgetType.FIELD,
      configuration,
    });
    mockIsPageLayoutInEditMode.mockReturnValue(false);
    mockUseViewById.mockReturnValue({
      view: {
        id: 'view-id',
        type: ViewType.TABLE_WIDGET,
        objectMetadataId: source.relation!.sourceObjectMetadata.id,
      },
    });
    const fieldDefinition = formatFieldMetadataItemAsColumnDefinition({
      field: source,
      objectMetadataItem: getMockObjectMetadataItemOrThrow('company'),
      position: 0,
    }) as FieldDefinition<FieldRelationMetadata>;
    const { rerender } = render(
      <FieldWidgetRelationTable
        recordId="company-record"
        fieldDefinition={fieldDefinition}
      />,
    );
    expect(screen.getByText('record table widget')).toBeVisible();
    expect(screen.getByText('editable cells')).toBeVisible();
    expect(
      screen.queryByRole('button', { name: 'Add New' }),
    ).not.toBeInTheDocument();
    const toManyField = person.fields.find(
      (field) => field.name === 'pointOfContactForOpportunities',
    )!;
    mockUseCurrentWidget.mockReturnValue({
      id: 'widget',
      type: WidgetType.FIELD,
      configuration: {
        ...configuration,
        nestedRelationFieldMetadataId: toManyField.id,
      },
    });
    mockUseViewById.mockReturnValue({
      view: {
        id: 'view-id',
        type: ViewType.TABLE_WIDGET,
        objectMetadataId: toManyField.relation?.targetObjectMetadata.id,
      },
    });
    rerender(
      <FieldWidgetRelationTable
        recordId="company-record"
        fieldDefinition={fieldDefinition}
      />,
    );
    expect(
      screen.queryByRole('button', { name: 'Add New' }),
    ).not.toBeInTheDocument();
  });
});

describe('single-parent creation defaults @custom', () => {
  it('hides Add New for a chained morph inverse and includes its object in refresh @custom', () => {
    const source = getMockObjectMetadataItemOrThrow('person').fields.find(
      (field) => field.name === 'company',
    )!;
    const nested = getMockObjectMetadataItemOrThrow('company').fields.find(
      (field) => field.name === 'attachments',
    )!;
    const { result } = renderHook(() =>
      useFieldWidgetRelationPath({
        fieldMetadataId: source.id,
        nestedRelationFieldMetadataId: nested.id,
        recordId: 'person-record',
      }),
    );
    expect(result.current?.scopeFilter).toEqual({
      targetCompany: { people: { id: { eq: 'person-record' } } },
    });
    expect(result.current?.isAddNewHidden).toBe(true);
    expect(result.current?.relationRecordInput).toBeUndefined();
    expect(result.current?.junctionCreateThrough).toBeUndefined();
    expect(result.current?.relationPathObjectMetadataIds).toContain(
      getMockObjectMetadataItemOrThrow('attachment').id,
    );
  });

  it('prefills a plain last inverse and creates through a last junction with the same parent @custom', () => {
    const person = getMockObjectMetadataItemOrThrow('person');
    const company = getMockObjectMetadataItemOrThrow('company');
    const source = person.fields.find((field) => field.name === 'company')!;
    const manyField = company.fields.find((field) => field.name === 'people')!;
    const junctionField = company.fields.find(
      (field) => field.name === 'previousEmployees',
    )!;
    const { result, rerender } = renderHook(
      ({ nestedFieldMetadataId }) =>
        useFieldWidgetRelationPath({
          fieldMetadataId: source.id,
          nestedRelationFieldMetadataId: nestedFieldMetadataId,
          recordId: 'person-record',
        }),
      { initialProps: { nestedFieldMetadataId: manyField.id } },
    );
    expect(result.current?.isAddNewHidden).toBe(false);
    expect(result.current?.relationRecordInput).toEqual({
      companyId: 'intermediate-record',
    });
    rerender({ nestedFieldMetadataId: junctionField.id });
    expect(result.current?.isAddNewHidden).toBe(false);
    expect(result.current?.junctionCreateThrough?.sourceRecordId).toBe(
      'intermediate-record',
    );
    expect(
      result.current?.junctionCreateThrough?.junctionObjectMetadataNameSingular,
    ).toBe('employmentHistory');
  });
});

describe('relation path refresh @custom', () => {
  it('refreshes every path object for writes and restore without create-through @custom', () => {
    jest.useFakeTimers();
    const refresh = jest.fn();
    const { unmount } = renderHook(
      () => useListenToRelationPathRecordOperation(refresh),
      {
        wrapper: ({ children }) => (
          <RecordTableWidgetContext.Provider
            value={{
              widgetId: 'path-widget',
              isPageLayoutInEditMode: false,
              updateViewDraft: () => {},
              updateViewDraftField: () => {},
              relationPathObjectMetadataIds: ['source', 'junction', 'target'],
            }}
          >
            {children}
          </RecordTableWidgetContext.Provider>
        ),
      },
    );
    const listener =
      mockListenToRecordOperation.mock.calls.at(-1)![0]
        .onObjectRecordOperationBrowserEvent;
    act(() => {
      listener({
        objectMetadataItem: { id: 'unrelated' },
        operation: { type: 'create-one' },
      });
      jest.advanceTimersByTime(1000);
    });
    expect(refresh).not.toHaveBeenCalled();
    let expectedCalls = 0;
    for (const type of [
      'create-one',
      'update-one',
      'delete-one',
      'restore-one',
    ]) {
      for (const id of ['source', 'junction', 'target']) {
        act(() => {
          listener({ objectMetadataItem: { id }, operation: { type } });
          listener({ objectMetadataItem: { id }, operation: { type } });
          jest.advanceTimersByTime(1000);
        });
        expect(refresh).toHaveBeenCalledTimes(++expectedCalls);
      }
    }
    unmount();
    jest.useRealTimers();
  });
});

describe('one-hop Attachments defaults @custom', () => {
  it('uses the concrete inverse column for scope and creation @custom', () => {
    const source = getMockObjectMetadataItemOrThrow('company').fields.find(
      (field) => field.name === 'attachments',
    )!;
    const { result } = renderHook(() =>
      useFieldWidgetRelationPath({
        fieldMetadataId: source.id,
        recordId: 'company-record',
      }),
    );
    expect(result.current?.scopeFilter).toEqual({
      targetCompanyId: { eq: 'company-record' },
    });
    expect(result.current?.relationRecordInput).toEqual({
      targetCompanyId: 'company-record',
    });
  });
});

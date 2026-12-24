import { PageLayoutRendererContent } from '@/page-layout/components/PageLayoutRendererContent';
import { PageLayoutComponentInstanceContext } from '@/page-layout/states/contexts/PageLayoutComponentInstanceContext';
import { pageLayoutIsInitializedComponentState } from '@/page-layout/states/pageLayoutIsInitializedComponentState';
import { pageLayoutPersistedComponentState } from '@/page-layout/states/pageLayoutPersistedComponentState';
import { pageLayoutTabPositionsComponentState } from '@/page-layout/states/pageLayoutTabPositionsComponentState';
import {
  makeDraft,
  makeTab,
} from '@/page-layout/testing/pageLayoutDraftFixtures';
import { LayoutRenderingProvider } from '@/ui/layout/contexts/LayoutRenderingContext';
import { render, screen } from '@testing-library/react';
import { createStore, Provider } from 'jotai';
import { FieldMetadataType } from 'twenty-shared/types';
import { PageLayoutType } from '~/generated-metadata/graphql';

let mockLoading: boolean;
let mockRecord: { amount: number } | undefined;
let mockIsEditMode: boolean;

jest.mock(
  '@/object-record/record-show/hooks/useRecordShowPageResource',
  () => ({
    useRecordShowPageResource: () => ({
      record: mockRecord,
      loading: mockLoading,
    }),
  }),
);

jest.mock('@/page-layout/hooks/useWidgetVisibilityFields', () => ({
  useWidgetVisibilityFields: () => [
    {
      name: 'amount',
      universalIdentifier: 'amount-id',
      type: FieldMetadataType.NUMBER,
    },
  ],
}));

jest.mock(
  '@/conditional-availability/conditional-availability-user-context/hooks/useConditionalAvailabilityCurrentUserContext',
  () => ({
    useConditionalAvailabilityCurrentUserContext: () => ({
      currentRole: { universalIdentifier: null },
    }),
  }),
);

jest.mock('@/ui/layout/hooks/useWorkspaceSurface', () => ({
  useWorkspaceSurface: () => ({ type: 'main' }),
}));

jest.mock('twenty-ui/utilities', () => ({
  useIsMobile: () => false,
}));

jest.mock('@/page-layout/hooks/useIsPageLayoutInEditMode', () => ({
  useIsPageLayoutInEditMode: () => mockIsEditMode,
}));

jest.mock('@/page-layout/components/PageLayoutTabsRenderer', () => ({
  PageLayoutTabsRenderer: () => <button>Home</button>,
}));

const setup = (hasFormula = true) => {
  const instanceId = 'tab-positions-test';
  const store = createStore();
  const positionsAtom = pageLayoutTabPositionsComponentState.atomFamily({
    instanceId,
  });
  const draft = makeDraft([
    makeTab('home', [], 10, undefined, {
      positionFormula: hasFormula ? 'amount' : null,
    }),
  ]);

  store.set(
    pageLayoutIsInitializedComponentState.atomFamily({ instanceId }),
    true,
  );
  store.set(pageLayoutPersistedComponentState.atomFamily({ instanceId }), {
    ...draft,
    applicationId: 'application',
    isSystemSideEffect: false,
    universalIdentifier: 'layout',
    createdAt: '2026-12-24T00:00:00Z',
    updatedAt: '2026-12-24T00:00:00Z',
  });

  const content = (recordId = 'record') => (
    <Provider store={store}>
      <PageLayoutComponentInstanceContext.Provider value={{ instanceId }}>
        <LayoutRenderingProvider
          value={{
            targetRecordIdentifier: {
              id: recordId,
              targetObjectNameSingular: 'company',
            },
            layoutType: PageLayoutType.RECORD_PAGE,
          }}
        >
          <PageLayoutRendererContent />
        </LayoutRenderingProvider>
      </PageLayoutComponentInstanceContext.Provider>
    </Provider>
  );

  return { content, readPositions: () => store.get(positionsAtom) };
};

describe('PageLayoutRendererContent and PageLayoutTabPositionsEffect', () => {
  beforeEach(() => {
    mockLoading = false;
    mockRecord = { amount: 5 };
    mockIsEditMode = false;
  });

  it('@custom keeps positions when the open record changes', () => {
    const { content, readPositions } = setup();
    const { rerender } = render(content());

    mockRecord = { amount: 50 };
    rerender(content());

    expect(readPositions()?.positionByTabId.get('home')).toBe(5);
  });

  it('@custom clears and recomputes positions after reopening the page', () => {
    const { content, readPositions } = setup();
    const { unmount } = render(content());

    unmount();
    expect(readPositions()).toBeNull();

    mockRecord = { amount: 50 };
    render(content());
    expect(readPositions()?.positionByTabId.get('home')).toBe(50);
  });

  it('@custom waits again and computes when opening another record in the same instance', () => {
    const { content, readPositions } = setup();
    const { rerender } = render(content());

    mockLoading = true;
    rerender(content('other'));
    expect(screen.queryByRole('button', { name: 'Home' })).toBeNull();
    expect(readPositions()).toBeNull();

    mockLoading = false;
    mockRecord = { amount: 50 };
    rerender(content('other'));
    expect(readPositions()).toEqual({
      recordId: 'other',
      positionByTabId: new Map([['home', 50]]),
    });
  });

  it('@custom stores an empty map when the record is missing', () => {
    mockRecord = undefined;
    const { content, readPositions } = setup();
    render(content());

    expect(readPositions()).toEqual({
      recordId: 'record',
      positionByTabId: new Map(),
    });
  });

  it('@custom waits for positions on a layout with a formula outside edit mode', () => {
    mockLoading = true;
    const { content } = setup();
    const { rerender } = render(content());
    expect(screen.queryByRole('button', { name: 'Home' })).toBeNull();

    mockLoading = false;
    rerender(content());
    expect(screen.getByRole('button', { name: 'Home' })).toBeVisible();
  });

  it('@custom renders immediately on a layout without a formula', () => {
    mockLoading = true;
    const { content, readPositions } = setup(false);
    render(content());

    expect(screen.getByRole('button', { name: 'Home' })).toBeVisible();
    expect(readPositions()).toBeNull();
  });

  it('@custom renders immediately in edit mode and keeps the computed positions when leaving it', () => {
    mockLoading = true;
    mockIsEditMode = true;
    const { content, readPositions } = setup();
    const { rerender } = render(content());
    expect(screen.getByRole('button', { name: 'Home' })).toBeVisible();

    mockLoading = false;
    rerender(content());
    expect(readPositions()?.positionByTabId.get('home')).toBe(5);

    mockIsEditMode = false;
    mockRecord = { amount: 50 };
    rerender(content());
    expect(readPositions()?.positionByTabId.get('home')).toBe(5);
  });
});

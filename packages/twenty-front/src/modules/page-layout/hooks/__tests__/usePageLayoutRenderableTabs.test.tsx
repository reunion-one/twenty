import { PageLayoutComponentInstanceContext } from '@/page-layout/states/contexts/PageLayoutComponentInstanceContext';
import { pageLayoutTabPositionsComponentState } from '@/page-layout/states/pageLayoutTabPositionsComponentState';
import {
  makeTab,
  makeWidget,
} from '@/page-layout/testing/pageLayoutDraftFixtures';
import { createStore, Provider } from 'jotai';
import { type ReactNode } from 'react';
import { usePageLayoutRenderableTabs } from '@/page-layout/hooks/usePageLayoutRenderableTabs';
import { type PageLayoutTab } from '@/page-layout/types/PageLayoutTab';
import { renderHook } from '@testing-library/react';
import { PageLayoutType } from '~/generated-metadata/graphql';

let mockIsMobile = false;
let mockWorkspaceSurfaceType: 'main' | 'side-panel' = 'main';

const homeTab: PageLayoutTab = {
  isSystemSideEffect: false,
  universalIdentifier: 'universal-identifier-mock',
  id: 'home-tab-id',
  applicationId: 'application-id',
  isActive: true,
  pageLayoutId: 'page-layout-id',
  title: 'Home',
  position: 0,
  widgets: [],
  createdAt: '2026-08-07T00:00:00.000Z',
  updatedAt: '2026-08-07T00:00:00.000Z',
};

let mockTabs = [homeTab];
let mockIsEditMode = false;
let mockIsFirstTabPinned = false;
let mockRecordId: string | undefined;

const renderTabs = (positionByTabId: Map<string, number> = new Map()) => {
  const instanceId = 'renderable-tabs';
  const store = createStore();

  if (mockRecordId !== undefined) {
    store.set(pageLayoutTabPositionsComponentState.atomFamily({ instanceId }), {
      recordId: mockRecordId,
      positionByTabId,
    });
  }

  return renderHook(() => usePageLayoutRenderableTabs(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <Provider store={store}>
        <PageLayoutComponentInstanceContext.Provider value={{ instanceId }}>
          {children}
        </PageLayoutComponentInstanceContext.Provider>
      </Provider>
    ),
  });
};

jest.mock('@/object-metadata/hooks/useObjectMetadataItems', () => ({
  useObjectMetadataItems: () => ({ objectMetadataItems: [] }),
}));

jest.mock('@/page-layout/hooks/useCurrentPageLayoutOrThrow', () => ({
  useCurrentPageLayoutOrThrow: () => ({
    currentPageLayout: {
      id: 'page-layout-id',
      type: PageLayoutType.RECORD_PAGE,
      tabs: mockTabs,
      isFirstTabPinned: mockIsFirstTabPinned,
    },
  }),
}));

jest.mock('@/page-layout/hooks/useIsPageLayoutInEditMode', () => ({
  useIsPageLayoutInEditMode: () => mockIsEditMode,
}));

jest.mock('@/ui/layout/contexts/LayoutRenderingContext', () => ({
  useLayoutRenderingContext: () => ({
    targetRecordIdentifier:
      mockRecordId === undefined
        ? undefined
        : { id: mockRecordId, targetObjectNameSingular: 'company' },
  }),
}));

jest.mock('@/ui/layout/hooks/useWorkspaceSurface', () => ({
  useWorkspaceSurface: () => ({ type: mockWorkspaceSurfaceType }),
}));

jest.mock('twenty-ui/utilities', () => ({
  useIsMobile: () => mockIsMobile,
}));

describe('usePageLayoutRenderableTabs', () => {
  beforeEach(() => {
    mockIsMobile = false;
    mockWorkspaceSurfaceType = 'main';
    mockTabs = [homeTab];
    mockIsEditMode = false;
    mockIsFirstTabPinned = false;
    mockRecordId = undefined;
  });

  it.each([
    { context: 'full record page', isMobile: false, surfaceType: 'main' },
    { context: 'mobile record page', isMobile: true, surfaceType: 'main' },
    {
      context: 'record side panel',
      isMobile: false,
      surfaceType: 'side-panel',
    },
  ] as const)(
    'uses the page layout tabs on the $context',
    ({ isMobile, surfaceType }) => {
      mockIsMobile = isMobile;
      mockWorkspaceSurfaceType = surfaceType;

      const { result } = renderTabs();

      expect(result.current.tabsToRenderInTabList).toEqual([homeTab]);
    },
  );

  it('@custom uses the computed first tab as the pinned tab', () => {
    mockRecordId = 'record';
    mockIsFirstTabPinned = true;
    mockTabs = [
      makeTab('home', [makeWidget('home-widget', 0)], 10),
      makeTab('closure', [makeWidget('closure-widget', 0)], 50, undefined, {
        positionFormula: '20',
      }),
    ];

    const { result } = renderTabs(
      new Map([
        ['closure', 5],
        ['home', 1],
      ]),
    );

    expect(result.current.pinnedLeftTab?.id).toBe('closure');
    expect(result.current.tabsToRenderInTabList.map(({ id }) => id)).toEqual([
      'home',
    ]);
  });

  it('@custom breaks equal computed positions by normal position and then id', () => {
    mockRecordId = 'record';
    mockTabs = [
      makeTab('c', [makeWidget('c-widget', 0)], 50, undefined, {
        positionFormula: '20',
      }),
      makeTab('b', [makeWidget('b-widget', 0)], 10),
      makeTab('a', [makeWidget('a-widget', 0)], 10),
    ];

    const { result } = renderTabs(new Map([['c', 10]]));

    expect(result.current.tabsToRenderInTabList.map(({ id }) => id)).toEqual([
      'a',
      'b',
      'c',
    ]);
  });

  it('@custom uses normal positions while editing', () => {
    mockRecordId = 'record';
    mockIsEditMode = true;
    mockIsFirstTabPinned = true;
    mockTabs = [
      makeTab('closure', [], 50, undefined, { positionFormula: '20' }),
      makeTab('home', [], 10),
    ];

    const { result } = renderTabs(new Map([['closure', 5]]));

    expect(result.current.pinnedLeftTab?.id).toBe('home');
  });
});

import { useSetAsPinnedTab } from '@/page-layout/hooks/useSetAsPinnedTab';
import { useMovePageLayoutTab } from '@/page-layout/hooks/useMovePageLayoutTab';
import { pageLayoutDraftComponentState } from '@/page-layout/states/pageLayoutDraftComponentState';
import {
  makeDraft,
  makeTab,
} from '@/page-layout/testing/pageLayoutDraftFixtures';
import { sortTabsByPosition } from '@/page-layout/utils/sortTabsByPosition';
import { act, renderHook } from '@testing-library/react';
import { createStore } from 'jotai';
import { type ReactNode } from 'react';

import {
  PAGE_LAYOUT_TEST_INSTANCE_ID,
  PageLayoutTestWrapper,
} from './PageLayoutTestWrapper';

const renderUseMovePageLayoutTab = (tabs: ReturnType<typeof makeTab>[]) => {
  const store = createStore();

  store.set(
    pageLayoutDraftComponentState.atomFamily({
      instanceId: PAGE_LAYOUT_TEST_INSTANCE_ID,
    }),
    makeDraft(tabs),
  );

  const { result } = renderHook(
    () => ({ ...useMovePageLayoutTab(), ...useSetAsPinnedTab() }),
    {
      wrapper: ({ children }: { children: ReactNode }) => (
        <PageLayoutTestWrapper store={store}>{children}</PageLayoutTestWrapper>
      ),
    },
  );

  const getTabs = () =>
    store.get(
      pageLayoutDraftComponentState.atomFamily({
        instanceId: PAGE_LAYOUT_TEST_INSTANCE_ID,
      }),
    ).tabs;

  const getActiveTabIds = () =>
    sortTabsByPosition(getTabs().filter((tab) => tab.isActive)).map(
      (tab) => tab.id,
    );

  return { result, getActiveTabIds, getTabs };
};

describe('useMovePageLayoutTab', () => {
  it('should swap a tab with its left neighbor', () => {
    const { result, getActiveTabIds } = renderUseMovePageLayoutTab([
      makeTab('tab-1', [], 0),
      makeTab('tab-2', [], 1),
    ]);

    act(() => result.current.moveLeft('tab-2'));

    expect(getActiveTabIds()).toEqual(['tab-2', 'tab-1']);
  });

  it('should swap a tab with its right neighbor', () => {
    const { result, getActiveTabIds } = renderUseMovePageLayoutTab([
      makeTab('tab-1', [], 0),
      makeTab('tab-2', [], 1),
    ]);

    act(() => result.current.moveRight('tab-1'));

    expect(getActiveTabIds()).toEqual(['tab-2', 'tab-1']);
  });

  it('should skip a deleted tab standing between two rendered tabs', () => {
    const { result, getActiveTabIds } = renderUseMovePageLayoutTab([
      makeTab('tab-1', [], 0),
      makeTab('deleted-tab', [], 1, undefined, { isActive: false }),
      makeTab('tab-3', [], 2),
    ]);

    act(() => result.current.moveLeft('tab-3'));

    expect(getActiveTabIds()).toEqual(['tab-3', 'tab-1']);
  });

  it('should leave the first and last rendered tabs where they are', () => {
    const { result, getActiveTabIds } = renderUseMovePageLayoutTab([
      makeTab('tab-1', [], 0),
      makeTab('tab-2', [], 1),
    ]);

    act(() => result.current.moveLeft('tab-1'));
    act(() => result.current.moveRight('tab-2'));

    expect(getActiveTabIds()).toEqual(['tab-1', 'tab-2']);
  });

  it('@custom move right updates only the moved tab when a tab has a formula', () => {
    const { result, getTabs } = renderUseMovePageLayoutTab([
      makeTab('a', [], 10, undefined, { positionFormula: '10' }),
      makeTab('b', [], 20, undefined, { positionFormula: '20' }),
      makeTab('c', [], 50),
    ]);

    act(() => result.current.moveRight('a'));

    expect(getTabs().map(({ position }) => position)).toEqual([35, 20, 50]);
    expect(getTabs().map(({ positionFormula }) => positionFormula)).toEqual([
      null,
      '20',
      undefined,
    ]);
  });

  it('@custom move left renumbers when the new neighbors have equal positions', () => {
    const { result, getTabs } = renderUseMovePageLayoutTab([
      makeTab('a', [], 10),
      makeTab('b', [], 10, undefined, { positionFormula: '20' }),
      makeTab('c', [], 50),
    ]);

    act(() => result.current.moveLeft('c'));

    expect(getTabs().map(({ position }) => position)).toEqual([0, 2, 1]);
  });

  it('@custom clears only the pinned tab formula', () => {
    const { result, getTabs, getActiveTabIds } = renderUseMovePageLayoutTab([
      makeTab('a', [], 10, undefined, { positionFormula: '10' }),
      makeTab('b', [], 20, undefined, { positionFormula: '20' }),
    ]);

    act(() => result.current.setAsPinnedTab('b'));

    expect(getActiveTabIds()).toEqual(['b', 'a']);
    expect(getTabs().map(({ positionFormula }) => positionFormula)).toEqual([
      '10',
      null,
    ]);
  });
});

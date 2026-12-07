import { act, renderHook } from '@testing-library/react';
import { Provider as JotaiProvider } from 'jotai';
import { type ReactNode } from 'react';

import { useStartRecordDrag } from '@/object-record/record-drag/hooks/useStartRecordDrag';
import { draggedRecordIdsComponentState } from '@/object-record/record-drag/states/draggedRecordIdsComponentState';
import { RecordSelectionComponentInstanceContext } from '@/object-record/record-selection/states/contexts/RecordSelectionComponentInstanceContext';
import { recordStoreFamilyState } from '@/object-record/record-store/states/recordStoreFamilyState';
import {
  jotaiStore,
  resetJotaiStore,
} from '@/ui/utilities/state/jotai/jotaiStore';

const instanceId = 'record-index-id';

const Wrapper = ({ children }: { children: ReactNode }) => (
  <JotaiProvider store={jotaiStore}>
    <RecordSelectionComponentInstanceContext.Provider value={{ instanceId }}>
      {children}
    </RecordSelectionComponentInstanceContext.Provider>
  </JotaiProvider>
);

describe('useStartRecordDrag @custom record UI edit lock', () => {
  it('leaves locked records out of a multi-record drag', () => {
    resetJotaiStore();
    jotaiStore.set(recordStoreFamilyState.atomFamily('locked'), {
      __typename: 'Company',
      id: 'locked',
      isLockedForUiEdit: true,
    });

    const { result } = renderHook(() => useStartRecordDrag(), {
      wrapper: Wrapper,
    });

    act(() => {
      result.current.startRecordDrag('unlocked', [
        'unlocked',
        'locked',
        'other',
      ]);
    });

    expect(
      jotaiStore.get(draggedRecordIdsComponentState.atomFamily({ instanceId })),
    ).toEqual(['unlocked', 'other']);
  });
});

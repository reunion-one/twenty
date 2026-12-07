import { useIsRecordReadOnly } from '@/object-record/read-only/hooks/useIsRecordReadOnly';
import { recordStoreFamilyState } from '@/object-record/record-store/states/recordStoreFamilyState';
import { renderHook } from '@testing-library/react';
import { createStore, Provider } from 'jotai';

jest.mock('@/object-record/read-only/hooks/useIsObjectReadOnly', () => ({
  useIsObjectReadOnly: () => false,
}));

describe('useIsRecordReadOnly @custom record UI edit lock', () => {
  it.each([
    { fields: { isLockedForUiEdit: true }, expected: true },
    { fields: { isLockedForUiEdit: false }, expected: false },
    { fields: {}, expected: false },
  ])('returns $expected for $fields', ({ fields, expected }) => {
    const store = createStore();
    const recordId = 'record-1';

    store.set(recordStoreFamilyState.atomFamily(recordId), {
      __typename: 'Company',
      id: recordId,
      ...fields,
    });

    const { result } = renderHook(
      () =>
        useIsRecordReadOnly({ recordId, objectMetadataId: 'company-object' }),
      {
        wrapper: ({ children }) => (
          <Provider store={store}>{children}</Provider>
        ),
      },
    );

    expect(result.current).toBe(expected);
  });
});

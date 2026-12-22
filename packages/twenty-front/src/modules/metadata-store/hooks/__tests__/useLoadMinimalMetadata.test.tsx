import { FIND_MINIMAL_METADATA } from '@/metadata-store/graphql/queries/findMinimalMetadata';
import { useLoadMinimalMetadata } from '@/metadata-store/hooks/useLoadMinimalMetadata';
import { metadataStoreState } from '@/metadata-store/states/metadataStoreState';
import { MockedProvider } from '@apollo/client/testing/react';
import { renderHook } from '@testing-library/react';
import { createStore, Provider as JotaiProvider } from 'jotai';
import { type ReactNode } from 'react';

const FRONT_COMPONENTS_HASH = 'front-components-hash';

const loadStaleEntityKeys = async (cachedFrontComponent: object) => {
  const store = createStore();

  store.set(metadataStoreState.atomFamily('frontComponents'), {
    current: [cachedFrontComponent],
    draft: [],
    status: 'up-to-date',
    currentCollectionHash: FRONT_COMPONENTS_HASH,
  });

  const mocks = [
    {
      request: { query: FIND_MINIMAL_METADATA },
      result: {
        data: {
          minimalMetadata: {
            __typename: 'MinimalMetadata',
            objectMetadataItems: [],
            views: [],
            collectionHashes: [
              {
                __typename: 'CollectionHash',
                collectionName: 'frontComponent',
                hash: FRONT_COMPONENTS_HASH,
              },
            ],
          },
        },
      },
    },
  ];

  const { result } = renderHook(() => useLoadMinimalMetadata(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <JotaiProvider store={store}>
        <MockedProvider mocks={mocks}>{children}</MockedProvider>
      </JotaiProvider>
    ),
  });

  return (await result.current.loadMinimalMetadata())?.staleEntityKeys;
};

describe('useLoadMinimalMetadata', () => {
  it('should refetch front components cached with missing properties even when the hash matches @custom', async () => {
    expect(
      await loadStaleEntityKeys({
        id: 'front-component-id',
        frontComponentSharedDependenciesChecksum: 'checksum',
      }),
    ).toContain('frontComponents');
  });

  it('should not refetch complete front components when the hash matches @custom', async () => {
    expect(
      await loadStaleEntityKeys({
        id: 'front-component-id',
        universalIdentifier: 'front-component-universal-identifier',
      }),
    ).not.toContain('frontComponents');
  });
});

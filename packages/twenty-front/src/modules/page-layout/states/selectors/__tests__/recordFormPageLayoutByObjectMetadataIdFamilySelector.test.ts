import { FieldMetadataType } from 'twenty-shared/types';
import { createStore } from 'jotai';

import { metadataStoreState } from '@/metadata-store/states/metadataStoreState';
import { pageLayoutsWithRelationsSelector } from '@/page-layout/states/pageLayoutsWithRelationsSelector';
import { recordFormPageLayoutByObjectMetadataIdFamilySelector } from '@/page-layout/states/selectors/recordFormPageLayoutByObjectMetadataIdFamilySelector';
import { PageLayoutType } from '~/generated-metadata/graphql';

const OBJECT_METADATA_ID = 'company-object';

const buildWidget = (id: string, isActive: boolean) => ({
  id,
  pageLayoutTabId: 'record-form-tab',
  isActive,
});

describe('recordFormPageLayoutByObjectMetadataIdFamilySelector', () => {
  it('should keep the hidden widgets that record page layouts leave out', () => {
    const store = createStore();

    store.set(metadataStoreState.atomFamily('pageLayouts'), {
      current: [
        {
          id: 'record-form',
          type: PageLayoutType.RECORD_FORM,
          objectMetadataId: OBJECT_METADATA_ID,
          isSystemSideEffect: true,
        },
      ],
      draft: [],
      status: 'up-to-date',
    });
    store.set(metadataStoreState.atomFamily('pageLayoutTabs'), {
      current: [{ id: 'record-form-tab', pageLayoutId: 'record-form' }],
      draft: [],
      status: 'up-to-date',
    });
    store.set(metadataStoreState.atomFamily('pageLayoutWidgets'), {
      current: [
        buildWidget('visible-widget', true),
        buildWidget('hidden-widget', false),
      ],
      draft: [],
      status: 'up-to-date',
    });

    const recordFormPageLayout = store.get(
      recordFormPageLayoutByObjectMetadataIdFamilySelector.selectorFamily({
        objectMetadataId: OBJECT_METADATA_ID,
      }),
    );
    const [pageLayoutWithRelations] = store.get(
      pageLayoutsWithRelationsSelector.atom,
    );

    expect(
      recordFormPageLayout?.tabs[0].widgets?.map(({ id, isActive }) => [
        id,
        isActive,
      ]),
    ).toEqual([
      ['visible-widget', true],
      ['hidden-widget', false],
    ]);
    expect(
      pageLayoutWithRelations.tabs[0].widgets?.map(({ id }) => id),
    ).toEqual(['visible-widget']);
  });

  it('@custom sorts the related tabs by their normal numeric positions', () => {
    const store = createStore();

    store.set(metadataStoreState.atomFamily('pageLayouts'), {
      current: [
        {
          id: 'layout',
          objectMetadataId: OBJECT_METADATA_ID,
          type: PageLayoutType.RECORD_PAGE,
        },
      ],
      draft: [],
      status: 'up-to-date',
    });
    store.set(metadataStoreState.atomFamily('pageLayoutTabs'), {
      current: [
        {
          id: 'formula',
          pageLayoutId: 'layout',
          position: 'if(status == "CLOSED", 0, 50)',
        },
        { id: 'fixed', pageLayoutId: 'layout', position: 20 },
      ],
      draft: [],
      status: 'up-to-date',
    });
    store.set(metadataStoreState.atomFamily('objectMetadataItems'), {
      current: [{ id: OBJECT_METADATA_ID }],
      draft: [],
      status: 'up-to-date',
    });
    store.set(metadataStoreState.atomFamily('fieldMetadataItems'), {
      current: [
        {
          id: 'stage',
          objectMetadataId: OBJECT_METADATA_ID,
          name: 'status',
          type: FieldMetadataType.TEXT,
          isActive: true,
        },
      ],
      draft: [],
      status: 'up-to-date',
    });

    const [layout] = store.get(pageLayoutsWithRelationsSelector.atom);

    expect(layout.tabs.map(({ id, position }) => [id, position])).toEqual([
      ['fixed', 20],
      ['formula', 50],
    ]);
  });
});

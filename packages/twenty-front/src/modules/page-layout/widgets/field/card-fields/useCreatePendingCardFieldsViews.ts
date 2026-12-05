import { objectMetadataItemsSelector } from '@/object-metadata/states/objectMetadataItemsSelector';
import { pageLayoutDraftComponentState } from '@/page-layout/states/pageLayoutDraftComponentState';
import { pageLayoutPersistedComponentState } from '@/page-layout/states/pageLayoutPersistedComponentState';
import { cardFieldsViewObjectMetadataIdsComponentState } from '@/page-layout/widgets/field/card-fields/cardFieldsComponentStates';
import { usePerformViewApiPersist } from '@/views/hooks/internal/usePerformViewApiPersist';
import { t } from '@lingui/core/macro';
import { useStore } from 'jotai';
import { useCallback } from 'react';
import { doNotTranslate } from 'twenty-shared/i18n';
import { assertIsDefinedOrThrow } from 'twenty-shared/utils';
import {
  type FieldConfiguration,
  WidgetConfigurationType,
  ViewType,
} from '~/generated-metadata/graphql';

export const useCreatePendingCardFieldsViews = () => {
  const { performViewApiCreate } = usePerformViewApiPersist();
  const store = useStore();

  const createPendingCardFieldsViews = useCallback(
    async (pageLayoutId: string) => {
      const draft = store.get(
        pageLayoutDraftComponentState.atomFamily({ instanceId: pageLayoutId }),
      );
      const persisted = store.get(
        pageLayoutPersistedComponentState.atomFamily({
          instanceId: pageLayoutId,
        }),
      );
      const persistedViewIds = new Set(
        persisted?.tabs.flatMap((tab) =>
          tab.widgets.flatMap(({ configuration }) =>
            configuration.configurationType === WidgetConfigurationType.FIELD
              ? ((configuration as FieldConfiguration).cardViewIds ?? [])
              : [],
          ),
        ) ?? [],
      );
      const pendingViewObjectMetadataIds = store.get(
        cardFieldsViewObjectMetadataIdsComponentState.atomFamily({
          instanceId: pageLayoutId,
        }),
      );
      const objectMetadataItems = store.get(objectMetadataItemsSelector.atom);

      for (const widget of draft.tabs.flatMap((tab) => tab.widgets)) {
        if (
          widget.configuration.configurationType !==
          WidgetConfigurationType.FIELD
        ) {
          continue;
        }

        const configuration = widget.configuration as FieldConfiguration;
        for (const viewId of configuration.cardViewIds ?? []) {
          if (persistedViewIds.has(viewId)) {
            continue;
          }

          const objectMetadataItem = objectMetadataItems.find(
            (object) => object.id === pendingViewObjectMetadataIds[viewId],
          );
          assertIsDefinedOrThrow(objectMetadataItem);

          const result = await performViewApiCreate(
            {
              input: {
                id: viewId,
                name: t`${objectMetadataItem.labelSingular} card fields`,
                icon: 'IconListDetails',
                objectMetadataId: objectMetadataItem.id,
                type: ViewType.FIELDS_WIDGET,
              },
            },
            objectMetadataItem.id,
          );

          if (result.status === 'failed') {
            throw new Error(
              doNotTranslate(
                `Failed to create card fields view for widget ${widget.id}`,
              ),
            );
          }
        }
      }
    },
    [performViewApiCreate, store],
  );

  return { createPendingCardFieldsViews };
};

import { type DraftPageLayout } from '@/page-layout/types/DraftPageLayout';
import {
  type FieldConfiguration,
  WidgetConfigurationType,
} from '~/generated-metadata/graphql';

export const resolveFieldsWidgetDraftTarget = (
  draftKey: string,
  draft: DraftPageLayout,
): { widgetId: string; viewId?: string } | undefined => {
  const widgets = draft.tabs.flatMap((tab) => tab.widgets);

  if (widgets.some((widget) => widget.id === draftKey)) {
    return { widgetId: draftKey };
  }

  const widget = widgets.find(
    ({ configuration }) =>
      configuration.configurationType === WidgetConfigurationType.FIELD &&
      (configuration as FieldConfiguration).cardViewIds?.includes(draftKey),
  );

  return widget ? { widgetId: widget.id, viewId: draftKey } : undefined;
};

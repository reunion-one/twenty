import { pageLayoutDraftComponentState } from '@/page-layout/states/pageLayoutDraftComponentState';
import { resolveFieldsWidgetDraftTarget } from '@/page-layout/widgets/field/card-fields/resolveFieldsWidgetDraftTarget';
import { useAtomComponentStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue';
import { isDefined } from 'twenty-shared/utils';
import {
  type FieldsConfiguration,
  type FieldConfiguration,
  WidgetConfigurationType,
} from '~/generated-metadata/graphql';

type UseGetNewFieldDefaultVisibilityParams = {
  pageLayoutId: string;
  widgetId: string;
};

export const useGetNewFieldDefaultVisibility = ({
  pageLayoutId,
  widgetId,
}: UseGetNewFieldDefaultVisibilityParams) => {
  const pageLayoutDraft = useAtomComponentStateValue(
    pageLayoutDraftComponentState,
    pageLayoutId,
  );

  const target = resolveFieldsWidgetDraftTarget(widgetId, pageLayoutDraft);
  const widget = pageLayoutDraft.tabs
    .flatMap((tab) => tab.widgets)
    .find((widget) => widget.id === target?.widgetId);

  const fieldsConfiguration =
    isDefined(widget?.configuration) &&
    (widget.configuration.configurationType ===
      WidgetConfigurationType.FIELDS ||
      widget.configuration.configurationType ===
        WidgetConfigurationType.FIELDS_GROUP_FROM_RELATION ||
      widget.configuration.configurationType === WidgetConfigurationType.FIELD)
      ? (widget.configuration as FieldsConfiguration | FieldConfiguration)
      : null;

  const newFieldDefaultVisibility =
    fieldsConfiguration?.newFieldDefaultVisibility ?? false;

  return { newFieldDefaultVisibility, fieldsConfiguration };
};

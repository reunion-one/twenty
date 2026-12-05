import { t } from '@lingui/core/macro';
import { ViewType } from 'twenty-shared/types';
import { isDefined } from 'twenty-shared/utils';

import { type MetadataFlatEntityMaps } from 'src/engine/metadata-modules/flat-entity/types/metadata-flat-entity-maps.type';
import { findFlatEntityByIdInFlatEntityMaps } from 'src/engine/metadata-modules/flat-entity/utils/find-flat-entity-by-id-in-flat-entity-maps.util';
import { type FlatPageLayoutWidget } from 'src/engine/metadata-modules/flat-page-layout-widget/types/flat-page-layout-widget.type';
import { isFlatPageLayoutWidgetConfigurationOfType } from 'src/engine/metadata-modules/flat-page-layout-widget/utils/is-flat-page-layout-widget-configuration-of-type.util';
import { WidgetConfigurationType } from 'src/engine/metadata-modules/page-layout-widget/enums/widget-configuration-type.type';
import {
  ViewFieldGroupException,
  ViewFieldGroupExceptionCode,
} from 'src/engine/metadata-modules/view-field-group/exceptions/view-field-group.exception';

export const resolveFieldsWidgetUpsertTarget = ({
  widget,
  viewId,
  flatViewMaps,
}: {
  widget: FlatPageLayoutWidget | undefined;
  viewId: string | undefined;
  flatViewMaps: MetadataFlatEntityMaps<'view'>;
}): { viewId: string; shouldIncludeLabelIdentifierField: boolean } => {
  if (isDefined(widget)) {
    if (
      isFlatPageLayoutWidgetConfigurationOfType(
        widget,
        WidgetConfigurationType.FIELDS,
      ) ||
      isFlatPageLayoutWidgetConfigurationOfType(
        widget,
        WidgetConfigurationType.FIELDS_GROUP_FROM_RELATION,
      )
    ) {
      const configuredViewId = widget.configuration.viewId;

      if (
        !isDefined(configuredViewId) ||
        (isDefined(viewId) && viewId !== configuredViewId)
      ) {
        throw new ViewFieldGroupException(
          t`Fields widget has no associated view`,
          ViewFieldGroupExceptionCode.VIEW_NOT_FOUND,
        );
      }

      return {
        viewId: configuredViewId,
        shouldIncludeLabelIdentifierField:
          widget.configuration.configurationType ===
          WidgetConfigurationType.FIELDS_GROUP_FROM_RELATION,
      };
    }

    if (
      isFlatPageLayoutWidgetConfigurationOfType(
        widget,
        WidgetConfigurationType.FIELD,
      )
    ) {
      const flatView = isDefined(viewId)
        ? findFlatEntityByIdInFlatEntityMaps({
            flatEntityId: viewId,
            flatEntityMaps: flatViewMaps,
          })
        : undefined;

      if (
        !isDefined(viewId) ||
        !widget.configuration.cardViewIds?.includes(viewId) ||
        flatView?.type !== ViewType.FIELDS_WIDGET
      ) {
        throw new ViewFieldGroupException(
          t`Fields widget has no associated view`,
          ViewFieldGroupExceptionCode.VIEW_NOT_FOUND,
        );
      }

      return { viewId, shouldIncludeLabelIdentifierField: false };
    }
  }

  throw new ViewFieldGroupException(
    t`Fields widget not found`,
    ViewFieldGroupExceptionCode.FIELDS_WIDGET_NOT_FOUND,
  );
};

import { resolveFieldWidgetRelationTarget } from 'src/engine/metadata-modules/page-layout-widget/utils/resolve-field-widget-relation-target.util';
import { MAX_RELATION_FILTER_DEPTH } from 'src/engine/api/common/common-args-processors/filter-arg-processor/constants/max-relation-filter-depth.constant';
import { type MessageDescriptor } from '@lingui/core';
import { msg } from '@lingui/core/macro';
import { isDefined } from 'twenty-shared/utils';

import { type FlatEntityMaps } from 'src/engine/metadata-modules/flat-entity/types/flat-entity-maps.type';
import { type FlatFieldMetadata } from 'src/engine/metadata-modules/flat-field-metadata/types/flat-field-metadata.type';
import { FieldDisplayMode } from 'src/engine/metadata-modules/page-layout-widget/enums/field-display-mode.enum';
import { WidgetConfigurationType } from 'src/engine/metadata-modules/page-layout-widget/enums/widget-configuration-type.type';
import {
  PageLayoutWidgetException,
  PageLayoutWidgetExceptionCode,
} from 'src/engine/metadata-modules/page-layout-widget/exceptions/page-layout-widget.exception';
import { type AllPageLayoutWidgetConfiguration } from 'src/engine/metadata-modules/page-layout-widget/types/all-page-layout-widget-configuration.type';
import { findActiveFlatFieldMetadataById } from 'src/engine/metadata-modules/page-layout-widget/utils/find-active-flat-field-metadata-by-id.util';

const buildNestedRelationValidationException = ({
  message,
  userFriendlyMessage,
  widgetTitle,
}: {
  message: string;
  userFriendlyMessage: MessageDescriptor;
  widgetTitle?: string | null;
}): PageLayoutWidgetException => {
  const prefix = isDefined(widgetTitle) ? `Widget "${widgetTitle}": ` : '';

  return new PageLayoutWidgetException(
    prefix + message,
    PageLayoutWidgetExceptionCode.INVALID_PAGE_LAYOUT_WIDGET_DATA,
    { userFriendlyMessage },
  );
};

export const validateFieldConfigurationNestedRelationOrThrow = ({
  widgetConfiguration,
  widgetObjectMetadataId,
  widgetTitle,
  flatFieldMetadataMaps,
}: {
  widgetConfiguration?: AllPageLayoutWidgetConfiguration | null;
  widgetObjectMetadataId?: string | null;
  widgetTitle?: string | null;
  flatFieldMetadataMaps: FlatEntityMaps<FlatFieldMetadata>;
}): void => {
  if (
    !isDefined(widgetConfiguration) ||
    widgetConfiguration.configurationType !== WidgetConfigurationType.FIELD
  ) {
    return;
  }

  const { fieldMetadataId, nestedRelationFieldMetadataId, fieldDisplayMode } =
    widgetConfiguration;

  if (!isDefined(nestedRelationFieldMetadataId)) {
    return;
  }

  const invalidNestedRelation = (
    message: string,
    userFriendlyMessage: MessageDescriptor,
  ) =>
    buildNestedRelationValidationException({
      message,
      userFriendlyMessage,
      widgetTitle,
    });

  // Inline display modes would render the first hop's relation field instead of the nested view
  if (fieldDisplayMode !== FieldDisplayMode.TABLE) {
    throw invalidNestedRelation(
      `nestedRelationFieldMetadataId requires fieldDisplayMode "${FieldDisplayMode.TABLE}", got "${fieldDisplayMode}".`,
      msg`A nested relation widget must use the table layout.`,
    );
  }

  const sourceField = findActiveFlatFieldMetadataById(
    fieldMetadataId,
    flatFieldMetadataMaps,
  );

  if (!isDefined(sourceField)) {
    throw invalidNestedRelation(
      `fieldMetadataId "${fieldMetadataId}" not found.`,
      msg`The field configured for this widget could not be found.`,
    );
  }

  const sourceTarget = resolveFieldWidgetRelationTarget(
    sourceField,
    flatFieldMetadataMaps,
  );
  if (!isDefined(sourceTarget)) {
    throw invalidNestedRelation(
      `nestedRelationFieldMetadataId requires "${sourceField.label}" to be a one-to-many or many-to-one relation field.`,
      msg`${sourceField.label} must be a one-to-many or many-to-one relation field.`,
    );
  }

  if (
    isDefined(widgetObjectMetadataId) &&
    sourceField.objectMetadataId !== widgetObjectMetadataId
  ) {
    throw invalidNestedRelation(
      `fieldMetadataId "${fieldMetadataId}" does not belong to the widget object.`,
      msg`${sourceField.label} does not belong to this widget's object.`,
    );
  }

  const nestedField = findActiveFlatFieldMetadataById(
    nestedRelationFieldMetadataId,
    flatFieldMetadataMaps,
  );

  if (!isDefined(nestedField)) {
    throw invalidNestedRelation(
      `nestedRelationFieldMetadataId "${nestedRelationFieldMetadataId}" not found.`,
      msg`The nested relation field configured for this widget could not be found.`,
    );
  }

  const nestedTarget = resolveFieldWidgetRelationTarget(
    nestedField,
    flatFieldMetadataMaps,
  );
  if (!isDefined(nestedTarget)) {
    throw invalidNestedRelation(
      `nestedRelationFieldMetadataId "${nestedField.label}" must be a one-to-many or many-to-one relation field.`,
      msg`${nestedField.label} must be a one-to-many or many-to-one relation field.`,
    );
  }

  if (sourceTarget.length + nestedTarget.length > MAX_RELATION_FILTER_DEPTH) {
    throw invalidNestedRelation(
      `Relation paths support at most ${MAX_RELATION_FILTER_DEPTH} physical relations.`,
      msg`Relation paths support at most ${MAX_RELATION_FILTER_DEPTH} relations.`,
    );
  }

  if (nestedField.objectMetadataId !== sourceTarget.objectMetadataId) {
    throw invalidNestedRelation(
      `nestedRelationFieldMetadataId "${nestedField.label}" does not belong to the relation target of "${sourceField.label}".`,
      msg`${nestedField.label} does not belong to the object ${sourceField.label} points to.`,
    );
  }
};

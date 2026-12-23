import { useFilteredObjectMetadataItems } from '@/object-metadata/hooks/useFilteredObjectMetadataItems';
import { type FieldMultiSelectValue } from '@/object-record/record-field/ui/types/FieldMetadata';
import { Select } from '@/ui/input/components/Select';
import { GenericDropdownContentWidth } from '@/ui/layout/dropdown/constants/GenericDropdownContentWidth';
import { useObjectMetadataItemSelectOptions } from '@/object-metadata/hooks/useObjectMetadataItemSelectOptions';
import { WorkflowFieldsMultiSelect } from '@/workflow/components/WorkflowEditUpdateEventFieldsMultiSelect';
import { type WorkflowDatabaseEventTrigger } from '@/workflow/types/Workflow';
import { WorkflowStepBody } from '@/workflow/workflow-steps/components/WorkflowStepBody';
import { WorkflowStepFooter } from '@/workflow/workflow-steps/components/WorkflowStepFooter';
import { WorkflowStepFilterBuilder } from '@/workflow/workflow-steps/filters/components/WorkflowStepFilterBuilder';
import { type FilterSettings } from '@/workflow/workflow-steps/filters/types/FilterSettings';
import { DatabaseTriggerDefaultLabel } from '@/workflow/workflow-trigger/constants/DatabaseTriggerDefaultLabel';
import { getTriggerDefaultLabel } from '@/workflow/workflow-trigger/utils/getTriggerDefaultLabel';
import { RecordEventActionsSelect } from '@/workflow/components/RecordEventActionsSelect';
import { buildRecordEventName } from '@/workflow/utils/buildRecordEventName';
import { useLingui } from '@lingui/react/macro';
import { isDefined, isNonEmptyArray } from 'twenty-shared/utils';
import { TRIGGER_STEP_ID } from 'twenty-shared/workflow';
import { parseDatabaseEventTriggerEventName } from 'twenty-shared/application';

type WorkflowEditTriggerDatabaseEventFormProps = {
  trigger: WorkflowDatabaseEventTrigger;
  triggerOptions:
    | {
        readonly: true;
        onTriggerUpdate?: undefined;
      }
    | {
        readonly?: false;
        onTriggerUpdate: (trigger: WorkflowDatabaseEventTrigger) => void;
      };
};

export const WorkflowEditTriggerDatabaseEventForm = ({
  trigger,
  triggerOptions,
}: WorkflowEditTriggerDatabaseEventFormProps) => {
  const { t } = useLingui();
  const dropdownId = 'workflow-edit-trigger-record-type';

  const { objectMetadataItems } = useFilteredObjectMetadataItems();
  const objectOptions = useObjectMetadataItemSelectOptions();

  const { objectName, actions } = parseDatabaseEventTriggerEventName(
    trigger.settings.eventName,
  );
  const isFieldFilteringSupported =
    actions.includes('updated') || actions.includes('upserted');

  const selectedObjectMetadataItem = objectMetadataItems.find(
    (item) => item.isActive && item.nameSingular === objectName,
  );

  const handleOptionClick = (value: string) => {
    if (triggerOptions.readonly === true) {
      return;
    }

    triggerOptions.onTriggerUpdate({
      ...trigger,
      settings: {
        ...trigger.settings,
        eventName: Array.isArray(trigger.settings.eventName)
          ? actions.map((action) => `${value}.${action}`)
          : `${value}.${actions[0]}`,
      },
    });
  };

  const handleActionsChange = (selectedActions: string[]) => {
    if (triggerOptions.readonly === true) {
      return;
    }

    const { eventName, filter } = trigger.settings;
    const updatedFilter =
      typeof eventName === 'string' &&
      actions[0] === 'deleted' &&
      isDefined(filter)
        ? {
            ...filter,
            stepFilters: filter.stepFilters.map((stepFilter) => ({
              ...stepFilter,
              stepOutputKey: stepFilter.stepOutputKey.replace(
                /^(\{\{)?trigger\.properties\.before\./,
                '$1trigger.properties.after.',
              ),
            })),
          }
        : filter;

    const updatedTrigger = {
      ...trigger,
      settings: {
        ...trigger.settings,
        // A single deleted event stays a list: as a string it would read properties.before
        eventName:
          selectedActions.length === 1 && selectedActions[0] === 'deleted'
            ? [`${objectName}.deleted`]
            : buildRecordEventName(objectName, selectedActions),
        fields: selectedActions.includes('updated')
          ? trigger.settings.fields
          : null,
        filter: updatedFilter,
      },
    };

    triggerOptions.onTriggerUpdate({
      ...updatedTrigger,
      name:
        trigger.name === getTriggerDefaultLabel(trigger) ||
        trigger.name === DatabaseTriggerDefaultLabel.RECORD_EVENT
          ? getTriggerDefaultLabel(updatedTrigger)
          : trigger.name,
    });
  };

  const handleFieldsChange = (fields: FieldMultiSelectValue | string) => {
    if (triggerOptions.readonly === true) {
      return;
    }

    triggerOptions.onTriggerUpdate({
      ...trigger,
      settings: {
        ...trigger.settings,
        fields: isDefined(fields)
          ? Array.isArray(fields)
            ? fields
            : [fields]
          : null,
      },
    });
  };

  const handleFilterSettingsUpdate = (filterSettings: FilterSettings) => {
    if (triggerOptions.readonly === true) {
      return;
    }

    triggerOptions.onTriggerUpdate({
      ...trigger,
      settings: {
        ...trigger.settings,
        filter: {
          stepFilterGroups: filterSettings.stepFilterGroups ?? [],
          stepFilters: filterSettings.stepFilters ?? [],
        },
      },
    });
  };

  return (
    <>
      <WorkflowStepBody>
        <Select
          dropdownId={dropdownId}
          label={t`Record Type`}
          fullWidth
          disabled={triggerOptions.readonly === true}
          value={objectName}
          emptyOption={{ label: t`Select an option`, value: '' }}
          options={objectOptions}
          onChange={handleOptionClick}
          withSearchInput
          dropdownSideOffset={4}
          dropdownWidth={GenericDropdownContentWidth.ExtraLarge}
        />
        <RecordEventActionsSelect
          actions={actions}
          onChange={handleActionsChange}
          readonly={triggerOptions.readonly ?? false}
        />
        {isDefined(selectedObjectMetadataItem) && isFieldFilteringSupported && (
          <WorkflowFieldsMultiSelect
            label={t`Fields (Optional)`}
            placeholder={t`Select specific fields to listen to`}
            objectMetadataItem={selectedObjectMetadataItem}
            handleFieldsChange={handleFieldsChange}
            readonly={triggerOptions.readonly ?? false}
            defaultFields={trigger.settings.fields}
            actionType="DATABASE_EVENT"
            hint={
              actions.includes('created') &&
              isNonEmptyArray(trigger.settings.fields)
                ? t`Every new record also starts a run.`
                : undefined
            }
          />
        )}
        {isDefined(selectedObjectMetadataItem) && (
          <WorkflowStepFilterBuilder
            key={
              typeof trigger.settings.eventName === 'string' &&
              actions[0] === 'deleted'
                ? 'before'
                : 'after'
            }
            instanceId={TRIGGER_STEP_ID}
            defaultValue={
              trigger.settings.filter ?? {
                stepFilterGroups: [],
                stepFilters: [],
              }
            }
            readonly={triggerOptions.readonly ?? false}
            onFilterSettingsUpdate={handleFilterSettingsUpdate}
          />
        )}
      </WorkflowStepBody>
      {!triggerOptions.readonly && (
        <WorkflowStepFooter stepId={TRIGGER_STEP_ID} />
      )}
    </>
  );
};

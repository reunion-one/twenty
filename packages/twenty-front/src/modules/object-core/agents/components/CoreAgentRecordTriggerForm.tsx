import { useLingui } from '@lingui/react/macro';
import { isNonEmptyString } from '@sniptt/guards';
import {
  parseDatabaseEventTriggerEventName,
  type AgentDatabaseEventTrigger,
} from 'twenty-shared/application';
import { isDefined, isNonEmptyArray } from 'twenty-shared/utils';

import { CoreAgentTriggerConditionInput } from '@/object-core/agents/components/CoreAgentTriggerConditionInput';
import { useFilteredObjectMetadataItems } from '@/object-metadata/hooks/useFilteredObjectMetadataItems';
import { useObjectMetadataItemSelectOptions } from '@/object-metadata/hooks/useObjectMetadataItemSelectOptions';
import { type FieldMultiSelectValue } from '@/object-record/record-field/ui/types/FieldMetadata';
import { Select } from '@/ui/input/components/Select';
import { GenericDropdownContentWidth } from '@/ui/layout/dropdown/constants/GenericDropdownContentWidth';
import { WorkflowFieldsMultiSelect } from '@/workflow/components/WorkflowEditUpdateEventFieldsMultiSelect';
import { WorkflowStepBody } from '@/workflow/workflow-steps/components/WorkflowStepBody';
import { RecordEventActionsSelect } from '@/workflow/components/RecordEventActionsSelect';
import { buildRecordEventName } from '@/workflow/utils/buildRecordEventName';

type CoreAgentRecordTriggerFormProps = {
  trigger: AgentDatabaseEventTrigger;
  onTriggerUpdate: (trigger: AgentDatabaseEventTrigger) => void;
  isReadOnly: boolean;
};

export const CoreAgentRecordTriggerForm = ({
  trigger,
  onTriggerUpdate,
  isReadOnly,
}: CoreAgentRecordTriggerFormProps) => {
  const { t } = useLingui();
  const { objectMetadataItems } = useFilteredObjectMetadataItems();

  const { objectName: objectType, actions } =
    parseDatabaseEventTriggerEventName(trigger.settings.eventName);

  const objectOptions = useObjectMetadataItemSelectOptions({
    selectedObjectNameSingular: objectType,
  });

  const selectedObjectMetadataItem = objectMetadataItems.find(
    (item) => item.isActive && item.nameSingular === objectType,
  );

  const handleFieldsChange = (fields: FieldMultiSelectValue | string) => {
    const updatedFields = isDefined(fields) ? [fields].flat() : [];

    onTriggerUpdate({
      ...trigger,
      settings: {
        ...trigger.settings,
        updatedFields: updatedFields.length > 0 ? updatedFields : undefined,
      },
    });
  };

  return (
    <WorkflowStepBody>
      <Select
        dropdownId={`core-agent-trigger-record-type-${trigger.id}`}
        label={t`Record Type`}
        fullWidth
        disabled={isReadOnly}
        value={objectType}
        emptyOption={{ label: t`Select an option`, value: '' }}
        options={objectOptions}
        onChange={(nextObjectType) =>
          onTriggerUpdate({
            ...trigger,
            settings: {
              ...trigger.settings,
              eventName: Array.isArray(trigger.settings.eventName)
                ? actions.map((action) => `${nextObjectType}.${action}`)
                : `${nextObjectType}.${actions[0]}`,
              updatedFields: undefined,
              condition: undefined,
            },
          })
        }
        withSearchInput
        dropdownSideOffset={4}
        dropdownWidth={GenericDropdownContentWidth.ExtraLarge}
      />
      <RecordEventActionsSelect
        actions={actions}
        includeDestroyed
        readonly={isReadOnly}
        onChange={(selectedActions) =>
          onTriggerUpdate({
            ...trigger,
            settings: {
              ...trigger.settings,
              eventName: buildRecordEventName(objectType, selectedActions),
              updatedFields: selectedActions.includes('updated')
                ? trigger.settings.updatedFields
                : undefined,
            },
          })
        }
      />
      {isDefined(selectedObjectMetadataItem) &&
        (actions.includes('updated') || actions.includes('upserted')) && (
          <WorkflowFieldsMultiSelect
            key={`fields-${objectType}`}
            label={t`Fields (Optional)`}
            placeholder={t`Select specific fields to listen to`}
            objectMetadataItem={selectedObjectMetadataItem}
            handleFieldsChange={handleFieldsChange}
            readonly={isReadOnly}
            defaultFields={trigger.settings.updatedFields}
            actionType="DATABASE_EVENT"
            hint={
              actions.includes('created') &&
              isNonEmptyArray(trigger.settings.updatedFields)
                ? t`Every new record also starts a run.`
                : undefined
            }
          />
        )}
      {isDefined(selectedObjectMetadataItem) && (
        <CoreAgentTriggerConditionInput
          key={`condition-${objectType}`}
          objectMetadataItem={selectedObjectMetadataItem}
          condition={trigger.settings.condition ?? ''}
          onConditionChange={(condition) =>
            onTriggerUpdate({
              ...trigger,
              settings: {
                ...trigger.settings,
                condition: isNonEmptyString(condition.trim())
                  ? condition
                  : undefined,
              },
            })
          }
          isReadOnly={isReadOnly}
        />
      )}
    </WorkflowStepBody>
  );
};

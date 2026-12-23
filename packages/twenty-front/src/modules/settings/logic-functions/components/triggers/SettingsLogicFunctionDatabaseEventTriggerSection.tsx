import { SettingsLogicFunctionTriggerPayloadFormat } from '@/settings/logic-functions/components/triggers/SettingsLogicFunctionTriggerPayloadFormat';
import { SettingsLogicFunctionTriggerSection } from '@/settings/logic-functions/components/triggers/SettingsLogicFunctionTriggerSection';
import { buildDatabaseEventPayload } from '@/settings/logic-functions/utils/getTriggerSamplePayload';
import { RecordEventActionsSelect } from '@/workflow/components/RecordEventActionsSelect';
import { buildRecordEventName } from '@/workflow/utils/buildRecordEventName';
import { WebhookEntitySelect } from '@/settings/developers/components/WebhookEntitySelect';
import { Select } from '@/ui/input/components/Select';
import { FormFieldInputContainer } from '@/ui/input/components/FormFieldInputContainer';
import { styled } from '@linaria/react';
import { useLingui } from '@lingui/react/macro';
import {
  parseDatabaseEventTriggerEventName,
  type DatabaseEventTriggerSettings,
} from 'twenty-shared/application';
import { isDefined } from 'twenty-shared/utils';
import { Field } from 'twenty-ui/primitives/input';
import { themeCssVariables } from 'twenty-ui/theme';

const StyledFields = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${themeCssVariables.spacing[4]};
`;

const DEFAULT_DATABASE_EVENT_SETTINGS: DatabaseEventTriggerSettings = {
  eventName: '*.created',
};

type SettingsLogicFunctionDatabaseEventTriggerSectionProps = {
  value: DatabaseEventTriggerSettings | null;
  onChange: (value: DatabaseEventTriggerSettings | null) => void;
  readonly: boolean;
};

export const SettingsLogicFunctionDatabaseEventTriggerSection = ({
  value,
  onChange,
  readonly,
}: SettingsLogicFunctionDatabaseEventTriggerSectionProps) => {
  const { t } = useLingui();

  const { objectName, actions } = parseDatabaseEventTriggerEventName(
    value?.eventName ?? '*.created',
  );
  const isSingleObject = objectName !== '*' && !objectName.includes('.');
  const action = actions[0];
  return (
    <SettingsLogicFunctionTriggerSection
      title={t`Database event`}
      description={t`Triggers the function when a record changes`}
      enabled={isDefined(value)}
      onEnabledChange={(checked) =>
        onChange(checked ? DEFAULT_DATABASE_EVENT_SETTINGS : null)
      }
      readonly={readonly}
    >
      {isDefined(value) && (
        <StyledFields>
          <FormFieldInputContainer>
            <Field.Label>{t`Object`}</Field.Label>
            <WebhookEntitySelect
              value={objectName}
              disabled={readonly}
              onChange={(nextObject) => {
                if (!isDefined(nextObject)) {
                  return;
                }

                const isNextSingleObject =
                  nextObject !== '*' && !nextObject.includes('.');
                const nextAction =
                  isSingleObject && !isNextSingleObject ? 'created' : action;

                onChange({
                  ...value,
                  eventName:
                    Array.isArray(value.eventName) && isNextSingleObject
                      ? actions.map(
                          (eventAction) => `${nextObject}.${eventAction}`,
                        )
                      : `${nextObject}.${nextAction}`,
                  updatedFields: undefined,
                  condition: undefined,
                });
              }}
            />
          </FormFieldInputContainer>
          {isSingleObject ? (
            <RecordEventActionsSelect
              actions={actions}
              includeDestroyed
              includeWildcard
              readonly={readonly}
              onChange={(selectedActions) => {
                onChange({
                  ...value,
                  eventName: buildRecordEventName(objectName, selectedActions),
                  updatedFields: selectedActions.includes('updated')
                    ? value.updatedFields
                    : undefined,
                });
              }}
            />
          ) : (
            <Select
              dropdownId="logic-function-wildcard-event-action"
              label={t`Events`}
              fullWidth
              value={action}
              options={[
                { label: t`All events`, value: '*' },
                { label: t`Created`, value: 'created' },
                { label: t`Updated`, value: 'updated' },
                { label: t`Deleted`, value: 'deleted' },
              ]}
              disabled={readonly}
              onChange={(nextAction) =>
                onChange({ ...value, eventName: `${objectName}.${nextAction}` })
              }
            />
          )}
          <SettingsLogicFunctionTriggerPayloadFormat
            payload={buildDatabaseEventPayload(value)}
            hint={t`Your handler receives this event object. "after" holds the new state, "before" the previous one (null for created), and "updatedFields" lists the field names that changed on update.`}
          />
        </StyledFields>
      )}
    </SettingsLogicFunctionTriggerSection>
  );
};

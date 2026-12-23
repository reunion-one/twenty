import { FormMultiSelectFieldInput } from '@/object-record/record-field/ui/form-types/components/FormMultiSelectFieldInput';
import { useLingui } from '@lingui/react/macro';
import {
  IconListCheck,
  IconPlaylistAdd,
  IconRefreshDot,
  IconRestore,
  IconTrash,
  IconTrashX,
} from 'twenty-ui/icon';
import { type SelectOption } from 'twenty-ui/primitives/input';

type RecordEventActionsSelectProps = {
  actions: string[];
  onChange: (actions: string[]) => void;
  readonly: boolean;
  includeDestroyed?: boolean;
  includeWildcard?: boolean;
};

export const RecordEventActionsSelect = ({
  actions,
  onChange,
  readonly,
  includeDestroyed = false,
  includeWildcard = false,
}: RecordEventActionsSelectProps) => {
  const { t } = useLingui();
  const options: SelectOption[] = [
    ...(includeWildcard
      ? [{ label: t`All events`, value: '*', Icon: IconListCheck }]
      : []),
    { label: t`Created`, value: 'created', Icon: IconPlaylistAdd },
    { label: t`Updated`, value: 'updated', Icon: IconRefreshDot },
    { label: t`Deleted`, value: 'deleted', Icon: IconTrash },
    { label: t`Restored`, value: 'restored', Icon: IconRestore },
    ...(includeDestroyed
      ? [
          {
            label: t`Permanently deleted`,
            value: 'destroyed',
            Icon: IconTrashX,
          },
        ]
      : []),
  ].map((option) => ({ ...option, color: 'gray' }));
  const selectedActions = actions.includes('upserted')
    ? ['created', 'updated']
    : actions;

  return (
    <FormMultiSelectFieldInput
      label={t`Events`}
      defaultValue={selectedActions}
      options={options}
      readonly={readonly}
      requireSelection
      allOptionValue={includeWildcard ? '*' : undefined}
      onChange={(value) => {
        if (Array.isArray(value) && value.length > 0) {
          onChange(value);
        }
      }}
    />
  );
};

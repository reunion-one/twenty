import { plural } from '@lingui/core/macro';
import { useLingui } from '@lingui/react/macro';
import { useId, useState } from 'react';
import { Dropdown } from 'twenty-ui/components/navigation';
import { IconCpu } from 'twenty-ui/icon';

import { MultiSelectControl } from '@/ui/input/components/MultiSelectControl';
import { SelectOptionIcon } from '@/ui/input/components/SelectOptionIcon';
import { DropdownContent } from '@/ui/layout/dropdown/components/DropdownContent';
import { DropdownRoot } from '@/ui/layout/dropdown/components/DropdownRoot';
import { type CustomBuiltInProvider } from '@/settings/admin-panel/ai/custom-built-in-providers/types/CustomBuiltInProvider';
import { getCustomBuiltInProviderModelIcon } from '@/settings/admin-panel/ai/custom-built-in-providers/utils/getCustomBuiltInProviderModelIcon';

type CustomBuiltInProviderModelsInputProps = {
  value: string[];
  onChange: (models: string[]) => void;
  suggestions: string[];
  providerType: CustomBuiltInProvider['providerType'];
};

export const CustomBuiltInProviderModelsInput = ({
  value,
  onChange,
  suggestions,
  providerType,
}: CustomBuiltInProviderModelsInputProps) => {
  const { t } = useLingui();
  const dropdownId = useId();
  const [search, setSearch] = useState('');
  const modelName = search.trim();
  const options = [...new Set([...value, ...suggestions])];
  const matchingOptions = options.filter((model) =>
    model.toLowerCase().includes(modelName.toLowerCase()),
  );
  const canAdd = modelName.length > 0 && !options.includes(modelName);

  return (
    <DropdownRoot
      dropdownId={dropdownId}
      type="picker"
      onOpenChange={() => setSearch('')}
    >
      <Dropdown.Trigger
        render={<div />}
        nativeButton={false}
        aria-label={t`Models`}
      >
        <MultiSelectControl
          fixedIcon={value.length === 1 ? undefined : IconCpu}
          fixedText={
            value.length === 0
              ? t`Select models`
              : value.length === 1
                ? undefined
                : plural(value.length, { one: '# model', other: '# models' })
          }
          selectedOptions={value.map((model) => ({
            label: model,
            Icon: getCustomBuiltInProviderModelIcon(model, providerType),
          }))}
        />
      </Dropdown.Trigger>
      <DropdownContent
        width="var(--anchor-width)"
        align="start"
        aria-label={t`Models`}
      >
        <Dropdown.Search
          value={search}
          onValueChange={setSearch}
          placeholder={t`Search models`}
          aria-label={t`Search models`}
        />
        <Dropdown.Separator />
        {matchingOptions.length > 0 ? (
          <Dropdown.SelectionGroup
            multiple
            value={value}
            onValueChange={onChange}
            aria-label={t`Models`}
          >
            <Dropdown.Section scrollable>
              {matchingOptions.map((model) => (
                <Dropdown.OptionItem
                  key={model}
                  value={model}
                  closeOnSelect={false}
                  startIcon={
                    <SelectOptionIcon
                      Icon={getCustomBuiltInProviderModelIcon(
                        model,
                        providerType,
                      )}
                    />
                  }
                >
                  {model}
                </Dropdown.OptionItem>
              ))}
            </Dropdown.Section>
          </Dropdown.SelectionGroup>
        ) : (
          !canAdd && <Dropdown.Empty>{t`No models found`}</Dropdown.Empty>
        )}
        {canAdd && (
          <>
            {matchingOptions.length > 0 && <Dropdown.Separator />}
            <Dropdown.Section>
              <Dropdown.ActionItem
                closeOnClick={false}
                startIcon={<SelectOptionIcon Icon={IconCpu} />}
                onClick={() => {
                  onChange([...value, modelName]);
                  setSearch('');
                }}
              >{t`Add "${modelName}"`}</Dropdown.ActionItem>
            </Dropdown.Section>
          </>
        )}
      </DropdownContent>
    </DropdownRoot>
  );
};

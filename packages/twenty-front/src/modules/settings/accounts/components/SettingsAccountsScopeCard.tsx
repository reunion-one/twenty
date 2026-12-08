import { type ConnectedAccount } from '@/accounts/types/ConnectedAccount';
import { SettingsRadioSettingsCard } from '@/settings/components/SettingsRadioSettingsCard';
import { StyledSettingsCardIcon } from '@/settings/components/SettingsOptions/SettingsCardContentBase';
import { SettingsOptionIconCustomizer } from '@/settings/components/SettingsOptions/SettingsOptionIconCustomizer';
import { msg } from '@lingui/core/macro';
import { IconUser, IconUsers } from 'twenty-ui/icon';
import { ConnectedAccountScope } from '~/generated-metadata/graphql';

type SettingsAccountsScopeCardProps = {
  onChange: (nextValue: ConnectedAccountScope) => void;
  value: ConnectedAccount['scope'];
  disabled?: boolean;
};

const CONNECTED_ACCOUNT_SCOPE_OPTIONS = [
  {
    title: msg`Only me`,
    description: msg`Only you can send from this account.`,
    value: ConnectedAccountScope.USER,
    cardMedia: (
      <StyledSettingsCardIcon>
        <SettingsOptionIconCustomizer Icon={IconUser} />
      </StyledSettingsCardIcon>
    ),
  },
  {
    title: msg`Workspace`,
    description: msg`Every member, workflow and AI agent can send from this account.`,
    value: ConnectedAccountScope.WORKSPACE,
    cardMedia: (
      <StyledSettingsCardIcon>
        <SettingsOptionIconCustomizer Icon={IconUsers} />
      </StyledSettingsCardIcon>
    ),
  },
];

export const SettingsAccountsScopeCard = ({
  onChange,
  value,
  disabled,
}: SettingsAccountsScopeCardProps) => (
  <SettingsRadioSettingsCard
    name="connected-account-scope"
    options={CONNECTED_ACCOUNT_SCOPE_OPTIONS}
    value={ConnectedAccountScope[value]}
    onChange={onChange}
    disabled={disabled}
  />
);

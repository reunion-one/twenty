import { plural, t } from '@lingui/core/macro';
import { SettingsPath } from 'twenty-shared/types';
import { getSettingsPath } from 'twenty-shared/utils';
import { IconPlug } from 'twenty-ui/icon';
import { Status } from 'twenty-ui/primitives/data-display';
import { themeCssVariables } from 'twenty-ui/theme';

import { getProviderIcon } from '@/ai/utils/getProviderIcon';
import { useCustomBuiltInProviders } from '@/settings/admin-panel/ai/custom-built-in-providers/hooks/useCustomBuiltInProviders';
import { type AiProviderItem } from '@/settings/admin-panel/ai/types/AiProviderItem';
import { SettingsListCard } from '@/settings/components/SettingsListCard';

type SettingsAdminBuiltInProvidersListCardProps = {
  providers: AiProviderItem[];
};

const getProviderDescription = (provider: AiProviderItem): string => {
  const parts: string[] = [];

  if (provider.region) {
    parts.push(provider.region);
  }

  if (provider.baseUrl) {
    parts.push(provider.baseUrl);
  }

  if (provider.authType === 'role') {
    parts.push(t`IAM role`);
  } else if (provider.apiKey) {
    parts.push(t`API key configured`);
  } else if (provider.hasAccessKey) {
    parts.push(t`IAM credentials`);
  }

  return parts.join(' · ');
};

const isProviderConfigured = (provider: AiProviderItem): boolean =>
  !!(provider.authType || provider.apiKey || provider.hasAccessKey);

export const SettingsAdminBuiltInProvidersListCard = ({
  providers,
}: SettingsAdminBuiltInProvidersListCardProps) => {
  const { customBuiltInProviders } = useCustomBuiltInProviders();
  const count = Object.keys(customBuiltInProviders).length;
  const items = [
    ...providers.map((provider) => ({ id: provider.id, provider })),
    { id: 'custom-built-in-providers', provider: undefined },
  ];

  return (
    <SettingsListCard
      items={items}
      RowIconColor={themeCssVariables.font.color.primary}
      RowIconFn={({ provider }) =>
        provider ? getProviderIcon(provider.name ?? provider.id) : IconPlug
      }
      getItemLabel={({ provider }) =>
        provider ? (provider.label ?? provider.id) : t`Custom built-in provider`
      }
      getItemDescription={({ provider }) =>
        provider ? getProviderDescription(provider) : ''
      }
      RowRightComponent={({ item: { provider } }) => {
        if (!provider) {
          return count > 0 ? (
            <Status color="green" weight="medium">
              {plural(count, { one: '# configured', other: '# configured' })}
            </Status>
          ) : null;
        }

        return isProviderConfigured(provider) ? (
          <Status color="green" weight="medium">{t`Configured`}</Status>
        ) : (
          <Status color="orange" weight="medium">{t`No credentials`}</Status>
        );
      }}
      to={({ provider }) =>
        provider
          ? getSettingsPath(SettingsPath.AdminPanelAiProviderDetail, {
              providerName: provider.id,
            })
          : getSettingsPath(SettingsPath.AdminPanelCustomBuiltInProviders)
      }
    />
  );
};

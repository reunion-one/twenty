import { useLingui } from '@lingui/react/macro';
import { useNavigate } from 'react-router-dom';
import { SettingsPath } from 'twenty-shared/types';
import { getSettingsPath } from 'twenty-shared/utils';
import { InlineBanner } from 'twenty-ui/components/feedback';
import { Section } from 'twenty-ui/components/layout';
import { themeCssVariables } from 'twenty-ui/theme';

import { getProviderIcon } from '@/ai/utils/getProviderIcon';
import { AI_ADMIN_PATH } from '@/settings/admin-panel/ai/constants/AiAdminPath';
import { CUSTOM_BUILT_IN_PROVIDER_TYPES } from '@/settings/admin-panel/ai/custom-built-in-providers/constants/CustomBuiltInProviderTypes';
import { useCustomBuiltInProviders } from '@/settings/admin-panel/ai/custom-built-in-providers/hooks/useCustomBuiltInProviders';
import { SettingsListCard } from '@/settings/components/SettingsListCard';
import { SettingsPageContainer } from '@/settings/components/SettingsPageContainer';
import { SettingsPageLayout } from '@/settings/components/layout/SettingsPageLayout';

export const SettingsAdminCustomBuiltInProviders = () => {
  const { t } = useLingui();
  const navigate = useNavigate();
  const { customBuiltInProviders, loading, error } =
    useCustomBuiltInProviders();
  const items = Object.entries(customBuiltInProviders).map(
    ([providerKey, customBuiltInProvider]) => ({
      ...customBuiltInProvider,
      id: providerKey,
    }),
  );

  return (
    <SettingsPageLayout
      title={t`Custom built-in providers`}
      links={[
        { children: t`Other`, href: getSettingsPath(SettingsPath.AdminPanel) },
        { children: t`Admin Panel - AI`, href: AI_ADMIN_PATH },
        { children: loading ? t`Loading...` : t`Custom built-in providers` },
      ]}
    >
      {!loading && (
        <SettingsPageContainer>
          <Section.Root>
            <Section.Header
              title={t`Custom built-in providers`}
              description={t`Extra API keys for built-in providers, or OpenAI-compatible gateways, each with its own models.`}
            />
            {error ? (
              <InlineBanner status="error" layout="compact">
                {error.message}
              </InlineBanner>
            ) : (
              <SettingsListCard
                items={items}
                RowIconColor={themeCssVariables.font.color.primary}
                getItemLabel={(customBuiltInProvider) =>
                  customBuiltInProvider.label
                }
                getItemDescription={(customBuiltInProvider) =>
                  `${CUSTOM_BUILT_IN_PROVIDER_TYPES[customBuiltInProvider.providerType].label} · ${customBuiltInProvider.providerType === 'amazon-bedrock' ? customBuiltInProvider.region || 'us-east-1' : customBuiltInProvider.baseUrl || t`Default URL`}`
                }
                RowIconFn={(customBuiltInProvider) =>
                  getProviderIcon(customBuiltInProvider.providerType)
                }
                RowRightComponent={() => null}
                to={(customBuiltInProvider) =>
                  getSettingsPath(
                    SettingsPath.AdminPanelCustomBuiltInProviderDetail,
                    { providerKey: customBuiltInProvider.id },
                  )
                }
                hasFooter
                footerButtonLabel={t`Add provider`}
                onFooterButtonClick={() =>
                  navigate(
                    getSettingsPath(
                      SettingsPath.AdminPanelNewCustomBuiltInProvider,
                    ),
                  )
                }
              />
            )}
          </Section.Root>
        </SettingsPageContainer>
      )}
    </SettingsPageLayout>
  );
};

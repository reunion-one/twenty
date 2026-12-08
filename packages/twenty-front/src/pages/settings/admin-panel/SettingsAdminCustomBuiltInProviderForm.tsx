import { useMutation, useQuery } from '@apollo/client/react';
import { useLingui } from '@lingui/react/macro';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { doNotTranslate } from 'twenty-shared/i18n';
import { SettingsPath } from 'twenty-shared/types';
import { capitalize, getSettingsPath, isDefined } from 'twenty-shared/utils';
import { InlineBanner, useToast } from 'twenty-ui/components/feedback';
import { Section } from 'twenty-ui/components/layout';
import { IconTrash } from 'twenty-ui/icon';
import { Button } from 'twenty-ui/primitives/input';

import { getProviderIcon } from '@/ai/utils/getProviderIcon';
import { useClientConfig } from '@/client-config/hooks/useClientConfig';
import { AI_ADMIN_PATH } from '@/settings/admin-panel/ai/constants/AiAdminPath';
import { CustomBuiltInProviderModelsInput } from '@/settings/admin-panel/ai/custom-built-in-providers/components/CustomBuiltInProviderModelsInput';
import { CUSTOM_BUILT_IN_PROVIDER_TYPES } from '@/settings/admin-panel/ai/custom-built-in-providers/constants/CustomBuiltInProviderTypes';
import { REMOVE_CUSTOM_BUILT_IN_PROVIDER } from '@/settings/admin-panel/ai/custom-built-in-providers/graphql/mutations/removeCustomBuiltInProvider';
import { SAVE_CUSTOM_BUILT_IN_PROVIDER } from '@/settings/admin-panel/ai/custom-built-in-providers/graphql/mutations/saveCustomBuiltInProvider';
import { GET_CUSTOM_BUILT_IN_PROVIDERS } from '@/settings/admin-panel/ai/custom-built-in-providers/graphql/queries/getCustomBuiltInProviders';
import { GET_CUSTOM_BUILT_IN_PROVIDER_MODELS_DEV_PROVIDERS } from '@/settings/admin-panel/ai/custom-built-in-providers/graphql/queries/getCustomBuiltInProviderModelsDevProviders';
import { GET_CUSTOM_BUILT_IN_PROVIDER_MODEL_SUGGESTIONS } from '@/settings/admin-panel/ai/custom-built-in-providers/graphql/queries/getCustomBuiltInProviderModelSuggestions';
import { useCustomBuiltInProviders } from '@/settings/admin-panel/ai/custom-built-in-providers/hooks/useCustomBuiltInProviders';
import { type CustomBuiltInProvider } from '@/settings/admin-panel/ai/custom-built-in-providers/types/CustomBuiltInProvider';
import { GET_ADMIN_AI_MODELS } from '@/settings/admin-panel/ai/graphql/queries/getAdminAiModels';
import { GET_AI_PROVIDERS } from '@/settings/admin-panel/ai/graphql/queries/getAiProviders';
import { useApolloAdminClient } from '@/settings/admin-panel/apollo/hooks/useApolloAdminClient';
import { SaveAndCancelButtons } from '@/settings/components/SaveAndCancelButtons/SaveAndCancelButtons';
import { SettingsPageContainer } from '@/settings/components/SettingsPageContainer';
import { SettingsPageLayout } from '@/settings/components/layout/SettingsPageLayout';
import { Select } from '@/ui/input/components/Select';
import { TextInput } from '@/ui/input/components/TextInput';
import { ConfirmationDialog } from '@/ui/layout/dialog/components/ConfirmationDialog';
import { useDialog } from '@/ui/layout/dialog/hooks/useDialog';

const CUSTOM_BUILT_IN_PROVIDER_REMOVE_DIALOG_ID =
  'custom-built-in-provider-remove';

type CustomBuiltInProviderFormValues = {
  providerType: CustomBuiltInProvider['providerType'];
  label: string;
  apiKey: string;
  baseUrl: string;
  region: string;
  modelsDevProvider: string;
  models: string[];
};

type CustomBuiltInProviderFormProps = {
  providerKey?: string;
  customBuiltInProvider?: CustomBuiltInProvider;
};

const CustomBuiltInProviderForm = ({
  providerKey,
  customBuiltInProvider,
}: CustomBuiltInProviderFormProps) => {
  const { t } = useLingui();
  const navigate = useNavigate();
  const apolloAdminClient = useApolloAdminClient();
  const { enqueueToast } = useToast();
  const { refetch: refetchClientConfig } = useClientConfig();
  const { openDialog } = useDialog();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isEdit = isDefined(providerKey);
  const listPath = getSettingsPath(
    SettingsPath.AdminPanelCustomBuiltInProviders,
  );
  const form = useForm<CustomBuiltInProviderFormValues>({
    defaultValues: {
      providerType: customBuiltInProvider?.providerType ?? 'anthropic',
      label: customBuiltInProvider?.label ?? '',
      apiKey: '',
      baseUrl: customBuiltInProvider?.baseUrl ?? '',
      region: customBuiltInProvider?.region ?? '',
      modelsDevProvider:
        customBuiltInProvider?.modelsDevProvider ?? (isEdit ? '' : 'anthropic'),
      models: customBuiltInProvider?.models.map((model) => model.name) ?? [],
    },
  });
  const providerType = form.watch('providerType');
  const modelsDevProvider = form.watch('modelsDevProvider');
  const isBedrock = providerType === 'amazon-bedrock';
  const { data: modelsDevData } = useQuery<{
    getCustomBuiltInProviderModelsDevProviders: string[];
  }>(GET_CUSTOM_BUILT_IN_PROVIDER_MODELS_DEV_PROVIDERS, {
    client: apolloAdminClient,
  });
  const { data: suggestionsData } = useQuery<{
    getCustomBuiltInProviderModelSuggestions: string[];
  }>(GET_CUSTOM_BUILT_IN_PROVIDER_MODEL_SUGGESTIONS, {
    client: apolloAdminClient,
    variables: { modelsDevProvider },
    skip: !modelsDevProvider,
  });
  const refetchQueries = [
    { query: GET_CUSTOM_BUILT_IN_PROVIDERS },
    { query: GET_AI_PROVIDERS },
    { query: GET_ADMIN_AI_MODELS },
  ];
  const [saveCustomBuiltInProvider] = useMutation(
    SAVE_CUSTOM_BUILT_IN_PROVIDER,
    { client: apolloAdminClient, refetchQueries, awaitRefetchQueries: true },
  );
  const [removeCustomBuiltInProvider] = useMutation(
    REMOVE_CUSTOM_BUILT_IN_PROVIDER,
    { client: apolloAdminClient, refetchQueries, awaitRefetchQueries: true },
  );
  const providerTypeOptions = Object.entries(
    CUSTOM_BUILT_IN_PROVIDER_TYPES,
  ).map(([value, definition]) => ({
    value: value as CustomBuiltInProvider['providerType'],
    label: definition.label,
    Icon: getProviderIcon(value),
  }));
  const modelsDevProviderIds = [
    ...new Set([
      modelsDevProvider,
      ...(modelsDevData?.getCustomBuiltInProviderModelsDevProviders ?? []),
    ]),
  ].filter(Boolean);

  const handleSave = form.handleSubmit(async (values) => {
    if (isSubmitting) {
      return;
    }
    if (!values.label.trim()) {
      form.setError('label', { message: t`Name is required` });
      return;
    }
    if (!isEdit && !values.apiKey.trim()) {
      form.setError('apiKey', { message: t`API key is required` });
      return;
    }
    if (values.providerType === 'openai-compatible' && !values.baseUrl.trim()) {
      form.setError('baseUrl', { message: t`Base URL is required` });
      return;
    }
    setIsSubmitting(true);
    try {
      await saveCustomBuiltInProvider({
        variables: {
          input: {
            ...(isEdit && { providerKey }),
            providerType: values.providerType,
            label: values.label.trim(),
            ...(values.apiKey.trim() && { apiKey: values.apiKey.trim() }),
            ...(!isBedrock &&
              values.baseUrl.trim() && { baseUrl: values.baseUrl.trim() }),
            ...(isBedrock &&
              values.region.trim() && { region: values.region.trim() }),
            ...(values.modelsDevProvider && {
              modelsDevProvider: values.modelsDevProvider,
            }),
            models: values.models,
          },
        },
      });
      await refetchClientConfig();
      enqueueToast({ status: 'success', children: t`Provider saved` });
      navigate(listPath);
    } catch (error) {
      enqueueToast({
        status: 'error',
        children:
          error instanceof Error ? error.message : t`Failed to save provider`,
      });
    } finally {
      setIsSubmitting(false);
    }
  });

  const handleRemove = async () => {
    if (!isDefined(providerKey) || isSubmitting) {
      return;
    }
    setIsSubmitting(true);
    try {
      await removeCustomBuiltInProvider({ variables: { providerKey } });
      await refetchClientConfig();
      enqueueToast({ status: 'success', children: t`Provider removed` });
      navigate(listPath);
    } catch (error) {
      enqueueToast({
        status: 'error',
        children:
          error instanceof Error ? error.message : t`Failed to remove provider`,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSave}>
      <SettingsPageLayout
        title={isEdit ? customBuiltInProvider?.label : t`Add provider`}
        links={[
          {
            children: t`Other`,
            href: getSettingsPath(SettingsPath.AdminPanel),
          },
          { children: t`Admin Panel - AI`, href: AI_ADMIN_PATH },
          { children: t`Custom built-in providers`, href: listPath },
          { children: isEdit ? customBuiltInProvider?.label : t`Add provider` },
        ]}
        actionButton={
          <SaveAndCancelButtons
            onSave={handleSave}
            onCancel={() => navigate(listPath)}
            isSaveDisabled={isSubmitting}
            isLoading={isSubmitting}
          />
        }
      >
        <SettingsPageContainer>
          <Section.Root>
            <Section.Header
              title={t`Provider type`}
              description={t`Use OpenAI-compatible for chat gateways, or OpenAI for Responses API gateways.`}
            />
            <Controller
              name="providerType"
              control={form.control}
              render={({ field }) => (
                <Select
                  dropdownId="custom-built-in-provider-type"
                  value={field.value}
                  options={providerTypeOptions}
                  disabled={isEdit}
                  fullWidth
                  onChange={(value) => {
                    field.onChange(value);
                    form.setValue(
                      'modelsDevProvider',
                      CUSTOM_BUILT_IN_PROVIDER_TYPES[value].modelsDevProvider,
                    );
                  }}
                />
              )}
            />
          </Section.Root>
          <Section.Root>
            <Section.Header title={t`Name`} />
            <Controller
              name="label"
              control={form.control}
              render={({ field, fieldState }) => (
                <TextInput
                  aria-label={t`Name`}
                  placeholder={t`Team B`}
                  value={field.value}
                  onChange={field.onChange}
                  disabled={isEdit}
                  fullWidth
                  error={fieldState.error?.message}
                />
              )}
            />
          </Section.Root>
          <Section.Root>
            <Section.Header
              title={t`API key`}
              description={
                isEdit ? t`Leave empty to keep the saved key.` : undefined
              }
            />
            <Controller
              name="apiKey"
              control={form.control}
              render={({ field, fieldState }) => (
                <TextInput
                  aria-label={t`API key`}
                  type="password"
                  autoComplete="new-password"
                  value={field.value}
                  onChange={field.onChange}
                  placeholder={customBuiltInProvider?.apiKey}
                  fullWidth
                  error={fieldState.error?.message}
                />
              )}
            />
          </Section.Root>
          <Section.Root>
            <Section.Header
              title={isBedrock ? t`Region` : t`Base URL`}
              description={
                !isBedrock && providerType !== 'openai-compatible'
                  ? t`Leave empty to use the default address.`
                  : undefined
              }
            />
            {isBedrock ? (
              <Controller
                name="region"
                control={form.control}
                render={({ field }) => (
                  <TextInput
                    aria-label={t`Region`}
                    value={field.value}
                    onChange={field.onChange}
                    placeholder={doNotTranslate('us-east-1')}
                    fullWidth
                  />
                )}
              />
            ) : (
              <Controller
                name="baseUrl"
                control={form.control}
                render={({ field, fieldState }) => (
                  <TextInput
                    aria-label={t`Base URL`}
                    value={field.value}
                    onChange={field.onChange}
                    placeholder={doNotTranslate(
                      CUSTOM_BUILT_IN_PROVIDER_TYPES[providerType]
                        .defaultBaseUrl,
                    )}
                    fullWidth
                    error={fieldState.error?.message}
                  />
                )}
              />
            )}
          </Section.Root>
          <Section.Root>
            <Section.Header
              title={t`Model info from`}
              description={t`Model details and prices are copied when you save. Unknown models have zero cost.`}
            />
            <Controller
              name="modelsDevProvider"
              control={form.control}
              render={({ field }) => (
                <Select
                  dropdownId="custom-built-in-provider-models-dev"
                  value={field.value}
                  options={[
                    { value: '', label: t`None` },
                    ...modelsDevProviderIds.map((value) => ({
                      value,
                      label: capitalize(value),
                      Icon: getProviderIcon(value),
                    })),
                  ]}
                  onChange={field.onChange}
                  withSearchInput
                  fullWidth
                />
              )}
            />
          </Section.Root>
          <Section.Root>
            <Section.Header
              title={t`Models`}
              description={t`Choose suggestions or enter any model name, including names with a slash.`}
            />
            <Controller
              name="models"
              control={form.control}
              render={({ field }) => (
                <CustomBuiltInProviderModelsInput
                  providerType={providerType}
                  value={field.value}
                  onChange={field.onChange}
                  suggestions={
                    modelsDevProvider
                      ? (suggestionsData?.getCustomBuiltInProviderModelSuggestions ??
                        [])
                      : []
                  }
                />
              )}
            />
          </Section.Root>
          {isEdit && (
            <Section.Root>
              <Section.Header
                title={t`Danger zone`}
                description={t`Remove this provider and disconnect all its models.`}
              />
              <Button
                type="button"
                color="danger"
                variant="outline"
                startIcon={<IconTrash />}
                disabled={isSubmitting}
                onClick={() =>
                  openDialog(CUSTOM_BUILT_IN_PROVIDER_REMOVE_DIALOG_ID)
                }
              >{t`Remove provider`}</Button>
            </Section.Root>
          )}
        </SettingsPageContainer>
        <ConfirmationDialog
          dialogId={CUSTOM_BUILT_IN_PROVIDER_REMOVE_DIALOG_ID}
          title={t`Remove provider`}
          subtitle={t`Its models will no longer resolve for agents, workflows, or tier defaults that use them.`}
          onConfirmClick={handleRemove}
          confirmButtonText={t`Remove`}
          confirmButtonColor="danger"
        />
      </SettingsPageLayout>
    </form>
  );
};

export const SettingsAdminCustomBuiltInProviderForm = () => {
  const { t } = useLingui();
  const { providerKey } = useParams<{ providerKey: string }>();
  const { customBuiltInProviders, loading, error } =
    useCustomBuiltInProviders();
  const customBuiltInProvider = isDefined(providerKey)
    ? customBuiltInProviders[providerKey]
    : undefined;

  if (
    isDefined(providerKey) &&
    (loading || error || !isDefined(customBuiltInProvider))
  ) {
    return (
      <SettingsPageLayout
        links={[
          {
            children: t`Other`,
            href: getSettingsPath(SettingsPath.AdminPanel),
          },
          { children: t`Admin Panel - AI`, href: AI_ADMIN_PATH },
          {
            children: t`Custom built-in providers`,
            href: getSettingsPath(
              SettingsPath.AdminPanelCustomBuiltInProviders,
            ),
          },
          { children: loading ? t`Loading...` : t`Provider unavailable` },
        ]}
      >
        {!loading && (
          <SettingsPageContainer>
            <InlineBanner status="error" layout="compact">
              {error?.message ?? t`Provider not found`}
            </InlineBanner>
          </SettingsPageContainer>
        )}
      </SettingsPageLayout>
    );
  }

  return (
    <CustomBuiltInProviderForm
      key={providerKey ?? 'new'}
      providerKey={providerKey}
      customBuiltInProvider={customBuiltInProvider}
    />
  );
};

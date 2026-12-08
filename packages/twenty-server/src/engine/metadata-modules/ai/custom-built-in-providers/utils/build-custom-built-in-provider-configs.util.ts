import { isDefined } from 'twenty-shared/utils';

import { CUSTOM_BUILT_IN_PROVIDER_TYPES } from 'src/engine/metadata-modules/ai/custom-built-in-providers/constants/custom-built-in-provider-types.constant';
import { customBuiltInProviderSchema } from 'src/engine/metadata-modules/ai/custom-built-in-providers/types/custom-built-in-provider.schema';
import { type AiProvidersConfig } from 'src/engine/metadata-modules/ai/ai-models/types/ai-providers-config.type';
import { inheritCatalogReadings } from 'src/engine/metadata-modules/ai/ai-models/utils/merge-custom-providers-into-catalog.util';

export const buildCustomBuiltInProviderConfigs = (
  catalog: AiProvidersConfig,
  customBuiltInProviders: Record<string, unknown>,
): AiProvidersConfig => {
  const providers: AiProvidersConfig = {};

  for (const [providerKey, storedCustomBuiltInProvider] of Object.entries(
    customBuiltInProviders,
  )) {
    const parsedCustomBuiltInProvider = customBuiltInProviderSchema.safeParse(
      storedCustomBuiltInProvider,
    );

    if (
      isDefined(catalog[providerKey]) ||
      !parsedCustomBuiltInProvider.success
    ) {
      continue;
    }

    const customBuiltInProvider = parsedCustomBuiltInProvider.data;
    const definition =
      CUSTOM_BUILT_IN_PROVIDER_TYPES[customBuiltInProvider.providerType];
    const parent =
      'parent' in definition ? catalog[definition.parent] : undefined;
    const npm = 'npm' in definition ? definition.npm : parent?.npm;

    if (!npm) {
      continue;
    }

    providers[providerKey] = {
      npm,
      name:
        'parent' in definition
          ? parent?.name
          : 'name' in definition
            ? definition.name
            : providerKey,
      label: customBuiltInProvider.label,
      apiKey: customBuiltInProvider.apiKey,
      ...(customBuiltInProvider.providerType === 'amazon-bedrock'
        ? { region: customBuiltInProvider.region }
        : { baseUrl: customBuiltInProvider.baseUrl }),
      models: customBuiltInProvider.models.map((model) => {
        const matchedModel =
          parent?.models?.find((candidate) => candidate.name === model.name) ??
          model;

        return {
          ...matchedModel,
          label: matchedModel.label ?? model.name,
        };
      }),
    };
  }

  // gateways have no parent, so efforts and benchmarks come from a same-named model of any built-in provider
  return inheritCatalogReadings({ catalog, providers });
};

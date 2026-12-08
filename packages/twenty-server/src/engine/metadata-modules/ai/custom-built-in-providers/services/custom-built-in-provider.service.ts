import { Injectable, Logger } from '@nestjs/common';
import { isNonEmptyString } from '@sniptt/guards';
import { slugify } from 'transliteration';
import { isDefined } from 'twenty-shared/utils';

import { UserInputError } from 'src/engine/core-modules/graphql/utils/graphql-errors.util';
import { TwentyConfigService } from 'src/engine/core-modules/twenty-config/twenty-config.service';
import { DefaultAiCatalogService } from 'src/engine/metadata-modules/ai/ai-models/services/default-ai-catalog.service';
import { ModelsDevCatalogService } from 'src/engine/metadata-modules/ai/ai-models/services/models-dev-catalog.service';
import { SaveCustomBuiltInProviderInput } from 'src/engine/metadata-modules/ai/custom-built-in-providers/dtos/save-custom-built-in-provider.input';
import { customBuiltInProviderSchema } from 'src/engine/metadata-modules/ai/custom-built-in-providers/types/custom-built-in-provider.schema';
import { type CustomBuiltInProviders } from 'src/engine/metadata-modules/ai/custom-built-in-providers/types/custom-built-in-provider.type';

@Injectable()
export class CustomBuiltInProviderService {
  private readonly logger = new Logger(CustomBuiltInProviderService.name);

  constructor(
    private readonly twentyConfigService: TwentyConfigService,
    private readonly defaultAiCatalogService: DefaultAiCatalogService,
    private readonly modelsDevCatalogService: ModelsDevCatalogService,
  ) {}

  list(): CustomBuiltInProviders {
    const masked: CustomBuiltInProviders = {};

    for (const [providerKey, storedCustomBuiltInProvider] of Object.entries(
      this.twentyConfigService.get('CUSTOM_BUILT_IN_AI_PROVIDERS'),
    )) {
      const customBuiltInProvider = customBuiltInProviderSchema.safeParse(
        storedCustomBuiltInProvider,
      );

      if (!customBuiltInProvider.success) {
        this.logger.warn(
          `Skipping invalid custom built-in provider "${providerKey}"`,
        );
        continue;
      }

      masked[providerKey] = {
        ...customBuiltInProvider.data,
        apiKey: `${customBuiltInProvider.data.apiKey.substring(0, 8)}...`,
      };
    }

    return masked;
  }

  async save(input: SaveCustomBuiltInProviderInput): Promise<boolean> {
    const normalizedInput = {
      ...input,
      providerKey: input.providerKey ?? undefined,
      apiKey: input.apiKey ?? undefined,
      baseUrl: input.baseUrl ?? undefined,
      region: input.region ?? undefined,
      modelsDevProvider: input.modelsDevProvider ?? undefined,
    };
    const customBuiltInProviders = {
      ...this.twentyConfigService.get('CUSTOM_BUILT_IN_AI_PROVIDERS'),
    };
    const isUpdate = isDefined(normalizedInput.providerKey);
    const providerKey =
      normalizedInput.providerKey ??
      slugify(`${normalizedInput.providerType}-${normalizedInput.label}`, {
        separator: '-',
      });
    const existingCustomBuiltInProvider = customBuiltInProviders[providerKey];

    if (isUpdate && !isDefined(existingCustomBuiltInProvider)) {
      throw new UserInputError('Custom built-in provider not found');
    }

    if (
      !isUpdate &&
      (!isNonEmptyString(providerKey) ||
        isDefined(
          this.defaultAiCatalogService.getDefaultAiCatalog()[providerKey],
        ) ||
        isDefined(this.twentyConfigService.get('AI_PROVIDERS')[providerKey]) ||
        isDefined(customBuiltInProviders[providerKey]))
    ) {
      throw new UserInputError(
        'Custom built-in provider key is empty or already in use',
      );
    }

    const suggestions = isNonEmptyString(normalizedInput.modelsDevProvider)
      ? await this.modelsDevCatalogService.getModelSuggestions(
          normalizedInput.modelsDevProvider,
        )
      : [];

    const customBuiltInProvider = customBuiltInProviderSchema.safeParse({
      ...normalizedInput,
      providerType:
        existingCustomBuiltInProvider?.providerType ??
        normalizedInput.providerType,
      label: existingCustomBuiltInProvider?.label ?? normalizedInput.label,
      apiKey: isNonEmptyString(normalizedInput.apiKey?.trim())
        ? normalizedInput.apiKey
        : existingCustomBuiltInProvider?.apiKey,
      models: normalizedInput.models.map((name) => {
        const suggestion = suggestions.find(
          (candidate) => candidate.modelId === name,
        );

        if (!isDefined(suggestion)) {
          return { name };
        }

        const { modelId: _modelId, name: label, ...card } = suggestion;

        return { name, label, ...card };
      }),
    });

    if (!customBuiltInProvider.success) {
      throw new UserInputError(
        `Invalid custom built-in provider: ${customBuiltInProvider.error.issues.map((issue) => `${issue.path.join('.')} ${issue.message}`).join(', ')}`,
      );
    }

    customBuiltInProviders[providerKey] = customBuiltInProvider.data;
    await this.twentyConfigService.set(
      'CUSTOM_BUILT_IN_AI_PROVIDERS',
      customBuiltInProviders,
    );

    return true;
  }

  async remove(providerKey: string): Promise<boolean> {
    const customBuiltInProviders = {
      ...this.twentyConfigService.get('CUSTOM_BUILT_IN_AI_PROVIDERS'),
    };

    if (!isDefined(customBuiltInProviders[providerKey])) {
      throw new UserInputError('Custom built-in provider not found');
    }

    delete customBuiltInProviders[providerKey];
    await this.twentyConfigService.set(
      'CUSTOM_BUILT_IN_AI_PROVIDERS',
      customBuiltInProviders,
    );

    return true;
  }
}

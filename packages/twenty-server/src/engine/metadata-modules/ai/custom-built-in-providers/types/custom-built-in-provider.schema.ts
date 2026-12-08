import { AI_MODEL_EFFORTS } from 'twenty-shared/ai';
import { z } from 'zod';

import { CUSTOM_BUILT_IN_PROVIDER_TYPES } from 'src/engine/metadata-modules/ai/custom-built-in-providers/constants/custom-built-in-provider-types.constant';

export const customBuiltInProviderModelSchema = z.object({
  name: z.string().trim().min(1),
  label: z.string().optional(),
  inputCostPerMillionTokens: z.number().optional(),
  outputCostPerMillionTokens: z.number().optional(),
  cachedInputCostPerMillionTokens: z.number().optional(),
  cacheCreationCostPerMillionTokens: z.number().optional(),
  contextWindowTokens: z.number().int().positive().optional(),
  maxOutputTokens: z.number().int().positive().optional(),
  modalities: z.array(z.string()).optional(),
  supportsReasoning: z.boolean().optional(),
  efforts: z.array(z.enum(AI_MODEL_EFFORTS)).optional(),
});

export const customBuiltInProviderSchema = z
  .object({
    providerType: z.enum(
      Object.keys(CUSTOM_BUILT_IN_PROVIDER_TYPES) as [
        keyof typeof CUSTOM_BUILT_IN_PROVIDER_TYPES,
        ...Array<keyof typeof CUSTOM_BUILT_IN_PROVIDER_TYPES>,
      ],
    ),
    label: z.string().trim().min(1),
    apiKey: z.string().trim().min(1),
    baseUrl: z.string().optional(),
    region: z.string().optional(),
    modelsDevProvider: z.string().optional(),
    models: z.array(customBuiltInProviderModelSchema),
  })
  .refine(
    (customBuiltInProvider) =>
      customBuiltInProvider.providerType !== 'openai-compatible' ||
      !!customBuiltInProvider.baseUrl?.trim(),
    {
      message:
        'Base URL is required for OpenAI-compatible custom built-in providers',
    },
  );

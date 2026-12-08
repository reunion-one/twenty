import { type z } from 'zod';

import {
  customBuiltInProviderSchema,
  customBuiltInProviderModelSchema,
} from 'src/engine/metadata-modules/ai/custom-built-in-providers/types/custom-built-in-provider.schema';

export type CustomBuiltInProvider = z.infer<typeof customBuiltInProviderSchema>;
export type CustomBuiltInProviderModel = z.infer<
  typeof customBuiltInProviderModelSchema
>;
export type CustomBuiltInProviders = Record<string, CustomBuiltInProvider>;

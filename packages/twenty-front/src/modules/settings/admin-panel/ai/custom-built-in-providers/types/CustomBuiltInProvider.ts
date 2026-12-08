import { type CUSTOM_BUILT_IN_PROVIDER_TYPES } from '@/settings/admin-panel/ai/custom-built-in-providers/constants/CustomBuiltInProviderTypes';

export type CustomBuiltInProvider = {
  providerType: keyof typeof CUSTOM_BUILT_IN_PROVIDER_TYPES;
  label: string;
  apiKey: string;
  baseUrl?: string;
  region?: string;
  modelsDevProvider?: string;
  models: { name: string }[];
};

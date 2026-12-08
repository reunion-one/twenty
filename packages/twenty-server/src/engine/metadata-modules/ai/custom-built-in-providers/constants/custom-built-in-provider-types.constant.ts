import {
  AI_SDK_BEDROCK,
  AI_SDK_OPENAI_COMPATIBLE,
} from 'src/engine/metadata-modules/ai/ai-models/constants/ai-sdk-package.constant';

export const CUSTOM_BUILT_IN_PROVIDER_TYPES = {
  anthropic: { parent: 'anthropic', modelsDevProvider: 'anthropic' },
  google: { parent: 'google', modelsDevProvider: 'google' },
  mistral: { parent: 'mistral', modelsDevProvider: 'mistral' },
  openai: { parent: 'openai', modelsDevProvider: 'openai' },
  xai: { parent: 'xai', modelsDevProvider: 'xai' },
  'amazon-bedrock': {
    npm: AI_SDK_BEDROCK,
    name: 'amazon-bedrock',
    modelsDevProvider: 'amazon-bedrock',
  },
  'openai-compatible': { npm: AI_SDK_OPENAI_COMPATIBLE },
} as const;

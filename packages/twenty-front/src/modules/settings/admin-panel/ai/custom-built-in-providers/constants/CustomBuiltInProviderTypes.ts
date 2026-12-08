import { doNotTranslate } from 'twenty-shared/i18n';

export const CUSTOM_BUILT_IN_PROVIDER_TYPES = {
  anthropic: {
    label: doNotTranslate('Anthropic'),
    modelsDevProvider: 'anthropic',
    defaultBaseUrl: 'https://api.anthropic.com/v1',
  },
  google: {
    label: doNotTranslate('Google'),
    modelsDevProvider: 'google',
    defaultBaseUrl: 'https://generativelanguage.googleapis.com/v1beta',
  },
  mistral: {
    label: doNotTranslate('Mistral'),
    modelsDevProvider: 'mistral',
    defaultBaseUrl: 'https://api.mistral.ai/v1',
  },
  openai: {
    label: doNotTranslate('OpenAI'),
    modelsDevProvider: 'openai',
    defaultBaseUrl: 'https://api.openai.com/v1',
  },
  xai: {
    label: doNotTranslate('xAI'),
    modelsDevProvider: 'xai',
    defaultBaseUrl: 'https://api.x.ai/v1',
  },
  'amazon-bedrock': {
    label: doNotTranslate('Amazon Bedrock'),
    modelsDevProvider: 'amazon-bedrock',
  },
  'openai-compatible': {
    label: doNotTranslate('OpenAI-compatible'),
    modelsDevProvider: '',
    defaultBaseUrl: 'https://openrouter.ai/api/v1',
  },
} as const;

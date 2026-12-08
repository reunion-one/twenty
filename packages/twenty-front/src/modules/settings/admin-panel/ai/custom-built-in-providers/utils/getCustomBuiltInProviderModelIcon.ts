import { type IconComponent } from 'twenty-ui/icon';

import { getModelIcon } from '@/ai/utils/getModelIcon';
import { type CustomBuiltInProvider } from '@/settings/admin-panel/ai/custom-built-in-providers/types/CustomBuiltInProvider';
import { ModelFamily } from '~/generated-metadata/graphql';

// mirrors the server's inferModelFamily, so the picker shows the logo the saved model gets
const MODEL_NAME_FAMILY_PATTERNS: [RegExp, ModelFamily][] = [
  [/claude/i, ModelFamily.CLAUDE],
  [/gpt|o[134]-|chatgpt/i, ModelFamily.GPT],
  [/gemini/i, ModelFamily.GEMINI],
  [/mistral|mixtral|pixtral/i, ModelFamily.MISTRAL],
  [/grok/i, ModelFamily.GROK],
];

export const getCustomBuiltInProviderModelIcon = (
  modelName: string,
  providerType: CustomBuiltInProvider['providerType'],
): IconComponent =>
  getModelIcon(
    MODEL_NAME_FAMILY_PATTERNS.find(([pattern]) =>
      pattern.test(modelName),
    )?.[1],
    providerType === 'openai-compatible' ? undefined : providerType,
  );

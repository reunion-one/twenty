import {
  AI_SDK_ANTHROPIC,
  AI_SDK_BEDROCK,
  AI_SDK_OPENAI_COMPATIBLE,
} from 'src/engine/metadata-modules/ai/ai-models/constants/ai-sdk-package.constant';

import { type AiProvidersConfig } from 'src/engine/metadata-modules/ai/ai-models/types/ai-providers-config.type';
import { buildCustomBuiltInProviderConfigs } from 'src/engine/metadata-modules/ai/custom-built-in-providers/utils/build-custom-built-in-provider-configs.util';

const CATALOG: AiProvidersConfig = {
  anthropic: {
    npm: AI_SDK_ANTHROPIC,
    models: [
      {
        name: 'claude',
        label: 'Claude',
        inputCostPerMillionTokens: 3,
        outputCostPerMillionTokens: 15,
        efforts: ['low', 'high'],
      },
    ],
  },
};

const CUSTOM_BUILT_IN_PROVIDER = {
  providerType: 'anthropic',
  label: 'Team B',
  apiKey: 'secret',
  models: [],
};

describe('buildCustomBuiltInProviderConfigs @custom', () => {
  it('copies the whole exact built-in model before a stored card', () => {
    const result = buildCustomBuiltInProviderConfigs(CATALOG, {
      team: {
        ...CUSTOM_BUILT_IN_PROVIDER,
        models: [{ name: 'claude', inputCostPerMillionTokens: 99 }],
      },
    });

    expect(result.team.models).toEqual([
      { ...CATALOG.anthropic.models?.[0], label: 'Claude' },
    ]);
  });

  it('uses the stored card price, label and reasoning levels', () => {
    const result = buildCustomBuiltInProviderConfigs(CATALOG, {
      team: {
        ...CUSTOM_BUILT_IN_PROVIDER,
        models: [
          {
            name: 'card',
            label: 'Card',
            inputCostPerMillionTokens: 2,
            efforts: ['medium'],
          },
        ],
      },
    });

    expect(result.team.models?.[0]).toEqual({
      name: 'card',
      label: 'Card',
      inputCostPerMillionTokens: 2,
      efforts: ['medium'],
    });
  });

  it('leaves unknown tags unpriced for the registry zero-cost default', () => {
    const result = buildCustomBuiltInProviderConfigs(CATALOG, {
      team: { ...CUSTOM_BUILT_IN_PROVIDER, models: [{ name: 'unknown' }] },
    });

    expect(result.team.models?.[0]).toEqual({
      name: 'unknown',
      label: 'unknown',
    });
    expect(result.team.models?.[0].inputCostPerMillionTokens ?? 0).toBe(0);
    expect(result.team.models?.[0].outputCostPerMillionTokens ?? 0).toBe(0);
  });

  it('uses the Bedrock npm and region', () => {
    const result = buildCustomBuiltInProviderConfigs(CATALOG, {
      bedrock: {
        ...CUSTOM_BUILT_IN_PROVIDER,
        providerType: 'amazon-bedrock',
        region: 'eu-west-1',
      },
    });

    expect(result.bedrock).toMatchObject({
      npm: AI_SDK_BEDROCK,
      name: 'amazon-bedrock',
      region: 'eu-west-1',
    });
    expect(result.bedrock.baseUrl).toBeUndefined();
  });

  it('keeps gateway model names, uses the compatible SDK and inherits catalog efforts by name', () => {
    const result = buildCustomBuiltInProviderConfigs(CATALOG, {
      gateway: {
        ...CUSTOM_BUILT_IN_PROVIDER,
        providerType: 'openai-compatible',
        baseUrl: 'https://gateway.example/v1',
        models: [
          { name: 'anthropic/claude-sonnet-4.5' },
          { name: 'claude', inputCostPerMillionTokens: 1 },
        ],
      },
    });

    expect(result.gateway).toMatchObject({
      npm: AI_SDK_OPENAI_COMPATIBLE,
      name: 'gateway',
      baseUrl: 'https://gateway.example/v1',
      models: [
        { name: 'anthropic/claude-sonnet-4.5' },
        {
          name: 'claude',
          inputCostPerMillionTokens: 1,
          efforts: ['low', 'high'],
        },
      ],
    });
    expect(result.gateway.models?.[0].efforts).toBeUndefined();
  });

  it('skips invalid stored entries without dropping valid custom built-in providers', () => {
    expect(
      Object.keys(
        buildCustomBuiltInProviderConfigs(CATALOG, {
          bad: { ...CUSTOM_BUILT_IN_PROVIDER, providerType: 'invalid' },
          nullEntry: null,
          valid: CUSTOM_BUILT_IN_PROVIDER,
          anthropic: CUSTOM_BUILT_IN_PROVIDER,
        }),
      ),
    ).toEqual(['valid']);
  });
});

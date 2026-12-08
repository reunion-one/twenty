# Custom built-in providers

**Status:** implemented 2026-12-08 as planned and checked live. Later additions: reasoning levels from models.dev and same-named built-in models, and `includeUsage` on OpenAI-compatible clients (see Conflict surface).

**Source reviewed:** `upgrade/2.66` at `0b326d08a22`.

An admin can add a "custom built-in provider": an extra API key for a built-in AI provider, or an OpenAI-compatible gateway. Each one has its own models, so an agent, a workflow step or a tier default can pick "Claude through Team B's key" or "Claude through our gateway" instead of "Claude through the main key".

## What already exists

- **Built-in providers** come from `ai-models/ai-providers.json`: `openai`, `anthropic`, `google`, `mistral`, `xai`, `typesafe-ai`. Each reads one key from one config variable (`{{ANTHROPIC_API_KEY}}` …), resolved by `ProviderConfigService.resolveProviderTemplates`.
- **Custom providers** live in the sensitive JSON config variable `AI_PROVIDERS` (group LLM).
  - They are merged in `ProviderConfigService.getResolvedProviders` only while `CustomAiProviderAccessService` allows it (25 seats, enterprise key or billing).
  - Their admin resolver and service are `/* @license Enterprise */`.
- **Registry:**
  - `AiModelRegistryService.registerModelsFromProviders` builds one SDK instance per provider entry (`SdkProviderFactoryService.createProvider`) and registers each model as `<providerKey>/<modelName>`.
  - It rebuilds when any LLM config variable changes (`ensureFresh`), so a new LLM-group variable needs no wiring there.
- **SDK builders:**
  - OpenAI, Anthropic, Google, Mistral and xAI pass `apiKey` and `baseUrl` (empty = SDK default).
    - `@ai-sdk/openai` (v4) calls OpenAI's Responses API, which most compatible gateways do not serve.
  - `@ai-sdk/openai-compatible` speaks `/chat/completions` and requires `baseUrl`.
  - Bedrock passes `apiKey` and `region` (default `us-east-1`) and ignores `baseUrl`.
- **Native tools** (web search …) are chosen by SDK package (`NATIVE_MODEL_TOOLS_BY_SDK_PACKAGE`) and reach the SDK by provider key (`getRawProvider`).
  - An Anthropic/OpenAI/xAI custom built-in provider gets them with no extra code.
  - `openai-compatible` has none, so a gateway never receives a vendor-only tool.
- **Model family** is inferred from the model name first (`inferModelFamily`), so `anthropic/claude-…` through a gateway is still Claude.
- **Models are enabled by default;** the admin panel stores disabled model ids. Usage and billing key off the model id, so custom built-in provider usage shows separately for free.
- **models.dev:** `ModelsDevCatalogService` (not Enterprise) fetches `MODELS_DEV_API_URL` and caches it for 24 hours.
  - It returns per-provider model cards: input, output and cache prices, context window, max output, input modalities and reasoning.
  - It covers about 70 providers, including gateways (OpenRouter, Vercel) and `amazon-bedrock`.
  - The built-in catalog is generated from it (`scripts/ai-catalog-sync`).
- **Catalog readings:** `withReadingsFromAnyProvider` copies only efforts and benchmarks across providers, never prices.

## Behaviour

1. **Providers list:** one new item, **Custom built-in provider**, under the built-in Providers list. It shows "N providers" or "None". The existing built-in and custom provider rows and pages do not change.
2. **Custom built-in providers page** (`/settings/admin-panel/ai/custom-built-in-providers`): one row per custom built-in provider and an **Add provider** footer.
   - A row reads "Team B", described as "Anthropic · api.example.com".
   - Bedrock rows show the region; an empty base URL shows "default URL".
3. **Provider form**, used for add and edit (`/settings/admin-panel/ai/custom-built-in-providers/new`, `/settings/admin-panel/ai/custom-built-in-providers/:providerKey`):
   - **Provider:** Anthropic, Google, Mistral, OpenAI, xAI, Amazon Bedrock, OpenAI-compatible.
     - Not TypeSafe AI: Classify and the chat reply check always call `typesafe-ai/jev-latest`, so an extra TypeSafe custom built-in provider would never be used.
     - Bedrock accepts only an API key, not IAM credentials.
   - **Name:** required. Locked after creation, because it is part of every model id.
   - **API key:** required on create. On edit it shows the masked key; empty keeps the saved one.
   - **Base URL:**
     - required for OpenAI-compatible;
     - optional for the others (empty = SDK default);
     - replaced by **Region** for Bedrock (optional, empty = `us-east-1`).
   - **Model info from:** a models.dev provider. It is preset to the chosen provider (`anthropic`, `google`, `mistral`, `openai`, `xai`, `amazon-bedrock`) and empty for OpenAI-compatible until picked (e.g. `openrouter`). It feeds the tag suggestions and the model cards. Optional: a gateway that models.dev does not list leaves it empty, gets no suggestions, and its tags are unpriced (Behaviour 5.3).
   - **Models:** tags. Suggestions are that models.dev provider's language models; any typed name is accepted, including gateway names with a slash (`anthropic/claude-sonnet-4.5`). A new custom built-in provider starts with no models.
   - **Remove provider** on edit. There is no check that agents, workflows or tier defaults use its models: they stop resolving, the same as removing a custom provider.
4. **Model ids:**
   - provider key = `slugify("<providerType>-<name>")`, e.g. `anthropic-team-b` or `openai-compatible-my-gateway`;
   - models are `anthropic-team-b/claude-sonnet-4-5` or `openai-compatible-my-gateway/anthropic/claude-sonnet-4.5`;
   - the main key's ids (`anthropic/…`) never change.
5. **Model details, first match wins:**
   1. **Built-in model.** The tag exactly matches one of the parent built-in provider's models. That model is copied whole at registry build time (price, limits, modalities, reasoning, efforts, benchmarks, kind), so it follows catalog updates.
   2. **models.dev card.** The tag matches a card of the chosen models.dev provider. The card (prices, context window, max output, modalities, reasoning, and reasoning levels from models.dev `reasoning_options`) is copied into the custom built-in provider **when the form is saved**. It does not change afterwards until the custom built-in provider is saved again, and it keeps working if models.dev is unreachable later.
   3. **Otherwise:** zero cost and the default token limits.

   For cases 2 and 3, reasoning levels (efforts) and benchmarks then come from a same-named model of any built-in provider, through the existing `inheritCatalogReadings` that native custom providers use. A Bedrock prefix such as `eu.anthropic.` still matches, and prices are never copied this way. A tag with no same-named built-in model gets no reasoning levels, the same as a native custom provider.

   The label is the built-in or card name, or the tag when nothing matched. It carries no provider suffix: pickers, the models table and the hover card already show the provider name ("GPT-6 Luna · Codex LB" with the qualifier in grey).
6. **Which provider to pick for a gateway (guidance, no extra setting):**
   - **Chat API only** (`/chat/completions`, most gateways): pick **OpenAI-compatible**. `@ai-sdk/openai-compatible` 3.x has no Responses API support.
   - **Responses API** (`/responses`, e.g. LiteLLM): pick **OpenAI** with the gateway as Base URL. `@ai-sdk/openai` 4.x always calls Responses here.
     - With web search on, this choice attaches OpenAI's hosted web-search tool. A gateway that routes the call to Claude or Gemini will likely reject it.
     - For a gateway that mixes vendors, prefer OpenAI-compatible.
   - There is no per-provider "API style" switch.
7. **Not seat-gated:** custom built-in providers are registered whatever `CustomAiProviderAccessService` says, like built-in providers.
8. **Tier defaults:** unchanged. The automatic chain never picks a custom built-in provider model; a custom built-in provider model is used only where someone pins it.
9. **Who:** admin panel users only (`AdminPanelGuard`, same access policy as the AI provider admin resolver).
10. **Keys are literal:** `{{VAR}}` templates are not resolved in custom built-in providers, the same rule as custom providers.

## Implementation

**Naming:** the feature is "custom built-in provider" everywhere: `CustomBuiltInProvider…` types, classes and components; `customBuiltInProvider…` variables and functions; `custom-built-in-provider…` files; `CUSTOM_BUILT_IN_…` constants. The key is `providerKey`, and the SDK choice is `providerType`. The word "account" is not used in code, strings or logs.

Fork-owned code goes in new folders. Upstream files get registration-point edits only (see Conflict surface). Nothing imports from or edits a `/* @license Enterprise */` file.

### Server

New folder `packages/twenty-server/src/engine/metadata-modules/ai/custom-built-in-providers/`.

**`constants/custom-built-in-provider-types.constant.ts`:** `CUSTOM_BUILT_IN_PROVIDER_TYPES`, the allowed provider types.

| Provider type | npm | `name` | Default models.dev id | Built-in parent |
|---|---|---|---|---|
| `anthropic`, `google`, `mistral`, `openai`, `xai` | from the catalog entry | from the catalog entry | same key | the catalog entry |
| `amazon-bedrock` | `AI_SDK_BEDROCK` | `'amazon-bedrock'` | `amazon-bedrock` | none |
| `openai-compatible` | `AI_SDK_OPENAI_COMPATIBLE` | the provider key | none | none |

**Type and zod schema (`types/`):** `CustomBuiltInProvider = { providerType, label, apiKey, baseUrl?, region?, modelsDevProvider?, models: CustomBuiltInProviderModel[] }`.
- `CustomBuiltInProviderModel` = `{ name }` plus the optional card fields: `label`, `inputCostPerMillionTokens`, `outputCostPerMillionTokens`, `cachedInputCostPerMillionTokens`, `cacheCreationCostPerMillionTokens`, `contextWindowTokens`, `maxOutputTokens`, `modalities`, `supportsReasoning`.
- The stored config is `Record<providerKey, CustomBuiltInProvider>`.

**`utils/build-custom-built-in-provider-configs.util.ts`:** `(catalog, custom built-in providers) => AiProvidersConfig`.
- For each custom built-in provider: `{ npm, name }` from the constant or the parent, then `label`, `apiKey`, and `baseUrl` or `region`.
- `models` is built as in Behaviour 5 (built-in parent match, then the stored card, then a bare `{ name }`), with the suffixed label.
- Pure function, unit-tested.

**`services/custom-built-in-provider.service.ts`:**
- `list()`: custom built-in providers with the key masked as `first 8 chars + "..."`, the same as `getMaskedProviders`.
- `save(input)`. The input carries the model names only; the server builds the cards.
  - **Create** when `providerKey` is absent:
    - derive the key, then reject it if it is empty, a catalog provider name, an `AI_PROVIDERS` key or an existing custom built-in provider;
    - `apiKey` is required;
    - `baseUrl` is required for `openai-compatible`.
  - **Update** when `providerKey` is given: `providerType` and `label` are ignored (locked), and an empty `apiKey` keeps the stored one.
  - **Cards:** if `modelsDevProvider` is set, call `ModelsDevCatalogService.getModelSuggestions(modelsDevProvider)` once and copy the matching card onto each tag. A failed or empty fetch saves the tags without cards; it never blocks the save.
  - Validate with the zod schema. Write `CUSTOM_BUILT_IN_AI_PROVIDERS` through `TwentyConfigService.set`, the same as custom providers.
- `remove(providerKey)`.

**`custom-built-in-provider.resolver.ts`:** `@AdminResolver()`, the same `AccessPolicyGuard` principals as `AdminPanelAiProviderResolver`, and `@UseGuards(AdminPanelGuard)` on each field:
- `getCustomBuiltInProviders`;
- `getCustomBuiltInProviderModelsDevProviders`, which wraps `ModelsDevCatalogService.getProviderSuggestions`;
- `getCustomBuiltInProviderModelSuggestions(modelsDevProvider)`, which wraps `getModelSuggestions` and returns names only;
- `saveCustomBuiltInProvider(input)`;
- `removeCustomBuiltInProvider(providerKey)`.

Plus the DTOs it needs.

**`custom-built-in-providers.module.ts`:** provides the service and resolver, and gets `ModelsDevCatalogService` from wherever the AI models module exports it. If it is not exported, provide it here: it is stateless apart from its own cache.

Upstream registration edits:

- **`twenty-config/config-variables.ts`:** add `CUSTOM_BUILT_IN_AI_PROVIDERS`. Sensitive, group `LLM`, type JSON, default `{}`. Copy the decorators from `AI_PROVIDERS`.
- **`ai-models/services/provider-config.service.ts` (`getResolvedProviders`):** after `resolveTemplates`, spread `buildCustomBuiltInProviderConfigs(catalog, customBuiltInProviders)` into `catalog`, before the `includeCustomProviders` branch. That way custom built-in providers are never gated, and a same-key custom provider would still win (see Shortcuts).
- **`admin-panel/admin-panel.module.ts`** (no Enterprise header; it already registers `AdminPanelAiProviderResolver`): import `CustomBuiltInProvidersModule`.

### Front

New folder `packages/twenty-front/src/modules/settings/admin-panel/ai/custom-built-in-providers/`:

- graphql documents for the three queries and two mutations (admin client), and the hook `useCustomBuiltInProviders`;
- **`SettingsAdminBuiltInProvidersListCard`:** the built-in rows plus a last "Custom built-in provider" row (`IconPlug`, green "N configured" status) linking to the list page.
- **Models tags input:** reuse an existing chip or tag input if one fits a settings form, otherwise `Chip` plus a text input that adds on Enter, with the suggestions as a dropdown.

New pages in `packages/twenty-front/src/pages/settings/admin-panel/`:

- **`SettingsAdminCustomBuiltInProviders.tsx`:** the list, built with `SettingsListCard` and the provider icon via `getProviderIcon`, with an "Add provider" footer.
- **`SettingsAdminCustomBuiltInProviderForm.tsx`:** add and edit. Follow `SettingsAdminNewAiProvider`'s layout (`SettingsPageLayout`, `SaveAndCancelButtons`, `Select`, text inputs).
  - Base URL is required for OpenAI-compatible. Bedrock shows Region instead of Base URL.
  - "Model info from" is a searchable `Select` of models.dev providers, preset from the provider choice.
  - On edit, Provider and Name are disabled, and Remove provider uses `ConfirmationDialog`.
  - After save or remove, refetch the custom built-in providers, `GET_AI_PROVIDERS`, `GET_ADMIN_AI_MODELS` and client config.

Upstream registration edits:

- **`twenty-shared/src/types/SettingsPath.ts`:** add `AdminPanelCustomBuiltInProviders = 'admin-panel/ai/custom-built-in-providers'`, `AdminPanelNewCustomBuiltInProvider = 'admin-panel/ai/custom-built-in-providers/new'` and `AdminPanelCustomBuiltInProviderDetail = 'admin-panel/ai/custom-built-in-providers/:providerKey'`.
- **`app/components/SettingsRoutes.tsx`:** two lazy routes next to `AdminPanelAiProviderDetail`.
- **`settings/admin-panel/ai/components/SettingsAdminAI.tsx`:**
  - render `<SettingsAdminBuiltInProvidersListCard providers={catalogProviders} />` in place of the built-in `SettingsAdminAiProviderListCard`;
  - filter provider keys out of `customProviders`. They come back from `getAiProviders` with `source: 'custom'`.

Strings use Lingui with no brand name. Icons come from `twenty-ui/icon`; check `icon-dictionary.md` for a key or provider icon. Do not commit catalogs.

### Generated types

Admin schema documents are hand-written (`useApolloAdminClient`). If a generate step covers the admin schema, run it and commit the output in the final chore commit with the other generated files.

### Test

One `@custom` unit spec for `buildCustomBuiltInProviderConfigs`:

- a built-in-matched tag copies price and efforts; a gateway tag named like a catalog model inherits its efforts but keeps its own price;
- a tag with a stored card uses the card's price;
- an unknown tag gets zero cost;
- a Bedrock custom built-in provider gets `region` and `AI_SDK_BEDROCK`;
- an OpenAI-compatible custom built-in provider gets `AI_SDK_OPENAI_COMPATIBLE` and its `baseUrl`, and keeps a slash in the model name.

No integration spec beyond that unless the review finds a gap.

### Docs

`FEATURE.md` in this folder; status updated after implementation. Add the `custom-features/README.md` row in the chore commit.

## Conflict surface

| Upstream file | Edit |
|---|---|
| `twenty-server/.../twenty-config/config-variables.ts` | one config variable |
| `twenty-server/.../ai-models/services/provider-config.service.ts` | one spread in `getResolvedProviders` |
| `twenty-server/.../admin-panel/admin-panel.module.ts` | one import |
| `twenty-shared/src/types/SettingsPath.ts` | three entries |
| `twenty-server/.../ai-models/services/models-dev-catalog.service.ts` | `efforts` on `ModelsDevModelSuggestion`, from models.dev `reasoning_options` (the `effort` entry) |
| `twenty-server/.../ai-models/types/models-dev-model.type.ts` | the `reasoning_options` field |
| `twenty-server/.../ai-models/services/sdk-provider-factory.service.ts` | `includeUsage: true` on the OpenAI-compatible client, so streamed replies report tokens (also fixes native custom providers) |
| `twenty-front/.../app/components/SettingsRoutes.tsx` | two lazy pages, three routes |
| `twenty-front/.../ai/components/SettingsAdminAI.tsx` | the built-in list card swapped for ours, one filter |

## Live checks

On the dev stack, logged in as an admin:

1. Add an Anthropic custom built-in provider "Team B" with a real key and tags `claude-haiku-4-5` and `my-test-name`. Check the following:
   - the Custom built-in provider item shows "1 provider";
   - `anthropic-team-b/claude-haiku-4-5` appears in the tier default picker, shown with "Team B" as its provider qualifier, priced like the main key's model and offering the same effort levels;
   - `my-test-name` appears with zero cost.
2. Pin the custom built-in provider model on an agent and send a chat message. It must answer, and usage must show the custom built-in provider model id.
3. Edit the custom built-in provider. The Name and Provider are locked. Leave the key empty and save: the agent still answers. Remove a tag and confirm it is gone from the pickers.
4. Add an OpenAI-compatible custom built-in provider with a gateway key if one is available (e.g. OpenRouter). Set Model info from to `openrouter` and add tags like `anthropic/claude-sonnet-4.5` and `openai/gpt-5`. Check the following:
   - both appear with models.dev prices;
   - a pinned agent answers through each;
   - nothing breaks on the second slash in the model id (picker, agent save, chat, usage).

   Without a gateway key, check the save, the prices and the pickers only.
5. Remove the custom built-in provider. The pinned agent then fails to resolve its model, exactly as with a removed custom provider.
6. Confirm custom built-in providers never show in the Custom Providers list, and that the built-in provider pages are unchanged.

## Shortcuts

- shortcut: models.dev cards are copied at save time and do not refresh on their own. Re-save the custom built-in provider to pick up new prices; add a refresh job if stale prices become a problem.
- shortcut: tags without a built-in or models.dev match are unpriced and get default token limits. Add per-tag cost fields if billing ever needs them.
- shortcut: no "in use" check on remove. Add one if pinned custom built-in provider models get removed by mistake.
- shortcut: a custom provider added later with the same key as a custom built-in provider shadows it, because the Enterprise add-provider check does not know custom built-in providers. That needs a deliberately colliding name; it is fixed by renaming either one.
- shortcut: when the custom-provider gate is off, `buildModelNotFoundMessage` adds the enterprise hint to any missing non-catalog model, including a removed custom built-in provider model. The wording is misleading but the error is correct.

## Out of scope

- Key rotation, load balancing or failover between custom built-in providers.
- A per-provider Chat/Responses API switch (see Behaviour 6).
- Per-workspace keys or per-workspace custom built-in provider visibility.
- TypeSafe AI custom built-in providers, Bedrock IAM credentials and Azure (custom providers cover those).
- Fetching prices from each vendor's or gateway's own model-list endpoint; models.dev is the single card source.
- Borrowing the original vendor's price for an unlisted gateway's `vendor/model` tags; they stay unpriced.
- Changing the built-in or custom provider pages, the custom-provider gate, or tier default selection.

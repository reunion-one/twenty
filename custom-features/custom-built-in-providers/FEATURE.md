# Custom built-in providers

**Status:** implemented 2026-12-08 and checked live. Read [PLAN.md](PLAN.md) for the decisions.

**Evidence:** the `upgrade/2.66` source at `0b326d08a22`. Deployment state is not inferred from code.

## Native behavior

Each built-in AI provider (OpenAI, Anthropic, Google, Mistral, xAI, TypeSafe AI) holds exactly one API key from one config variable, shared by every workspace. A second key is only possible as a custom provider. Custom providers are an Organization feature: free up to 25 seats, and above that they need an enterprise key.

## Behavior

- Admin Panel > AI > Providers gets one last row, **Custom built-in provider**, with an "# configured" status. It opens a list of custom built-in providers with an **Add provider** button.
- A custom built-in provider has these fields:
  - **Provider:** Anthropic, Google, Mistral, OpenAI, xAI, Amazon Bedrock or OpenAI-compatible;
  - **Name:** provider type and name are locked after creation;
  - **API key;**
  - **Base URL:** required for OpenAI-compatible, optional otherwise; **Region** for Bedrock;
  - **Model info from:** a models.dev provider;
  - **Models:** a picker with models.dev suggestions and any typed name; each model shows its vendor icon.
- One OpenAI-compatible custom built-in provider can serve models from several vendors, e.g. `anthropic/claude-sonnet-4.5` and `openai/gpt-5` through OpenRouter.
- **Choosing for a gateway:** OpenAI-compatible speaks only the Chat API (`/chat/completions`). OpenAI with a Base URL speaks only the Responses API (`/responses`) and adds OpenAI's web-search tool when web search is on, so mixed-vendor gateways should use OpenAI-compatible.
- Custom built-in provider models get their own ids, e.g. `anthropic-team-b/claude-sonnet-4-5`. They can be picked anywhere a model is picked: agents, workflow steps, tier defaults and workspace settings. The main key's models and ids are unchanged.
- **Model details:**
  - a model matching the provider's built-in model copies everything, including reasoning levels;
  - otherwise the models.dev card (price, limits, and reasoning levels from `reasoning_options`) is copied when the provider is saved, and re-saving refreshes it;
  - reasoning levels still missing are inherited from a built-in model with the same name, like native custom providers;
  - otherwise the model is unpriced and has no reasoning levels. That includes every model of a gateway that models.dev does not list.
- OpenAI-compatible clients request token usage on streamed replies (`includeUsage`), so chat context, tokens and credits are counted. This also fixes native custom OpenAI-compatible providers.
- Custom built-in providers are not seat-gated, have no automatic tier selection and no in-use check on remove, and are stored in the sensitive config variable `CUSTOM_BUILT_IN_AI_PROVIDERS`.

## Upgrade path

No schema change and no upgrade command. The config variable defaults to `{}`.

## Verify after an upgrade

- Check that `ProviderConfigService.getResolvedProviders`, the catalog keys in `ai-providers.json`, and the SDK builders' `apiKey`, `baseUrl` and `region` handling still match PLAN.md.
- Check that `SettingsAdminAI` still splits providers by `source`.
- Check that the seat gate (`CustomAiProviderAccessService`) still only drops `AI_PROVIDERS` entries, not the catalog our providers join.
- Check that models.dev still sends `reasoning_options` and that `createOpenAICompatible` still takes `includeUsage`.
- Run the `@custom` spec and the PLAN.md live checks.

## Source map

| Area | Files |
|---|---|
| Server, fork-owned | `twenty-server/src/engine/metadata-modules/ai/custom-built-in-providers/` (types and constants, zod schema, service, admin resolver, module, `build-custom-built-in-provider-configs.util.ts` and its `@custom` spec) |
| Front, fork-owned | `twenty-front/src/modules/settings/admin-panel/ai/custom-built-in-providers/` and the pages `SettingsAdminCustomBuiltInProviders.tsx`, `SettingsAdminCustomBuiltInProviderForm.tsx` |
| Upstream edits | see the Conflict surface table in PLAN.md |

# Editable AI system prompts

**Status:** implemented in the current source. Read [PLAN.md](PLAN.md) for implementation details and preserved decisions.

**Evidence:** current branch source and the commits below. Native-baseline summaries are inferred from the source comparison with `twenty/v2.66.3`; deployment state is not inferred from code.

## Native behavior and desired behavior

Native Twenty assembles system prompts from built-in sections. This fork lets workspace AI settings replace individual sections without patching their runtime builders, and insert current user, workspace, tool and skill values through variables.

Settings → AI → Prompts offers ten editable sections: Assistant Identity, Base Instructions, Browsing Context, Conversation Attachment, Response Format, Tool Catalog, Component Builder, Skill Catalog, Participants and User Context. Save persists a workspace-wide TipTap document; Reset removes the override. A hash of the default template flags changed upstream defaults. Runtime and preview use the same override service; an override replaces an emitted section rather than forcing a conditional section to appear. The resolver retains upstream workspace authentication and AI-settings permission guards. Unknown variable names are rejected by the server.

Overrides use `keyValuePair` type `AI_SYSTEM_PROMPT_OVERRIDE`, scoped to workspace with no user id. The ordinary agent/custom-agent/workflow prompt assembly paths use these overrides. This is editable prompt content, not a replacement for tool permission enforcement.

## Commits on upgrade/2.66

`a3d0dd30d5b`, `71266429f94`, `623712c9695`, `9be8af16bda`; shared metadata client regeneration: `2efd268565a`.

## Verify after an upgrade

After an upgrade, run the override-service, template/catalog/context and settings/editor specs. Check Save/Reset, blank and unknown variables, a changed default hash, and every editable section including Component Builder. Compare preview with a real chat turn and a workflow/custom-agent turn. Verify another workspace and an unauthorized user cannot change these settings. Confirm the key-value enum exists on both fresh and upgraded databases; regenerate metadata clients after DTO changes.

## Prompt variables

Use literal tokens such as `{{user.firstName}}` in templates, or the editor's variable picker. This is the current 50-name front catalog; the server allowlist is `ai-system-prompt-variable-names.constant.ts`. Tool/skill lists use the current permitted catalog; preview preloads and live-turn preloads can differ. List values include their empty-catalog text; counts become zero when empty.

| Token | Meaning |
|---|---|
| `{{assistant.displayName}}` | The assistant display name for this workspace, or the default assistant name when none is set. |
| `{{user.firstName}}` | The first name of the user making the request. Empty when unavailable. |
| `{{user.lastName}}` | The last name of the user making the request. Empty when unavailable. |
| `{{user.jobTitle}}` | The job title from the current user profile. Inserts "Not set" when no job title is set. |
| `{{user.locale}}` | The locale code from the current user profile, such as en-US. |
| `{{user.timezone}}` | The timezone from the current user profile, such as Europe/Paris. Inserts "Not set" when the timezone is empty or invalid. |
| `{{user.userWorkspaceId}}` | The ID of the current user's membership in this workspace. |
| `{{workspace.name}}` | The display name of the workspace where the request is made. |
| `{{workspace.id}}` | The unique ID of the workspace where the request is made. |
| `{{currentDate}}` | The current date in English with the full weekday, month, day and year. Uses the user timezone, or the server timezone when unavailable or invalid. |
| `{{objects.list}}` | A bulleted list of singular object API names with record tools, or a sentence saying no objects are available. |
| `{{objects.count}}` | The number of objects with record tools, or 0 when none are available. |
| `{{tools.list}}` | A bulleted list of exact tool names across all categories, or a sentence saying no tools are available. A trailing check mark means pre-loaded. |
| `{{tools.count}}` | The number of available tools across all categories, or 0 when none are available. |
| `{{tools.preloaded.list}}` | A bulleted list of exact tool names loaded for the turn in live chat, or registry preloads in preview. Inserts a sentence when none are pre-loaded. A trailing check mark means pre-loaded. |
| `{{tools.preloaded.count}}` | The number of tools loaded for the turn in live chat, or registry preloads in preview. Inserts 0 when none are pre-loaded. |
| `{{tools.discovery.list}}` | A bulleted list of exact names of available helpers for discovering and running tools or loading skills, or a sentence saying none are available. |
| `{{tools.discovery.count}}` | The number of available discovery tools, or 0 when none are available. |
| `{{tools.record.list}}` | A bulleted list of exact record tool names, or a sentence saying no record tools are available. A trailing check mark means pre-loaded. |
| `{{tools.record.count}}` | The number of available record tools, or 0 when none are available. |
| `{{tools.record.patterns.list}}` | A bulleted list of record operation patterns, such as find_many_{object}, or a sentence saying no record operations are available. |
| `{{tools.record.patterns.count}}` | The number of available record operation patterns, or 0 when none are available. |
| `{{tools.record.other.list}}` | A bulleted list of exact record tool names missing an object or operation, or a sentence saying no other record tools are available. A trailing check mark means pre-loaded. |
| `{{tools.record.other.count}}` | The number of record tools missing an object or operation, or 0 when none are available. |
| `{{tools.action.list}}` | A bulleted list of exact action tool names, or a sentence saying none are available. A trailing check mark means pre-loaded. |
| `{{tools.action.count}}` | The number of available action tools, or 0 when none are available. |
| `{{tools.workflow.list}}` | A bulleted list of exact workflow tool names, or a sentence saying none are available. A trailing check mark means pre-loaded. |
| `{{tools.workflow.count}}` | The number of available workflow tools, or 0 when none are available. |
| `{{tools.metadata.list}}` | A bulleted list of exact metadata tool names, or a sentence saying none are available. A trailing check mark means pre-loaded. |
| `{{tools.metadata.count}}` | The number of available metadata tools, or 0 when none are available. |
| `{{tools.view.list}}` | A bulleted list of exact view tool names, or a sentence saying none are available. A trailing check mark means pre-loaded. |
| `{{tools.view.count}}` | The number of available view tools, or 0 when none are available. |
| `{{tools.frontComponent.list}}` | A bulleted list of exact front component tool names, or a sentence saying none are available. A trailing check mark means pre-loaded. |
| `{{tools.frontComponent.count}}` | The number of available front component tools, or 0 when none are available. |
| `{{tools.pageLayout.list}}` | A bulleted list of exact page layout tool names, or a sentence saying none are available. A trailing check mark means pre-loaded. |
| `{{tools.pageLayout.count}}` | The number of available page layout tools, or 0 when none are available. |
| `{{tools.navigationMenuItem.list}}` | A bulleted list of exact navigation menu item tool names, or a sentence saying none are available. A trailing check mark means pre-loaded. |
| `{{tools.navigationMenuItem.count}}` | The number of available navigation menu item tools, or 0 when none are available. |
| `{{tools.webhook.list}}` | A bulleted list of exact webhook tool names, or a sentence saying none are available. A trailing check mark means pre-loaded. |
| `{{tools.webhook.count}}` | The number of available webhook tools, or 0 when none are available. |
| `{{tools.logicFunction.list}}` | A bulleted list of exact logic function tool names, or a sentence saying none are available. A trailing check mark means pre-loaded. |
| `{{tools.logicFunction.count}}` | The number of available logic function tools, or 0 when none are available. |
| `{{tools.role.list}}` | A bulleted list of exact role tool names, or a sentence saying none are available. A trailing check mark means pre-loaded. |
| `{{tools.role.count}}` | The number of available role tools, or 0 when none are available. |
| `{{tools.agent.list}}` | A bulleted list of exact agent tool names, or a sentence saying none are available. A trailing check mark means pre-loaded. |
| `{{tools.agent.count}}` | The number of available agent tools, or 0 when none are available. |
| `{{tools.mcp.list}}` | A bulleted list of exact MCP tool names, or a sentence saying none are available. A trailing check mark means pre-loaded. |
| `{{tools.mcp.count}}` | The number of available MCP tools, or 0 when none are available. |
| `{{skills.list}}` | A bulleted list with the skill name and its short description on each line, or a sentence saying no skills are available. |
| `{{skills.count}}` | The number of available skills, or 0 when none are available. |

## Source map

Paths are relative to the repository root. Status compares the current source with `twenty/v2.66.3`; overlapping integration files can appear in more than one feature. Reasons describe the file's role in this feature. The concise behavior above is source-backed; any inference is explicitly labeled.

<details>
<summary>Upstream edits and new files, one file per row</summary>

| File | Change | Reason |
|---|---|---|
| [packages/twenty-client-sdk/src/metadata/generated/schema.graphql](../../packages/twenty-client-sdk/src/metadata/generated/schema.graphql) | upstream edit | Regenerated metadata/query contracts for the feature's server schema. |
| [packages/twenty-client-sdk/src/metadata/generated/schema.ts](../../packages/twenty-client-sdk/src/metadata/generated/schema.ts) | upstream edit | Regenerated metadata/query contracts for the feature's server schema. |
| [packages/twenty-client-sdk/src/metadata/generated/types.ts](../../packages/twenty-client-sdk/src/metadata/generated/types.ts) | upstream edit | Regenerated metadata/query contracts for the feature's server schema. |
| [packages/twenty-front/src/generated-metadata/graphql.ts](../../packages/twenty-front/src/generated-metadata/graphql.ts) | upstream edit | Regenerated metadata/query contracts for the feature's server schema. |
| [packages/twenty-front/src/generated-metadata/schema.ts](../../packages/twenty-front/src/generated-metadata/schema.ts) | upstream edit | Regenerated metadata/query contracts for the feature's server schema. |
| [packages/twenty-front/src/modules/ai/graphql/mutations/deleteAiSystemPromptOverride.ts](../../packages/twenty-front/src/modules/ai/graphql/mutations/deleteAiSystemPromptOverride.ts) | new file | Exposes the feature's settings/configuration query or mutation contract. |
| [packages/twenty-front/src/modules/ai/graphql/mutations/upsertAiSystemPromptOverride.ts](../../packages/twenty-front/src/modules/ai/graphql/mutations/upsertAiSystemPromptOverride.ts) | new file | Exposes the feature's settings/configuration query or mutation contract. |
| [packages/twenty-front/src/modules/ai/graphql/queries/getAiSystemPromptOverrideSections.ts](../../packages/twenty-front/src/modules/ai/graphql/queries/getAiSystemPromptOverrideSections.ts) | new file | Exposes the feature's settings/configuration query or mutation contract. |
| [packages/twenty-front/src/modules/settings/ai/system-prompt-overrides/components/SettingsAiPromptSection.tsx](../../packages/twenty-front/src/modules/settings/ai/system-prompt-overrides/components/SettingsAiPromptSection.tsx) | new file | Edits, previews, saves and resets one prompt section. |
| [packages/twenty-front/src/modules/settings/ai/system-prompt-overrides/components/SettingsAiPromptSectionList.tsx](../../packages/twenty-front/src/modules/settings/ai/system-prompt-overrides/components/SettingsAiPromptSectionList.tsx) | new file | Lists the editable prompt sections in AI settings. |
| [packages/twenty-front/src/modules/settings/ai/system-prompt-overrides/components/SettingsAiPromptVariablePicker.tsx](../../packages/twenty-front/src/modules/settings/ai/system-prompt-overrides/components/SettingsAiPromptVariablePicker.tsx) | new file | Lets users insert an allowlisted variable into a prompt. |
| [packages/twenty-front/src/modules/settings/ai/system-prompt-overrides/components/SettingsAiPromptVariableSuggestionMenu.tsx](../../packages/twenty-front/src/modules/settings/ai/system-prompt-overrides/components/SettingsAiPromptVariableSuggestionMenu.tsx) | new file | Displays matching variable suggestions while composing a prompt. |
| [packages/twenty-front/src/modules/settings/ai/system-prompt-overrides/components/SettingsAiPromptVariableTagChip.tsx](../../packages/twenty-front/src/modules/settings/ai/system-prompt-overrides/components/SettingsAiPromptVariableTagChip.tsx) | new file | Displays a prompt variable as an editor chip. |
| [packages/twenty-front/src/modules/settings/ai/system-prompt-overrides/components/__tests__/SettingsAiPromptSection.test.tsx](../../packages/twenty-front/src/modules/settings/ai/system-prompt-overrides/components/__tests__/SettingsAiPromptSection.test.tsx) | new file | Regression coverage for Settings Ai Prompt Section. |
| [packages/twenty-front/src/modules/settings/ai/system-prompt-overrides/components/__tests__/SettingsAiPromptVariablePicker.test.tsx](../../packages/twenty-front/src/modules/settings/ai/system-prompt-overrides/components/__tests__/SettingsAiPromptVariablePicker.test.tsx) | new file | Regression coverage for Settings Ai Prompt Variable Picker. |
| [packages/twenty-front/src/modules/settings/ai/system-prompt-overrides/components/__tests__/SettingsAiPromptVariableTagChip.test.tsx](../../packages/twenty-front/src/modules/settings/ai/system-prompt-overrides/components/__tests__/SettingsAiPromptVariableTagChip.test.tsx) | new file | Regression coverage for Settings Ai Prompt Variable Tag Chip. |
| [packages/twenty-front/src/modules/settings/ai/system-prompt-overrides/constants/AiSystemPromptEditorProfile.ts](../../packages/twenty-front/src/modules/settings/ai/system-prompt-overrides/constants/AiSystemPromptEditorProfile.ts) | new file | Configures the prompt editor with variable support. |
| [packages/twenty-front/src/modules/settings/ai/system-prompt-overrides/constants/AiSystemPromptVariables.ts](../../packages/twenty-front/src/modules/settings/ai/system-prompt-overrides/constants/AiSystemPromptVariables.ts) | new file | Defines variable-picker names, grouping and human descriptions. |
| [packages/twenty-front/src/modules/settings/ai/system-prompt-overrides/constants/__tests__/AiSystemPromptVariables.test.ts](../../packages/twenty-front/src/modules/settings/ai/system-prompt-overrides/constants/__tests__/AiSystemPromptVariables.test.ts) | new file | Regression coverage for Ai System Prompt Variables. |
| [packages/twenty-front/src/modules/settings/ai/system-prompt-overrides/extensions/AiSystemPromptVariableSuggestion.ts](../../packages/twenty-front/src/modules/settings/ai/system-prompt-overrides/extensions/AiSystemPromptVariableSuggestion.ts) | new file | Connects variable completion to the prompt editor. |
| [packages/twenty-front/src/modules/settings/ai/system-prompt-overrides/extensions/__tests__/AiSystemPromptVariableSuggestion.test.ts](../../packages/twenty-front/src/modules/settings/ai/system-prompt-overrides/extensions/__tests__/AiSystemPromptVariableSuggestion.test.ts) | new file | Regression coverage for Ai System Prompt Variable Suggestion. |
| [packages/twenty-front/src/modules/settings/ai/system-prompt-overrides/hooks/useAiSystemPromptOverrides.ts](../../packages/twenty-front/src/modules/settings/ai/system-prompt-overrides/hooks/useAiSystemPromptOverrides.ts) | new file | Loads, saves and resets workspace prompt overrides. |
| [packages/twenty-front/src/pages/settings/ai/SettingsAiPrompts.tsx](../../packages/twenty-front/src/pages/settings/ai/SettingsAiPrompts.tsx) | upstream edit | Hosts prompt editing within AI settings. |
| [packages/twenty-server/src/database/commands/upgrade-version-command/2-59/2-59-instance-command-fast-1795172831658-add-ai-system-prompt-override.ts](../../packages/twenty-server/src/database/commands/upgrade-version-command/2-59/2-59-instance-command-fast-1795172831658-add-ai-system-prompt-override.ts) | new file | Installs the feature's enum/standard metadata on the relevant upgrade path; preserve committed logic. |
| [packages/twenty-server/src/database/commands/upgrade-version-command/instance-commands.constant.ts](../../packages/twenty-server/src/database/commands/upgrade-version-command/instance-commands.constant.ts) | upstream edit | Registers the feature's committed instance migration. |
| [packages/twenty-server/src/engine/core-modules/key-value-pair/key-value-pair.entity.ts](../../packages/twenty-server/src/engine/core-modules/key-value-pair/key-value-pair.entity.ts) | upstream edit | Adds the feature's persistent key-value type to the existing enum. |
| [packages/twenty-server/src/engine/core-modules/tool-provider/constants/tool-catalog-prompt-template.constant.ts](../../packages/twenty-server/src/engine/core-modules/tool-provider/constants/tool-catalog-prompt-template.constant.ts) | new file | Defines the default tool-catalog template using prompt variables. |
| [packages/twenty-server/src/engine/core-modules/tool-provider/utils/build-tool-catalog-section.util.ts](../../packages/twenty-server/src/engine/core-modules/tool-provider/utils/build-tool-catalog-section.util.ts) | upstream edit | Builds the editable tool-catalog section from its template and variables. |
| [packages/twenty-server/src/engine/core-modules/tool-provider/utils/build-tool-catalog-variables.util.ts](../../packages/twenty-server/src/engine/core-modules/tool-provider/utils/build-tool-catalog-variables.util.ts) | new file | Builds permitted tool names, categories, patterns and counts. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-chat/ai-chat.module.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-chat/ai-chat.module.ts) | upstream edit | Registers the feature providers/resolvers in the existing module. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-chat/constants/skill-catalog-prompt-template.constant.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-chat/constants/skill-catalog-prompt-template.constant.ts) | new file | Defines the default skill-catalog template using prompt variables. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-chat/constants/user-context-prompt-template.constant.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-chat/constants/user-context-prompt-template.constant.ts) | new file | Defines the default user-context template using prompt variables. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-chat/resolvers/agent-chat.resolver.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-chat/resolvers/agent-chat.resolver.ts) | upstream edit | Routes prompt preview through the configured preview builder. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-chat/services/chat-execution.service.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-chat/services/chat-execution.service.ts) | upstream edit | Builds each live turn's prompt with workspace overrides and runtime catalogs. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-chat/services/system-prompt-builder.service.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-chat/services/system-prompt-builder.service.ts) | upstream edit | Builds preview sections through the same override service as live turns. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-chat/utils/build-skill-catalog-section.util.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-chat/utils/build-skill-catalog-section.util.ts) | upstream edit | Builds the editable skill-catalog section from its template and variables. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-chat/utils/build-skill-catalog-variables.util.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-chat/utils/build-skill-catalog-variables.util.ts) | new file | Builds available skill names, descriptions and counts. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-chat/utils/build-system-prompt-sections.util.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-chat/utils/build-system-prompt-sections.util.ts) | upstream edit | Assembles the runtime prompt sections consumed by overrides. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-chat/utils/build-user-context-section.util.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-chat/utils/build-user-context-section.util.ts) | upstream edit | Builds the editable user-context section from its template and variables. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-chat/utils/build-user-context-variables.util.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-chat/utils/build-user-context-variables.util.ts) | new file | Builds current user, workspace and date variable values. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/ai-system-prompt-override.module.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/ai-system-prompt-override.module.ts) | new file | Registers the feature providers/resolvers in the existing module. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/constants/__tests__/ai-system-prompt-editable-sections.constant.spec.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/constants/__tests__/ai-system-prompt-editable-sections.constant.spec.ts) | new file | Regression coverage for ai system prompt editable sections.constant. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/constants/__tests__/ai-system-prompt-variable-names.constant.spec.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/constants/__tests__/ai-system-prompt-variable-names.constant.spec.ts) | new file | Regression coverage for ai system prompt variable names.constant. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/constants/ai-system-prompt-discovery-tool-names.constant.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/constants/ai-system-prompt-discovery-tool-names.constant.ts) | new file | Identifies discovery helpers for the tool-variable catalog. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/constants/ai-system-prompt-editable-sections.constant.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/constants/ai-system-prompt-editable-sections.constant.ts) | new file | Defines the editable section keys and titles. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/constants/ai-system-prompt-override-key-prefix.constant.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/constants/ai-system-prompt-override-key-prefix.constant.ts) | new file | Namespaces persisted workspace prompt-section overrides. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/constants/ai-system-prompt-variable-names.constant.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/constants/ai-system-prompt-variable-names.constant.ts) | new file | Defines the server allowlist of variable tokens. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/dtos/ai-system-prompt-override-section.dto.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/dtos/ai-system-prompt-override-section.dto.ts) | new file | Exposes the feature's settings/configuration query or mutation contract. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/dtos/upsert-ai-system-prompt-override.input.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/dtos/upsert-ai-system-prompt-override.input.ts) | new file | Exposes the feature's settings/configuration query or mutation contract. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/resolvers/ai-system-prompt-override.resolver.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/resolvers/ai-system-prompt-override.resolver.ts) | new file | Exposes protected settings queries, save and reset mutations. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/services/__tests__/ai-system-prompt-override.service.spec.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/services/__tests__/ai-system-prompt-override.service.spec.ts) | new file | Regression coverage for ai system prompt override.service. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/services/ai-system-prompt-override.service.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/services/ai-system-prompt-override.service.ts) | new file | Loads/saves workspace overrides and applies the current variable context. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/types/ai-system-prompt-override.type.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/types/ai-system-prompt-override.type.ts) | new file | Defines stored prompt override documents and template identity. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/utils/__tests__/apply-ai-system-prompt-overrides.util.spec.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/utils/__tests__/apply-ai-system-prompt-overrides.util.spec.ts) | new file | Regression coverage for apply ai system prompt overrides.util. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/utils/__tests__/build-tool-catalog-variables.util.spec.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/utils/__tests__/build-tool-catalog-variables.util.spec.ts) | new file | Regression coverage for build tool catalog variables.util. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/utils/__tests__/default-prompt-sections.golden.spec.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/utils/__tests__/default-prompt-sections.golden.spec.ts) | new file | Regression coverage for default prompt sections.golden. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/utils/apply-ai-system-prompt-overrides.util.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/utils/apply-ai-system-prompt-overrides.util.ts) | new file | Renders stored section templates against runtime context. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/utils/build-ai-system-prompt-catalog-variables.util.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/utils/build-ai-system-prompt-catalog-variables.util.ts) | new file | Derives catalog variables from the available tool index. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/utils/build-ai-system-prompt-variable-context.util.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/utils/build-ai-system-prompt-variable-context.util.ts) | new file | Combines current actor/workspace/date/tool/skill variable values. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/utils/escape-tag-brackets-for-editor.util.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/utils/escape-tag-brackets-for-editor.util.ts) | new file | Preserves template/tag brackets in the rich-text editor. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/utils/extract-template-variable-names.util.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/utils/extract-template-variable-names.util.ts) | new file | Extracts tokens so unknown variables can be rejected. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/utils/get-ai-system-prompt-default-templates.util.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/utils/get-ai-system-prompt-default-templates.util.ts) | new file | Builds the editable default templates used for reset and change hashes. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/utils/resolve-ai-system-prompt-preview-tool-names.util.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/utils/resolve-ai-system-prompt-preview-tool-names.util.ts) | new file | Resolves tool names used in settings preview variable values. |
| [packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/utils/unescape-markdown-text.util.ts](../../packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/utils/unescape-markdown-text.util.ts) | new file | Restores literal template syntax after editor conversion. |

</details>

# Editable AI system prompt sections

Make chosen sections on `/settings/ai/prompts` editable per workspace, with variables and a reset to the code default. The rules that shape everything below:

- **Store only overrides.** No override means the section is built by upstream code, exactly as today, so upstream prompt changes reach every section you have not customized.
- **Never copy default text into our code.** Default templates are produced at runtime by calling upstream's own builder with placeholder arguments.
- **Keep upstream edits to a few small hook points.** All logic lives in new files.

Fresh setup assumed: no data to migrate. The only schema change is one new `keyValuePair` type value, added by a fast instance command.

## Decisions (settled in grilling, 2026-11-20)

| Topic | Decision |
|---|---|
| Editable sections | Assistant Identity, Base Instructions, Conversation Attachment, Response Format, Tool Catalog, Component Builder, Skill Catalog, Participants, User Context |
| Read-only sections | Browsing Context, Component Builder, Uploaded Files, Referenced Skills, Workspace Setup Instructions. Workspace Instructions stays hidden on this page; it is edited on the Overview tab. |
| Out of scope | Agent, trigger and workflow base prompts |
| Storage | Existing `core.keyValuePair` rows with a new type `AI_SYSTEM_PROMPT_OVERRIDE`: `workspaceId` set, `userId` null, key = `sectionKey`, value `{ content, defaultHash }` |
| Editor | Existing rich-text `FormAdvancedTextFieldInput`, with a variable picker |
| Variables | Fixed list (below), resolved server-side for the requesting user. Unknown variables are rejected on save. |
| Live-data defaults | Single block variables: `{{toolCatalog}}`, `{{skillCatalog}}`, `{{userContext}}` |
| View mode | Rendered text (what the model receives for you), a gray `Customized` tag, and a notice when the default changed since the save |
| Edit mode | Opened by an edit icon. Buttons: Cancel, Reset, Save. One section edited at a time. |
| Reset | Loads the default into the editor. Save without further edits deletes the override. |
| Permissions | View: `AI` (as today). Edit: `AI_SETTINGS`. |
| Escaping | Strip the markdown escapes the TipTap-to-markdown converter adds before the text reaches the model |
| Setup thread | Overrides apply wherever the section appears |
| Front placement | Edit `SettingsAiPrompts.tsx` in place, keeping it thin. Logic goes in new files. |

### Why a dedicated `KeyValuePairType`

Revised 2026-11-20: the user asked to reconsider, since the deployment will be fresh.

- **Cost.** One enum member in `key-value-pair.entity.ts`, one fast instance command in `upgrade-version-command/2-59/`, and two lines (import plus list entry) in `upgrade-version-command/instance-commands.constant.ts`. This follows the fork's own precedent: `2-59-instance-command-fast-1795079031877-add-fields-group-from-relation-widget-type.ts` from port 04.
- **Fresh installs.** They run instance commands too; port 04 worked on a reseeded database.
- **Benefit.** Rows are found by `type`, not by a key prefix, and they don't overload `CONFIG_VARIABLE`'s meaning.

The column is defined as `enum: Object.values(KeyValuePairType)` (`key-value-pair.entity.ts:130`), and no exhaustive switch over the enum exists, so nothing else needs touching.

Instance command:
- Precedent: `2-23/2-23-instance-command-fast-1784659343818-add-application-id-to-key-value-pair.ts`.
- `up`: `ALTER TYPE "core"."keyValuePair_type_enum" ADD VALUE IF NOT EXISTS 'AI_SYSTEM_PROMPT_OVERRIDE'`.
- `down`: `DELETE FROM "core"."keyValuePair" WHERE "type" = 'AI_SYSTEM_PROMPT_OVERRIDE'`. Postgres can't drop enum values.
- Use a real epoch-ms timestamp greater than every timestamp in `2-59/`, per CLAUDE.md.

`KeyValuePairService.set` upserts on the `key + workspaceId` partial unique index where `userId` and `applicationId` are null (`key-value-pair.service.ts:61`).

## How it works

```
upstream buildSystemPromptSections(args)          (unchanged, builds every section as today)
        │ sections[]
        ▼
applyAiSystemPromptOverrides(sections, overrides, variableContext)   (new)
   for each editable section that upstream produced AND that has an override:
     markdown = unescapeMarkdown(tipTapDocumentToMarkdown(override.content))
     content  = resolveStringTemplate(markdown, variableContext)
        │
        ├── chat:    joined with "\n" → systemPrompt          (chat-execution.service.ts)
        └── preview: token estimates → /settings/ai/prompts   (system-prompt-builder.service.ts)
```

- Upstream still decides which sections exist and in what order. An override only replaces the `content` of a section upstream already produced. For example, an overridden Conversation Attachment still appears only when the inbox flag is on.
- Block variables take their values from the sections upstream just built (the `content` of `Tool Catalog`, `Skill Catalog` and `User Context`), read before any replacement. They are upstream's exact output, with no re-computation.
- Order matters. Project to markdown, unescape, then resolve. Escaped literal braces (`\{\{`) do not match the variable pattern until unescaped, so validation on save sees the same tokens that resolution will.

### Variables

| Name | Value |
|---|---|
| `assistant.displayName` | `args.assistantDisplayName ?? DEFAULT_AI_CHAT_ASSISTANT_PROFILE.displayName` |
| `user.firstName`, `user.lastName`, `user.jobTitle`, `user.locale`, `user.timezone` | from `args.userContext` |
| `user.userWorkspaceId` | `args.userWorkspaceId` |
| `workspace.name`, `workspace.id` | workspace `displayName`, `args.workspaceId` |
| `currentDate` | `Intl.DateTimeFormat('en-US', { weekday, year, month, day, timeZone })`, the same format as `build-user-context-section.util.ts` |
| `toolCatalog`, `skillCatalog`, `userContext` | upstream section content, or `''` when upstream omitted that section |

`resolveStringTemplate` (`twenty-shared/src/utils/variable-resolver.ts:65`) stringifies missing values to `"undefined"` and nulls to `"null"`. Build the context with `''` for every null or undefined value.

### Default templates

There is one source: upstream's builder, called once with placeholder arguments, from which sections are picked by title.

```ts
buildSystemPromptSections({
  assistantDisplayName: '{{assistant.displayName}}',
  userWorkspaceId: '{{user.userWorkspaceId}}',
  workspaceId: '',
  toolCatalog: [], skillCatalog: [], preloadedTools: [],
  canAttachConversationToRecords: true,
})
```

- This gives Assistant Identity, Base Instructions, Conversation Attachment, Response Format and Participants, including inline text upstream writes in the builder itself. Identity's default contains `"{{assistant.displayName}}"`, with quotes from `JSON.stringify`.
- Tool Catalog, Skill Catalog and User Context have fixed defaults: `{{toolCatalog}}`, `{{skillCatalog}}` and `{{userContext}}`.
- `defaultHash` is the sha256 of the default template at save time. `isDefaultChanged = stored.defaultHash !== sha256(currentDefault)`.

## Server

### New files: `packages/twenty-server/src/engine/metadata-modules/ai/ai-system-prompt-override/`

| File | Content |
|---|---|
| `ai-system-prompt-override.module.ts` | Imports `KeyValuePairModule`. Provides the service and resolver. Exports the service. |
| `constants/ai-system-prompt-editable-sections.constant.ts` | `sectionKey → upstream section title` for the 10 keys: `assistantIdentity`, `baseInstructions`, `conversationAttachment`, `responseFormat`, `toolCatalog`, `componentBuilder`, `skillCatalog`, `participants`, `userContext`. Plus the 3 fixed block defaults. |
| `constants/ai-system-prompt-variable-names.constant.ts` | The 13 allowed variable names |
| `utils/get-ai-system-prompt-default-templates.util.ts` | The placeholder call above, returning `Record<sectionKey, string>` |
| `utils/build-ai-system-prompt-variable-context.util.ts` | `(args, sections, workspaceName) → context` |
| `utils/apply-ai-system-prompt-overrides.util.ts` | Pure: `(sections, overridesByKey, context) → sections` |
| `utils/unescape-markdown-text.util.ts` | Reverses `escapeMarkdownText` (`twenty-shared/src/utils/tiptap/tiptap-document-to-markdown.ts:15`): strip the `\` before ``\ ` * _ [ ] { } < > ~ \| # &``, plus the line-start `\>`, `\-`, `\+` and `1\.` forms |
| `utils/extract-template-variable-names.util.ts` | Regex `/\{\{([^{}]+)\}\}/g` → names, used for validation |
| `services/ai-system-prompt-override.service.ts` | Described below |
| `resolvers/ai-system-prompt-override.resolver.ts` | Described below |
| `dtos/ai-system-prompt-override-section.dto.ts` | `{ sectionKey, title, defaultTemplate, overrideContent: string \| null, isDefaultChanged }` |
| `dtos/upsert-ai-system-prompt-override.input.ts` | `{ sectionKey, content }` with class-validator checks |

### Service methods

- `findOverrides(workspaceId)`: `keyValuePairService.get({ workspaceId, userId: null, type: KeyValuePairType.AI_SYSTEM_PROMPT_OVERRIDE })`. Returns a `Map<sectionKey, { content, defaultHash }>`, ignoring keys not in the editable map.
- `buildSections(args, workspaceName)`: `buildSystemPromptSections(args)`, then `findOverrides`, then `applyAiSystemPromptOverrides`. Both hook points use this.
- `buildFullSystemPrompt(args, workspaceName)`: `buildSections(...)`, mapped to `content` and joined with `'\n'`. This mirrors `utils/build-full-system-prompt.util.ts`.
- `listSettingsSections(workspaceId)`: for each editable key, returns default template, override content and `isDefaultChanged`.
- `upsert(workspaceId, sectionKey, content)`:
  1. Rejects an unknown `sectionKey`.
  2. Projects and unescapes the content, and throws `UserInputError` (`core-modules/graphql/utils/graphql-errors.util.ts:178`) naming any variable not in the list.
  3. Calls `keyValuePairService.set({ workspaceId, userId: null, type: AI_SYSTEM_PROMPT_OVERRIDE, key: sectionKey, value: { content, defaultHash } })`.
- `delete(workspaceId, sectionKey)`: `keyValuePairService.delete(...)`.

`shortcut: findOverrides runs one indexed KV query per chat step; cache per workspace if it shows in traces.`

### Resolver

Model it on `core-modules/workspace/workspace-assistant-profile.resolver.ts`, with `@MetadataResolver`, the same filters and `AccessPolicyGuard`.

| Operation | Permission flag |
|---|---|
| Query `aiSystemPromptOverrideSections: [AiSystemPromptOverrideSectionDTO]` | `AI` |
| Mutation `upsertAiSystemPromptOverride(input)` | `AI_SETTINGS` |
| Mutation `deleteAiSystemPromptOverride(sectionKey)` | `AI_SETTINGS` |

Use user sessions only (`apiKey: false`), as the preview query does at `agent-chat.resolver.ts:49`.

### Upstream edits (keep them this small)

1. **`ai-chat/ai-chat.module.ts`**: add `AiSystemPromptOverrideModule` to `imports` (2 lines).
2. **`ai-chat/services/chat-execution.service.ts`**:
   - Inject `AiSystemPromptOverrideService` in the constructor (`:117`).
   - At `:253`, replace `systemPrompt: buildFullSystemPrompt({...})` with `systemPrompt: await this.aiSystemPromptOverrideService.buildFullSystemPrompt({...}, workspace.displayName)`. The callback is already async (it awaits `loadSkillContext` at `:250`). The argument object stays untouched.
   - Drop the now-unused `buildFullSystemPrompt` import.
3. **`ai-chat/services/system-prompt-builder.service.ts`**:
   - Inject the service.
   - Add `workspaceName?: string` to `buildPreview`'s arguments.
   - At `:66`, swap `buildSystemPromptSections({...})` for `(await this.aiSystemPromptOverrideService.buildSections({...}, workspaceName))`. The token-estimate `.map` stays as is.
4. **`ai-chat/resolvers/agent-chat.resolver.ts:307`**: pass `workspaceName: workspace.displayName` to `buildPreview` (1 line).

5. **`core-modules/key-value-pair/key-value-pair.entity.ts`**: add the `AI_SYSTEM_PROMPT_OVERRIDE = 'AI_SYSTEM_PROMPT_OVERRIDE'` enum member (1 line).
6. **`database/commands/upgrade-version-command/instance-commands.constant.ts`**: import and list the new 2-59 fast instance command (2 lines). The new command file itself is ours.

The fork touches nothing else upstream on the server.

## Frontend

### New files: `packages/twenty-front/src/modules/settings/ai/system-prompt-overrides/`

| File | Content |
|---|---|
| `src/modules/ai/graphql/queries/getAiSystemPromptOverrideSections.ts` | `gql` for the query. This lives outside the folder because `codegen-metadata.cjs` only scans listed folders and `modules/ai/graphql/**` is one of them, so no codegen config edit is needed. |
| `src/modules/ai/graphql/mutations/upsertAiSystemPromptOverride.ts`, `deleteAiSystemPromptOverride.ts` | `gql` for the mutations, in the same folder for the same reason |
| `hooks/useAiSystemPromptOverrides.ts` | Query plus the two mutations, with `refetchQueries: [GetAiSystemPromptPreviewDocument, GetAiSystemPromptOverrideSectionsDocument]`. Errors go to `enqueueToast(getToastOptionsFromError({ error }))`, as in `useSettingsAiWorkspaceInstructions.ts`. |
| `states/editingAiSystemPromptSectionKeyState.ts` | `createAtomState<string \| null>` (`ui/utilities/state/jotai/utils/createAtomState.ts:50`). Enforces one section in edit mode at a time. |
| `constants/AiSystemPromptEditorProfile.ts` | `{ ...AI_INSTRUCTIONS_EDITOR_PROFILE, parseLegacyDocument: parseLegacyMarkdownDocumentWithVariables }`, so `{{...}}` in default markdown loads as variable chips (`advanced-text-editor/utils/parseLegacyMarkdownDocumentWithVariables.ts`) |
| `constants/AiSystemPromptVariables.ts` | `{ name, label: msg\`...\`, group }` for the 13 variables. Groups: Assistant, User, Workspace, Date, Generated blocks. |
| `components/SettingsAiPromptVariablePicker.tsx` | A `VariablePickerComponent` copied from `activities/emails/components/CampaignVariablePicker.tsx`: `Dropdown type="picker"`, one `Dropdown.Section` per group, `onVariableSelect('{{' + name + '}}')`. No fallback logic. |
| `components/SettingsAiPromptSection.tsx` | One section in view or edit mode, described below |

### `SettingsAiPromptSection`

Props: the preview `section` (title, content, token count), plus the matching override section when the title is editable.

**View mode**
- `Section.Header` with title and token-count description. Read-only sections keep their "Read-only" prefix.
- `actions` holds a gray `Tag` "Customized" when `overrideContent` exists, and a `LightIconButton` with `IconEdit`. The button shows only if `useHasPermissionFlag(PermissionFlagType.AI_SETTINGS)`, the section is editable, and no other section is in edit mode. Hide it rather than disable it (DESIGN.md, "show only the actions that can run").
- When `isDefaultChanged`, show an `InlineBanner` (persistent notice, DESIGN.md:189): "The default for this section changed after it was customized. Use Reset to review the new default."
- Body: the read-only editor with the rendered `content`, as today.

**Edit mode**
- `FormAdvancedTextFieldInput` with:
  - `profile={AI_SYSTEM_PROMPT_EDITOR_PROFILE}`
  - `VariablePicker={SettingsAiPromptVariablePicker}`
  - `defaultValue={overrideContent ?? defaultTemplate}`
  - `key={sectionKey + editorRevision}`, bumped on Reset to remount with the default
  - `onChange={setDraft}`
- Button row under the editor:
  - `Button` "Cancel": clears the draft and the editing atom.
  - `Button` "Reset": shown when `overrideContent` exists. Loads `defaultTemplate`, sets `isResetUntouched = true` and bumps `editorRevision`.
  - `Button color="accent" variant="solid"` "Save": disabled until the draft changed or a Reset happened.
- On Save:
  - If `isResetUntouched` and no edit since, call `deleteAiSystemPromptOverride`. Otherwise call `upsertAiSystemPromptOverride({ sectionKey, content: draft })`.
  - Any `onChange` after Reset sets `isResetUntouched = false`.
  - Success leaves edit mode. An error (unknown variable) stays in edit mode, with a toast.

All strings go through Lingui. Icons come from `twenty-ui/icon`.

### Upstream edit: `pages/settings/ai/SettingsAiPrompts.tsx`

- Call `useAiSystemPromptOverrides()` and index the override sections by `title`.
- Change the filter at `:71` so only `'Workspace Instructions'` is dropped. User Context now comes from the server.
- Replace the body of the `promptSections.map` with `<SettingsAiPromptSection key={section.title} section={section} overrideSection={overrideSectionByTitle.get(section.title)} />`.
- Delete the client-built User Context block and `buildUserContextPreview`, which are now redundant. Upstream may still edit that block, so expect a conflict there on merge and keep our version.

After the server change, run `npx nx run twenty-front:graphql:generate --configuration=metadata`. On upstream merges, regenerate rather than hand-merge `generated-metadata/*`.

## Tests

Every describe name carries `@custom` so `test:custom` selects it. Run everything with `NODE_OPTIONS=--max-old-space-size=6144` and one worker.

| Test | What it proves |
|---|---|
| `utils/__tests__/apply-ai-system-prompt-overrides.util.spec.ts` | Override replaces content by title. A section upstream omitted is not added. Variables resolve, nulls become `''`. Block variables equal upstream content. Escapes are stripped. |
| `constants/__tests__/ai-system-prompt-editable-sections.constant.spec.ts` | **Upgrade guard.** Every mapped title appears in `buildSystemPromptSections` output with full arguments. Every default template passes the save validation, so upstream text never contains a stray `{{`. Fails loudly when upstream renames a section. |
| `services/__tests__/ai-system-prompt-override.service.spec.ts` | Upsert rejects an unknown section and unknown variables. `isDefaultChanged` flips when the default changes. Mock the KV service. |
| `system-prompt-overrides/components/__tests__/SettingsAiPromptSection.test.tsx` | Edit, then Save, calls upsert. Reset, then Save with no edits, calls delete. Cancel restores view mode. The edit button is hidden without `AI_SETTINGS`. Query by role and text, with `user-event`. |

Commands:

```bash
NODE_OPTIONS=--max-old-space-size=6144 npx jest <spec> --config=packages/twenty-server/jest.config.mjs --maxWorkers=1
NODE_OPTIONS=--max-old-space-size=6144 npx jest <test> --config=packages/twenty-front/jest.config.mjs --maxWorkers=1
NODE_OPTIONS=--max-old-space-size=6144 npx nx lint:diff-with-main twenty-server --parallel=1   # and twenty-front
cd packages/twenty-server && npx tsgo -p tsconfig.json --noEmit                              # and twenty-front
```

Manual check against the running app:
1. Edit Base Instructions, add `{{user.firstName}}`, and save. The page shows Customized, and the rendered text has your name.
2. Send an Ada message and confirm the prompt changed. Inspect it through the preview or the provider trace.
3. Reset, then Save. Customized is gone.
4. Save `{{user.fistName}}`. You get an error and stay in edit mode.

## Upstream merge playbook

- **Files we touch upstream:** `ai-chat.module.ts`, `chat-execution.service.ts`, `system-prompt-builder.service.ts`, `agent-chat.resolver.ts`, `key-value-pair.entity.ts`, `instance-commands.constant.ts`, `SettingsAiPrompts.tsx`, plus generated GraphQL files.
- **When upstream ships a new version folder:** our instance command stays in `2-59/`. Fresh installs run every version folder, so nothing moves.
- **On conflict:** take upstream's version and re-apply our 1-3 line hook. Regenerate GraphQL.
- **After every merge:** run `test:custom`. The editable-sections guard test fails if upstream renamed or removed a section title. Fix the title in the map, or drop the key.
- **Default text changes need nothing.** Unedited sections pick them up automatically. Edited ones show the "default changed" notice.
- **If upstream adds a new chat section:** it appears read-only until someone adds its key to the map.

## Known limits

- **Rich-text round trip.** Editing a section stores the editor's markdown, which may differ in whitespace or list style from the code default. Unescaping covers the characters the converter escapes. A typed backslash escape inside a code block would also be stripped.
- **Name quoting.** In the Identity default, `"{{assistant.displayName}}"` keeps the JSON quotes, but a display name containing `"` is inserted unescaped.
- **Two variable lists.** The server list is the authority, and the front list is labels only. A name missing on the front just isn't offered in the picker.

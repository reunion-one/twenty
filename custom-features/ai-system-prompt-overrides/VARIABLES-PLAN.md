# Composable AI system prompt variables (revision 2)

Status: implemented on `port/09` (uncommitted), revision 2.1 below applied after the live review. Revision 2 replaces the first plan after the 2026-11-21 grilling. The first plan shipped as `bcaab7348be` on `port/09-ai-system-prompt-overrides`; this revision changes it in a follow-up commit.

## Goal

1. Replace the whole-block variables `{{toolCatalog}}`, `{{skillCatalog}}`, `{{userContext}}` with small variables, so a prompt author writes their own headings and inserts live data wherever it fits.
2. Build the default Tool Catalog, Skill Catalog and User Context sections from those same variables, the way Assistant Identity already works. The default prompt is then one template that an author can read, copy and edit.
3. Keep the default prompt equal to today's upstream output, apart from the listed differences, and keep the upstream diff small.

Out of scope: section variables of any kind, template expressions, filters, loops, configurable preloads, skill bodies, tool schemas in prompt text, authorization or dispatch changes, migrations.

## Decisions (from grilling)

| # | Decision |
| --- | --- |
| 1 | Edit the three upstream builders so each one renders a template through the shared substitution helper. Builders keep their signatures, so every caller (chat, preview, agent runs) keeps working. Templates and variable builders are new additive files. |
| 2 | Every group has exactly two variables: `<group>.list` and `<group>.count`. Dotted names, no aliases, no migration. |
| 3 | An empty list renders a per-group sentence (table below). A count renders `0`. |
| 4 | `✓` stays: any list entry that is also pre-loaded gets a trailing ` ✓`. |
| 5 | Record tools split into `tools.record`, `tools.record.patterns`, `tools.record.other` and `objects`. No `tools.record.example` variable; the "e.g." tail of the record explanation is dropped. |
| 6 | Optional user fields render `Not set` everywhere: `user.jobTitle` and `user.timezone`. |
| 7 | Which sections exist stays in code: Component Builder needs its tool, User Context needs a user, Conversation Attachment needs the flag. Variables fill only the content. Revision 2.1: Skill Catalog is no longer an exception, it always renders. |
| 8 | `{{toolCatalog}}`, `{{skillCatalog}}`, `{{userContext}}` are removed from the allowlist, picker and block defaults. A saved override that still contains one renders it unresolved. Breaking change for #33, noted in its body. |
| 9 | Revision 2.1 (replaces the earlier "hide empty category" rule): one rendering path. Each default section is a single template string; every list renders its empty-state sentence when empty. Nothing is hidden in the default render, so default and custom prompts cannot diverge. Lazy agent runs therefore also show all 13 category headings. |

## Variable contract

Lists are Markdown bullets with backticked names, in registry order with duplicates removed. Exceptions: `objects.list` is sorted, and `tools.record.patterns.list` is in first-seen order, both as upstream prints them. Counts are the length of the matching list.

| Group (`.list` and `.count` each) | Contents | Empty sentence |
| --- | --- | --- |
| `tools` | Every tool in the caller's catalog | No tools are available. |
| `tools.preloaded` | Tools loaded directly this turn (chat: `toolset.directToolNames`; preview: resolved registry preloads) | No tools are pre-loaded. |
| `tools.discovery` | `learn_tools`, `execute_tool`, `load_skills` when present in the toolset | No discovery tools are available. |
| `tools.record` | All record tools by exact name (huge, opt-in) | No record tools are available. |
| `tools.record.patterns` | Patterns such as `find_many_{object}` | No record operations are available. |
| `tools.record.other` | Record tools with no object or operation | No other record tools are available. |
| `objects` | Singular object names that have a record tool | No objects are available. |
| `tools.action`, `workflow`, `metadata`, `view`, `frontComponent`, `pageLayout`, `navigationMenuItem`, `webhook`, `logicFunction`, `role`, `agent`, `mcp` | Exact names of that registry category | No <category words> tools are available. |
| `skills` | One bullet per skill, "`name`: description or label" | No skills are available. |

Scalars are unchanged: `assistant.displayName`, `user.firstName`, `user.lastName`, `user.jobTitle` (Not set), `user.locale`, `user.timezone` (Not set), `user.userWorkspaceId`, `workspace.name`, `workspace.id`, `currentDate`. That is 20 pairs and 10 scalars, 50 variables. Renamed from #33: `*.names` to `*.list`, `tools.direct` to `tools.preloaded`, `skills.names` and `skills.summaries` merged into `skills.list`.

The public category paths map 1 to 1 to `ToolCategory`; the mapping stays exhaustive so a new upstream category fails typecheck.

## Default templates

Each default section is one template string, rendered with `resolveStringTemplate` and the same variables a custom prompt gets (revision 2.1, decision 9). The editor default is that same string. Nothing is hidden: an empty category prints its empty-state sentence.

Tool Catalog, in order:
1. Header and preloaded block:
   ```
   ## Available Tools

   You have access to {{tools.count}} tools. Some are pre-loaded and ready to use immediately.
   To use any other tool, first call `learn_tools` to learn its schema, then call `execute_tool` to run it.

   ### Pre-loaded Tools (ready to use now {{tools.preloaded.count}})
   {{tools.preloaded.list}}

   ### Tool Catalog by Category
   ```
2. One block per category in `ToolCategory` order, always present, for example:
   ```
   #### Workflow Tools (create/manage workflows) ({{tools.workflow.count}} tools)
   {{tools.workflow.list}}
   ```
   The record category has the heading with `tools.record.count`; "Operations per object" with `{{tools.record.patterns.list}}` and "Objects ({{objects.count}})" with `{{objects.list}}`; the "Tool name = operation + object name..." line; (revision 2.2: the default template does not print `{{tools.record.other.list}}`, because it is almost always empty and printed a useless sentence; the variable stays for custom prompts).
3. Footer "How to Use Tools", text unchanged.

Skill Catalog: the existing heading and two sentences, then `{{skills.list}}`. It always renders; with no skills the list is "No skills are available." Two upstream edits for this: the zero-skills early return in `build-skill-catalog-section.util.ts` and the non-empty condition on this section in `build-system-prompt-sections.util.ts`.

User Context: `## User Context`, then lines `User: {{user.firstName}} {{user.lastName}}`, `Job title: {{user.jobTitle}}`, `Locale: {{user.locale}}`, `Timezone: {{user.timezone}}`, `Current date: {{currentDate}}`.

Intended differences from today's default output:
- Pre-loaded heading gains the count; its empty line changes from `(none)` to the sentence above.
- Record explanation loses the "e.g." tail, and record tools without an object are no longer listed in the default (revision 2.2).
- User Context always shows Job title and Timezone (`Not set`); a missing last name leaves one trailing space.
- Empty categories and an empty Skill Catalog are no longer left out; they print the empty-state sentence (revision 2.1). Lazy agent runs show all 13 category headings.
- Lists keep upstream order.

## Implementation direction

### 1. Shared variable builders and templates (new files, additive)

- `core-modules/tool-provider/utils/build-tool-catalog-variables.util.ts`: from `(toolCatalog, preloadedTools, discoveryToolNames)` to the nested `tools`/`objects` variable object, including empty sentences and `✓`.
- `core-modules/tool-provider/constants/tool-catalog-prompt-template.constant.ts`: the template string and the category labels now in `getCategoryLabel`. No render helper: callers use `resolveStringTemplate` directly.
- `ai-chat/utils/build-skill-catalog-variables.util.ts` and `build-user-context-variables.util.ts`, with their template constants next to them. The user variables builder owns the `Not set` rule and the validated timezone.

### 2. Upstream builders become template calls (the upstream diff)

| File | Change |
| --- | --- |
| `build-tool-catalog-section.util.ts` | Body replaced by `resolveStringTemplate(TOOL_CATALOG_TEMPLATE, buildToolCatalogVariables(...))`. `getCategoryLabel` and `buildDatabaseCrudCatalogSection` (about 150 lines) move into the new constants file. Signature unchanged, so `agent-run-turn.service.ts:195` needs no edit. |
| `build-skill-catalog-section.util.ts` | Remove the zero-skills early return, then render the template. |
| `build-system-prompt-sections.util.ts` | Skill Catalog is always included (drop its non-empty condition). |
| `build-user-context-section.util.ts` | Render the template with the user variables. |
| `system-prompt-builder.service.ts` | Pass the resolved preload names as `preloadedTools` in the preview args, replacing the separate direct-names input added in #33. |

`chat-execution.service.ts` keeps its #33 hook. Nothing else upstream changes.

### 3. Override module

- `buildAiSystemPromptCatalogVariables` becomes a thin composer over the shared builders, so a custom prompt and the default render read identical values. The `directToolNames` input is removed; `tools.preloaded` reads `args.preloadedTools`.
- `getAiSystemPromptDefaultTemplates` takes Tool Catalog, Skill Catalog and User Context from the new template constants. `AI_SYSTEM_PROMPT_BLOCK_DEFAULTS` and the three block variables in `buildAiSystemPromptVariableContext` are deleted.
- `AI_SYSTEM_PROMPT_VARIABLE_NAMES` lists the 50 variables. A spec fails if it disagrees with the flattened keys of the built context.

### 4. Settings editor

`AiSystemPromptVariables.ts` is rebuilt to 50 entries in groups: Assistant, User, Workspace and date, Objects, Tools, Tool categories, Record tools, Skills. The Generated blocks group is removed. Labels say list or count in plain words. No layout change.

## Verification

1. **Golden specs before editing.** Capture today's output of the three builders for: a populated catalog with all 13 categories, an agent-run catalog (4 categories, no preloads), skills, and a full user context. After the refactor the same specs pass, with only the intended differences updated.
2. **Variable spec.** One mixed catalog: counts, `✓`, order, each empty sentence, record split. No test for hiding, there is none.
3. **Drift spec.** Allowlist equals the flattened context keys, and the front picker equals the server allowlist.
4. **Override spec.** Removed block variables are rejected on save.
5. **Live.** Same stack and checks as revision 1: two roles, Agents-off toggle, record operation toggle, and a preview of the default prompt next to a golden copy. Live model chat only if a model is enabled.
6. Typecheck, lint, format, the Feature 09 and 10 guard specs, then final review.

## Delivery

New commit on `port/09-ai-system-prompt-overrides`, rebase `port/10-ai-tool-availability` onto it, push 10 with `--force-with-lease`, update PR #33's body, as in the first run. Needs final review and your authorization first. Implementer for this revision: to be chosen at plan approval.

## Upstream merge playbook

- A conflict in one of the three builders means upstream changed prompt text. Apply the change to the matching template constant, then run the golden specs.
- Review changes to `ToolCategory`, `ToolIndexEntry` fields, the discovery tool names and skill metadata. Update the category mapping, templates, allowlist and picker.
- Treat variable names as a saved-prompt contract.
- Re-check that `agent-run-turn.service.ts` still calls `buildToolCatalogSection` with the same arguments.

[Feature 09 plan](../ai-system-prompt-overrides/PLAN.md) · [Feature 10 plan](../ai-tool-availability/PLAN.md)

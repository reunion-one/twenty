# Availability tab: control Agents and MCP for all tools in one page

Branch: port/10-ai-tool-availability (same branch, new commit after 301767c249e). Plan only, no code written yet.

## Goal

New tab `Tool Availability` at `/settings/ai/tool-availability`. One table of every tool with an Agents and an MCP checkbox, an All row, search and filters, an accordion per tool showing its parameters and description, and a Save / Cancel draft. The tool detail page keeps its instant Availability widget.

## Decisions (grilling rounds 1 to 3)

| Topic | Decision |
|-------|----------|
| Tab | New `Tool Availability` tab (id `tool-availability`) after Tools, Tools tab and its tags unchanged |
| Rows | Flat list sorted by label, same data hook (`useSettingsAgentToolsTable`), same search and Custom / Managed / Standard filter. Filter logic copied, not extracted, so `SettingsAgentToolsTab.tsx` is not touched |
| Columns | Name (chevron, icon, label), App, Agents, MCP |
| All row | Under the header. Tri-state per column: checked when all shown non-locked rows are on, indeterminate when mixed, unchecked when all off. Click sets every shown non-locked row on, or off if all were on. Draft only |
| Locked cells | Server `aiToolAvailabilityLimits` names: disabled unchecked box with a tooltip, skipped by the All row. Row stays |
| Expanded row | Read-only Parameters table (`SettingsToolParameterTable`) and Description plus an "Open tool page" link. Several rows can be open. Click on name or chevron toggles, checkboxes do not. Schema fetched on first expand |
| Save model | Draft Map of toolIdentifier to the two flags, only rows that differ from the server. Save / Cancel in the section header, shown only when dirty. Local `useState`, discarded on tab switch, no navigation blocker |
| Save call | One `setAiToolAvailabilities` mutation with changed rows only. All identifiers are resolved first, one unknown identifier rejects the batch (`BAD_USER_INPUT`) before any write, and the writes run in one core transaction, so a database failure leaves nothing partial. Draft kept on error, error toast, no success toast |
| Permission | Edit needs `AI_SETTINGS` (same as the widget). Without it: table and expanded rows visible, checkboxes disabled, no All row actions, no Save / Cancel |
| Widget | `SettingsAiToolAvailabilitySection` on the tool page stays instant and unchanged |

## Screen

```
Settings > AI   [Overview] [MCP] [Models] [Skills] [Tools] [Tool Availability] [Usage]

Tool Availability   [ Cancel ] [ Save ]   (dirty only)
Choose where each tool can be used
[ Search a tool...                                         ] [filter v]

  Name                            App          Agents    MCP
  All (shown rows)                              [-]      [x]
  v  Find many people             Standard      [x]      [x]
  >  Create one company           Standard      [x]      [ ]      changed in draft
  v  Read file                    Standard      [ ] lock [ ] lock never available
     Parameters  (table)   Description (read-only)   [ Open tool page ]
```

## File changes

Server (`packages/twenty-server/src/engine/metadata-modules/ai/ai-tool-availability/`):

| File | Change |
|------|--------|
| `dtos/set-ai-tool-availabilities.input.ts` (new) | `{ items: SetAiToolAvailabilityInput[] }` with `@ValidateNested({ each: true })` and `@Type` |
| `services/ai-tool-availability.service.ts` | Add `setMany(workspaceId, entries)`: one core transaction (`keyValuePairRepository.manager.connection.createQueryRunner()`, start, `keyValuePairService.set` / `delete` with the query runner, commit, rollback and release in `finally`). `set` stays as a one-line delegate to `setMany` with one entry (the cleanup listener also calls `set`), so single, batch and cleanup writes share one transactional write path. Why core and not `runInWorkspaceTransaction`: that one runs on the workspace data source and its scope only exposes workspace object repositories, while these rows are in `core.keyValuePair` |
| `resolvers/ai-tool-availability.resolver.ts` | Add `setAiToolAvailabilities(input): [AiToolAvailabilityDTO]`, guard `AI_SETTINGS`. Move the identifier to stable key lookup of `setAiToolAvailability` into one private method so the single and batch mutations share it, and the batch builds the catalog once. Resolve all items, then `setMany`. The single mutation calls the same path with one item |
| `resolvers/__tests__/ai-tool-availability.resolver.spec.ts` | One case: batch writes every row; a batch with one unknown identifier writes nothing |
| `services/__tests__/ai-tool-availability.service.spec.ts` | One case: `setMany` rolls back and releases when one write throws (mock query runner: no commit, rollback called) |

Front (`packages/twenty-front/src/`):

| File | Change |
|------|--------|
| `modules/settings/ai/constants/SettingsAiTabs.ts` | `TOOL_AVAILABILITY: 'tool-availability'` |
| `modules/settings/ai/utils/getSettingsAiTabs.ts` | Tab entry after Tools, icon from `twenty-ui/icon` (check `icon-dictionary.md`) |
| `pages/settings/ai/SettingsAI.tsx` | `isAvailabilityTab` and render `<SettingsAiAvailabilityTab />` (3 lines) |
| `modules/settings/ai/tool-availability/graphql/mutations/setAiToolAvailabilities.ts` (new) | gql mutation |
| `modules/settings/ai/tool-availability/hooks/useAiToolAvailabilities.ts` | Add `setAvailabilities(items)`: batch mutation, cache update merges changed rows into `aiToolAvailabilities` (rows with both on are removed, as now) |
| `modules/settings/ai/tool-availability/components/SettingsAiAvailabilityTab.tsx` (new) | Search, filter, draft state, Save / Cancel, header and All row, maps rows |
| `modules/settings/ai/tool-availability/components/SettingsAiAvailabilityRow.tsx` (new) | Accordion row: chevron (`AnimatedRotate`), icon, label, App chip, two `Checkbox` cells, expandable details |
| `modules/settings/ai/tool-availability/components/SettingsAiAvailabilityRowDetails.tsx` (new) | Lazy `GetToolInputSchemaDocument` for system tools, inline `toolTriggerSettings.inputSchema` for custom tools, `SettingsToolParameterTable`, read-only description, link |
| `generated-metadata/graphql.ts`, `schema.ts` | Regenerated (needs server on :3000 with the new schema) |
| `modules/settings/ai/tool-availability/components/__tests__/SettingsAiAvailabilityTab.test.tsx` (new) | One suite, `@custom` in the describe name: All row tri-state, and Save sends only changed rows |

Not touched: `SettingsAgentToolsTab.tsx`, `SettingsToolDetail.tsx`, the widget, the Tools tab tags, translation catalogs.

## Reuse

`useSettingsAgentToolsTable` (rows, apps), `useAiToolAvailabilities` (server rows), `AiToolAvailabilityLimitsDocument` (locks), `SettingsToolParameterTable`, `SaveAndCancelButtons`, `SettingsSearchFilterTrigger`, `AnimatedRotate`, `Checkbox` from `twenty-ui/primitives/input`, `AppChip`, `useHasPermissionFlag(AI_SETTINGS)`.

## Shortcuts to note in code

- Filter logic copied from the Tools tab instead of extracted, to avoid editing an upstream file.

## Order and checks

1. Server batch mutation and spec. Build server, start the stack on the new schema.
2. Codegen `npx nx run twenty-front:graphql:generate --configuration=metadata`.
3. Front tab, rows, details, hook, test.
4. Checks, sequentially, stack stopped first: resolver spec, front suite, oxfmt, oxlint per package, `tsgo` both packages, `diff --check`, `test:custom` for the touched suites.
5. Browser: All row on filtered rows, locked cells, expand a system tool and a custom tool, change then Cancel, change then Save and reload, view-only user, tool page widget still instant and consistent with the table after save.
6. Final review gate, update PROGRESS.md, then commit (no abbreviations in the message, no catalogs).

## Risks

- Hundreds of record tools means hundreds of rows. Collapsed rows are cheap and the schema loads only on expand. If scrolling is slow in the browser check, add a render limit.
- Draft lost on tab switch is by decision.
- The widget and the table share the cache, so saving in the table updates the widget and the Tools tab tags.

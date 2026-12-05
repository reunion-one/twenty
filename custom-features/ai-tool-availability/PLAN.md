# Workspace tool availability for agents and MCP

Let a workspace switch any tool off for its AI agents, for Twenty's MCP endpoint, or both, from `/settings/ai/tools/:toolIdentifier`. The rules that shape everything below:

- **Store only what is switched off.** No row means the tool behaves exactly as upstream builds it today.
- **One filter, one refusal.** Every list goes through `ToolRegistryService.getCatalog`, and every call goes through `ToolExecutorService.dispatch`. Those are the only two enforcement points.
- **Keep upstream edits to small hook points.** All logic lives in new folders. Same approach as `plans/ai-system-prompt-overrides/PLAN.md` (feature 09).

Fresh setup assumed. The only schema change is one new `keyValuePair` type value, added by a fast instance command.

## Decisions (settled in grilling, 2026-11-20)

| Topic | Decision |
|---|---|
| Agents switch | Covers every in-app AI surface: Ada chat, custom agent runs, workflow AI-agent steps |
| MCP switch | Covers Twenty's MCP endpoint only (external clients). Workflow "MCP tool" actions are not affected. |
| Toggleable tools | Every tool listed on `/settings/ai/tools`: standard (incl. per-object record tools), custom, managed, external MCP server tools |
| Default | Enabled. A row exists only while at least one switch is off. |
| Tool identity | Stable keys, not tool names (names change on renames, see below) |
| Renames | Need no code, because keys use ids |
| Deletes | Our own metadata-event listener removes rows for deleted logic functions, objects and MCP servers |
| Effect of "off" | Hidden from lists, the `{{toolCatalog}}` prompt block and preloaded tools. Every call is refused with "tool not available", including approved pending calls and MCP `tools/call`. |
| Channel resolution | A `toolAvailabilityChannel` field on the tool context. Unset means `agents` (fail closed). The MCP endpoint sets `mcp`. The Settings tool-index query sets `unfiltered`. |
| UI placement | "Availability" section on the tool detail page with two switches. The tools list shows gray `Agents off` / `MCP off` tags. |
| Saving | Autosave on every tool page (custom, managed, standard). Error toast and revert on failure. No Save/Cancel buttons. |
| Never-offered tools | Switch shown off and locked with a hint: `Never available over MCP` or `Never available to agents`. The names come from the server query `aiToolAvailabilityLimits` (`neverAvailableToAgents`, `neverAvailableOverMcp`), built from upstream's `MCP_EXCLUDED_TOOL_NAMES` and `AI_CHAT_EXCLUDED_TOOL_NAMES`. The front keeps no copy. |
| Permissions | Read: `AI`. Write: `AI_SETTINGS`. Without `AI_SETTINGS` the switches render disabled. |
| Storage | New `KeyValuePairType.AI_TOOL_AVAILABILITY`, 2-59 fast instance command |
| API | Own query and mutation in a new folder. `ToolIndexEntry` is not changed. |
| Tools shown to agents elsewhere | The workflow "send chat message" step's tool dropdown hides tools switched off for agents (decided 2026-11-20). Display-only users of `getToolIndex` (labels and icons of past tool calls) stay unfiltered. |
| Workspace AI stats | `findWorkspaceAiStats.toolsCount` will count only agent-enabled tools. Accepted and documented, no upstream edit (no client in this repo calls it). |
| Branch | `port/10-ai-tool-availability`, stacked on `port/09-ai-system-prompt-overrides`, PR against it |
| Plan files | Everything for this feature lives in `plans/ai-tool-availability/` (PLAN, PROGRESS, `codex-tasks/`) |

Simplification made while writing the plan: one `setAiToolAvailability` mutation instead of separate upsert and delete. It deletes the row when both switches are on.

### Why stable keys

Tool names are derived from things users rename:

| Tool kind | Name built from | Source |
|---|---|---|
| Record tools | object `namePlural` / `nameSingular` (`find_many_people`, `create_one_person`) | `tool-provider/providers/database-tool.provider.ts:199` |
| Custom and managed tools | logic function name (`app_<name>`) | `tool-provider/utils/build-logic-function-tool-name.util.ts` |
| External MCP server tools | MCP server name (`mcp_<server>__<tool>`, hashed if long) | `tool-provider/utils/build-mcp-tool-targets.util.ts:24` |
| Everything else | fixed name | `@DefineTool` / action providers |

So the key comes from the catalog entry's `executionRef` (`tool-provider/types/tool-execution-ref.type.ts`):

| `executionRef.kind` | Stable key |
|---|---|
| `static` | `tool:<toolId>` |
| `logic_function` | `logicFunction:<logicFunctionId>` |
| `database_crud` | `object:<objectMetadataId>:<operation>` (id looked up from `objectNameSingular` in the cached flat object maps) |
| `mcp_server_tool` | `mcpServer:<mcpServerId>:<toolName>` (remote tool name) |

KV row: `type = AI_TOOL_AVAILABILITY`, `workspaceId` set, `userId` null, `key = aiToolAvailability:<stable key>`, `value = { isAgentEnabled, isMcpEnabled }`. The `key` column is free text and unique on `(key, userId, workspaceId)` (`key-value-pair.entity.ts:32`), the same way feature 09 stores `aiSystemPromptOverride:<section>`.

### Why a dedicated `KeyValuePairType`

Same reasoning and cost as feature 09: one enum member next to `AI_SYSTEM_PROMPT_OVERRIDE`, one instance command, two lines in `instance-commands.constant.ts`. Reusing 09's type would mislabel the rows, and 09's `down()` would delete them.

Instance command `2-59/2-59-instance-command-fast-<ts>-add-ai-tool-availability.ts`:
- Precedent: `2-59-instance-command-fast-1795172831658-add-ai-system-prompt-override.ts`.
- `up`: `ALTER TYPE "core"."keyValuePair_type_enum" ADD VALUE IF NOT EXISTS 'AI_TOOL_AVAILABILITY'`.
- `down`: `DELETE FROM "core"."keyValuePair" WHERE "type" = 'AI_TOOL_AVAILABILITY'`.
- `<ts>`: a real epoch-ms timestamp greater than `1795172831658`, the newest in `2-59/` today. Check again before creating it.

## How it works

```
                 ToolRegistryService.getCatalog(context)          (upstream, + 1 hook)
providers + @DefineTool tools ──► merged entries ──► excludeTools ──► AiToolAvailabilityService.filterCatalog
                                                                         │ channel = context.toolAvailabilityChannel ?? 'agents'
                                                                         │ 'unfiltered' → return as is
                                                                         │ no rows for workspace → return as is (one KV query)
                                                                         └ drop entries whose stable key is off for the channel
consumers:
  Ada chat, agent runs, workflow agent steps, approvals   → channel unset   → 'agents'
  MCP endpoint (buildMcpToolSet, get_tool_catalog)          → 'mcp'
  getToolIndex / getToolInputSchema (Settings pages)        → 'unfiltered'

                 ToolExecutorService.dispatch(descriptor, args, context)   (upstream, + 1 hook)
  if AiToolAvailabilityService.isDisabled(descriptor, context) → buildToolNotAvailableOutput(name)
  (covers tools already handed to a running turn, pending approvals, direct MCP calls)
```

Channel propagation: `ToolContext` is converted to `ToolProviderContext` field by field in `buildContextFromToolContext` (`tool-registry.service.ts:626`), and `resolveExecutionContext` (`:613`) rebuilds the context. Both must carry the channel, otherwise an MCP `execute_tool` call would fall back to `agents`.

Which consumers reach which tools today, so the switches' effect is clear:
- Ada chat: the whole catalog (`agent-toolset.service.ts:181`, `'assistant'`).
- Custom agent runs: only record, action, dashboard and workflow tools (`agent-run-turn.service.ts:478`, `OPEN_ENDED_AGENT_REGISTRY_TOOL_CATEGORIES` / `PRELOADED_AGENT_REGISTRY_TOOL_CATEGORIES`). So for custom, managed and MCP server tools the Agents switch effectively controls Ada.
- MCP endpoint: the whole catalog minus `MCP_EXCLUDED_TOOL_NAMES` (`api/mcp/services/mcp-protocol.service.ts:174`, `:442`).

## Server

Paths below are relative to `packages/twenty-server/src/engine/`.

### New folder: `metadata-modules/ai/ai-tool-availability/`

```
ai-tool-availability.module.ts            AiToolAvailabilityModule: service + listener (no registry dependency)
ai-tool-availability-api.module.ts        AiToolAvailabilityApiModule: resolver (imports ToolProviderModule)
constants/ai-tool-availability-key-prefix.constant.ts      'aiToolAvailability:'
constants/ai-tool-never-offered-tool-names.constant.ts     MCP: MCP_EXCLUDED_TOOL_NAMES; agents: AI_CHAT_EXCLUDED_TOOL_NAMES (import upstream constants, do not copy)
types/ai-tool-availability.type.ts        { isAgentEnabled: boolean; isMcpEnabled: boolean }
types/ai-tool-availability-channel.type.ts  'agents' | 'mcp' | 'unfiltered'
utils/get-ai-tool-availability-key.util.ts  executionRef (+ object id lookup) → stable key
services/ai-tool-availability.service.ts
listeners/ai-tool-availability-cleanup.listener.ts
resolvers/ai-tool-availability.resolver.ts
dtos/ai-tool-availability.dto.ts           { toolIdentifier, toolName (nullable), isAgentEnabled, isMcpEnabled }
dtos/set-ai-tool-availability.input.ts     { toolIdentifier, isAgentEnabled, isMcpEnabled }
```

Two modules avoid a circular import: `ToolProviderModule` needs the service, and the resolver needs `ToolRegistryService`.

### Service methods (`AiToolAvailabilityService`)

- `filterCatalog(context, entries)`: resolve the channel; return early for `unfiltered`; load the workspace's rows once (`type = AI_TOOL_AVAILABILITY`); return early when there are none; otherwise load flat object maps only if a row starts with `object:`, and drop every entry whose key is switched off for the channel.
- `isDisabled(descriptor, context)`: the same check for a single descriptor. Used by the executor.
- `findAll(workspaceId)`: rows as `{ stableKey, isAgentEnabled, isMcpEnabled }`.
- `set(workspaceId, stableKey, availability)`: upsert via `KeyValuePairService.set`; delete when both are `true`.
- `deleteByKeyPrefix(workspaceId, prefix)`: for the listener. Use the `KeyValuePairEntity` repository with a `LIKE` on the key, scoped to the type and workspace.

Follow feature 09's KV access (`ai-system-prompt-override.service.ts:30`, `KeyValuePairService` get/set/delete).

### Resolver (`AiToolAvailabilityResolver`)

Mirror 09's guard setup (`ai-system-prompt-override.resolver.ts`).
- `aiToolAvailabilities: [AiToolAvailabilityDTO]`, permission `AI`. `toolName` is the tool's current name from the unfiltered catalog, null when the caller cannot see the tool (the dropdown filters by name, the tool pages by `toolIdentifier`). The catalog is built once whenever any row exists. Maps each row to the identifier the front uses:
  - `logicFunction:<id>` → `<id>` (the Tools page routes custom and managed tools by logic-function UUID);
  - `tool:<name>` → `<name>`;
  - `object:` / `mcpServer:` → the current tool name, found by calling `ToolRegistryService.getCatalog` with channel `unfiltered` and matching keys. Only called when such rows exist.
  - Rows whose tool no longer exists are skipped.
- `setAiToolAvailability(input): AiToolAvailabilityDTO`, permission `AI_SETTINGS`. Resolves `toolIdentifier` to a stable key: a UUID must match a catalog entry with `executionRef.logicFunctionId` equal to it; any other value must match a catalog entry name. Unknown identifier → `BAD_USER_INPUT`.

The catalog lookups run with the caller's auth context, so they see what the Tools page shows.

### Cleanup listener

`@OnEvent` handlers, same pattern as `permissions/internal/access-group/listeners/access-group-sync.listener.ts:33`. Payload type `MetadataEventBatch` (`subscriptions/metadata-event/types/metadata-event-batch.type.ts`), one entry per deleted record with `recordId`.

| Event | Rows removed |
|---|---|
| `metadata.logicFunction.deleted` | `aiToolAvailability:logicFunction:<recordId>` |
| `metadata.objectMetadata.deleted` | prefix `aiToolAvailability:object:<recordId>:` |
| `metadata.mcpServer.deleted` | prefix `aiToolAvailability:mcpServer:<recordId>:` |

Soft-deleted logic functions keep their row until the hard delete. That is harmless: ids are never reused.

### Upstream edits (keep them this small)

| File | Edit |
|---|---|
| `core-modules/tool-provider/interfaces/tool-provider-context.type.ts` | `+1` optional `toolAvailabilityChannel` field |
| `core-modules/tool-provider/types/tool-context.type.ts` | `+1` same field |
| `core-modules/tool-provider/services/tool-registry.service.ts` | inject `AiToolAvailabilityService`; in `getCatalog` (`:77`) pass the merged list through `filterCatalog`; carry the channel in `resolveExecutionContext` (`:620`) and `buildContextFromToolContext` (`:629`); accept and pass the channel in `buildToolIndex` options (`:197`) |
| `core-modules/tool-provider/services/tool-executor.service.ts` | inject the service; at the top of `dispatch` (`:66`) return `buildToolNotAvailableOutput` when `isDisabled` |
| `core-modules/tool-provider/tool-provider.module.ts` | import `AiToolAvailabilityModule` |
| `core-modules/tool-provider/tools/get-tool-catalog.tool.ts` | `+1` channel in the options type (`:35`), passed through to `buildToolIndex` |
| `api/mcp/services/mcp-protocol.service.ts` | `toolAvailabilityChannel: 'mcp'` in `buildMcpToolSet`'s `toolContext` (`:191`) and in the `createGetToolCatalogTool` options (`:209`) |
| `api/mcp/services/mcp-instruction-builder.service.ts` | `toolAvailabilityChannel: 'mcp'` in the `buildToolIndex` call (`:44`). Found in the T1 review: it builds the MCP `initialize` instructions from the action-tool catalog and would otherwise use the `agents` channel. |
| `core-modules/tool-provider/resolvers/tool-index.resolver.ts` | `toolAvailabilityChannel: 'unfiltered'` in `getToolIndex` (`:78`) and `getToolInputSchema` (`:90`), so disabled tools stay listed and their parameters still show |
| `core-modules/key-value-pair/key-value-pair.entity.ts` | `+1` enum member `AI_TOOL_AVAILABILITY` |
| `database/commands/upgrade-version-command/instance-commands.constant.ts` | `+2` import and list entry |
| `metadata-modules/ai/ai-chat/ai-chat.module.ts` | import `AiToolAvailabilityApiModule`, next to 09's `AiSystemPromptOverrideModule` |

Not edited, by decision: `ai-workspace-stats.service.ts`.

## Frontend

### New files

GraphQL documents, next to 09's documents in `packages/twenty-front/src/modules/ai/graphql/`:
- `queries/aiToolAvailabilities.ts`
- `mutations/setAiToolAvailability.ts`

New folder `packages/twenty-front/src/modules/settings/ai/tool-availability/`:

```
hooks/useAiToolAvailabilities.ts             query → Map<toolIdentifier, availability>; setAvailability with optimistic update, revert + error toast on failure
components/SettingsAiToolAvailabilitySection.tsx   two switches for one tool
components/SettingsAiToolAvailabilityTags.tsx      'Agents off' / 'MCP off' gray tags
constants/AiToolNeverOfferedToolNames.ts           front mirror of the two server lists; shortcut comment naming the server constants
```

### `SettingsAiToolAvailabilitySection`

- Props: `toolIdentifier`, `toolName`.
- `Section.Header` "Availability", description like "Choose where this tool can be used".
- One `Card` with two `SettingsOptionCardContentSwitch` rows (house pattern, as in `SettingsRolePermissionsToolSection.tsx:72`): "Agents" (the AI assistant, custom agents and workflow agent steps; never hard-code the assistant name, it is configurable per workspace) and "MCP" (external clients connected to your workspace).
- Checked = enabled. No row means both checked.
- A switch for a never-offered tool is unchecked and disabled, with the hint as its description.
- Without `AI_SETTINGS` both switches are disabled. Use the same permission check as 09's `SettingsAiPromptSection`.
- Changing a switch calls `setAvailability` immediately (autosave). On failure: toast and revert.

All strings through Lingui, icons from `twenty-ui/icon` (check `icon-dictionary.md` for AI agent and MCP icons).

### Upstream edits

| File | Edit |
|---|---|
| `pages/settings/ai/SettingsToolDetail.tsx` | render `<SettingsAiToolAvailabilitySection toolIdentifier={toolIdentifier} toolName={...} />` after the Description section (`:225`), when not loading |
| `pages/settings/ai/components/SettingsToolTableRow.tsx` | optional `tags?: ReactNode` prop rendered after the name (`:46`) |
| `pages/settings/ai/components/SettingsAgentToolsTable.tsx` | call `useAiToolAvailabilities` once and pass `<SettingsAiToolAvailabilityTags>` for `tool.identifier` (`:72`) |
| `modules/workflow/workflow-steps/workflow-actions/send-chat-message-action/components/WorkflowEditActionSendChatMessage.tsx` | in `toolOptions` (`:107`) drop `toolIndex` entries whose `toolName` has `isAgentEnabled === false`. A failed or forbidden availability query hides nothing. A saved tool that is now agent-off keeps showing through the existing "not available" fallback. |

After the server change, run `npx nx run twenty-front:graphql:generate --configuration=metadata`. On upstream merges, regenerate rather than hand-merge `generated-metadata/*`.

## Tests

Keep tests minimal: only the specs listed here, one case per behavior, no duplicated or implementation-mirroring cases (the coordinator prunes extras in review).

Every describe name carries `@custom`. Run with `NODE_OPTIONS=--max-old-space-size=6144` and one worker.

| Test | What it proves |
|---|---|
| `ai-tool-availability/utils/__tests__/get-ai-tool-availability-key.util.spec.ts` | Key per `executionRef` kind; record key survives an object rename (same id, new names); missing object → no key |
| `ai-tool-availability/services/__tests__/ai-tool-availability.service.spec.ts` | Filter per channel; unset channel = agents; `unfiltered` bypass; no rows → no flat-map lookup; `set` deletes when both on; `isDisabled` per kind. Mock the KV service and flat maps. |
| `ai-tool-availability/services/__tests__/tool-registry-availability.spec.ts` | **Upgrade guard.** Builds the real `ToolRegistryService` with fake providers and a real availability filter: `getCatalog` hides a disabled tool for agents but not for mcp; `resolveAndExecute` with an MCP `ToolContext` keeps the channel (catches a lost field in `buildContextFromToolContext`); `buildToolIndex` with `unfiltered` lists everything. Fails if an upstream refactor drops a hook. |
| `ai-tool-availability/listeners/__tests__/ai-tool-availability-cleanup.listener.spec.ts` | Each delete event removes the right key or prefix, scoped to the workspace |
| `ai-tool-availability/resolvers/__tests__/ai-tool-availability.resolver.spec.ts` | Identifier → key resolution (UUID, name, unknown → error); rows map back to current names; missing tools skipped |
| `settings/ai/tool-availability/components/__tests__/SettingsAiToolAvailabilitySection.test.tsx` | Toggle calls the mutation; failure reverts and toasts; never-offered switch locked with hint; disabled without `AI_SETTINGS` |
| `settings/ai/tool-availability/components/__tests__/SettingsAiToolAvailabilityTags.test.tsx` | Tags per channel; nothing when both on |

Checks per task: the specs above, `npx tsgo -p tsconfig.json --noEmit` in both packages, `npx nx lint:diff-with-main <pkg> --parallel=1`, oxfmt, `git diff --check`.

### Live checks (T4)

On the host dev stack, coordinator starts and stops servers.
1. GraphQL: `setAiToolAvailability` for a standard tool (agents off), a record tool (mcp off), a custom tool (both off). `aiToolAvailabilities` returns them; SQL shows three rows of type `AI_TOOL_AVAILABILITY`.
2. Ada: the system prompt preview on `/settings/ai/prompts` no longer lists the agent-off tools in the Tool Catalog. A chat asking for a disabled tool gets "tool not available".
3. MCP endpoint (API key): `tools/list` in direct mode hides the mcp-off tool; `tools/call` on it returns not available; the agent-off tool is still listed.
   Run it through every MCP route, because an unset channel means `agents` (a forgotten route would let an MCP-off tool through): direct `tools/call` by name, `execute_tool`, a preloaded tool, `learn_tools` (must not describe it), `get_tool_catalog`, the `initialize` instructions text, and generic mode (`find_records` on an object whose `find_many` is mcp-off). Each must refuse or omit the mcp-off tool, while Ada still lists and runs it.
4. Rename the custom object behind the record tool; the toggle still applies to the new tool name.
5. Delete the custom tool; SQL shows its row gone.
6. Turn both switches back on; the row is deleted.
7. Browser (coordinator, Playwright): switches, autosave, locked hint, list tags, read-only for a member without `AI_SETTINGS`.

Leave no test rows behind.

## Implementation route (Codex tasks)

Prompts go in `plans/ai-tool-availability/codex-tasks/`. Codex implements and validates; Claude reviews each task; one task at a time; the coordinator owns the dev stack.

| Task | Scope | Done when |
|---|---|---|
| T0 | Coordinator: create branch `port/10-ai-tool-availability` from `port/09-ai-system-prompt-overrides` | branch exists, tree clean |
| T1 | Server core: enum member, instance command, `AiToolAvailabilityModule` (types, constants, key util, service, listener), registry/executor/context hooks, `ToolProviderModule` import, get-tool-catalog option. Specs: key util, service, registry guard, listener. | specs green, server tsgo, lint, fmt |
| T2 | Server API: DTOs, resolver, `AiToolAvailabilityApiModule`, `ai-chat.module.ts` import, MCP protocol, MCP instruction builder and tool-index resolver channel lines, one service method for stable keys, resolver spec. No build, no server, no codegen. | specs green, server tsgo, lint, fmt |
| T3 | Coordinator first restarts the host stack on the T2 code (stop, kill leftovers by PID, start in background, read the boot log for DI errors, apply the instance command to the dev DB). Then Codex: `graphql:generate --configuration=metadata` against :3000, GraphQL documents, hook, section, tags, never-offered constants, three upstream front edits, tests | stack boots clean, front tests green, front tsgo, lint, fmt |
| T4 | Live checks 1-6 by Codex against the coordinator's stack; browser check 7 by the coordinator | all pass, no leftover rows |
| T5 | Fixes from the coordinator's review and the user's live review | user accepts |
| Final | Coordinator final review (diff vs `port/09`, upstream footprint matches this plan, no catalogs), user authorization, then Codex commits, pushes, opens the PR against `port/09-ai-system-prompt-overrides` | PR open |

## Upstream merge playbook

- **Files we touch upstream:** the 12 server files and 4 front files in the tables above, plus generated GraphQL files.
- **On conflict:** take upstream's version and re-apply our 1-3 line hook. Regenerate GraphQL.
- **After every merge:** run `test:custom`. The registry guard spec fails if upstream moves catalog building or context conversion away from our hooks.
- **If upstream adds a tool provider or a new `executionRef.kind`:** `get-ai-tool-availability-key.util.ts` must handle it. Make its switch exhaustive (`assertUnreachable`) so tsgo fails on a new kind.
- **If upstream changes `MCP_EXCLUDED_TOOL_NAMES` or `AI_CHAT_EXCLUDED_TOOL_NAMES`:** the server and the Settings lock follow automatically (the front reads them from `aiToolAvailabilityLimits`).
- **Instance command:** stays in `2-59/`.

## Known limits

- **One KV query per catalog build.** `getCatalog` runs several times per turn; each run reads the workspace's rows once (indexed). Flat object maps are read only when a record-tool row exists.
- **Settings list is role-scoped.** The Tools page shows only tools the viewer's role can see, so an admin can only switch what they can see.
- **Workspace AI stats.** `toolsCount` counts only agent-enabled tools (decided, not changed).
- **Front mirror of never-offered names.** If upstream changes the server lists, the locked hint is wrong until the mirror is updated; enforcement is unaffected.
- **External MCP server tool renamed remotely.** The key uses the remote tool name, so a remote rename resets that tool to enabled.
- **An unset channel means `agents`.** A new consumer of the registry that serves external callers must set its own channel or an off-for-that-channel tool could run. The guard specs in `ai-tool-availability/services/__tests__/` fail if the five existing channel lines are dropped.
- **Agents prompt text.** The system prompt describes record tools as templates (`find_many_{object}` plus an object list), so a record operation switched off for agents is still hinted there and is refused when learned or executed (confirmed live with a real model).
- **Workflow "send chat message" dropdown.** It hides agent-off tools. A saved step whose tool later goes agent-off keeps showing through the existing "not available to you" fallback. This filter has no test and was not browser-verified.
- **`AI_SETTINGS` state of the Section.** The whole `settings/ai/*` route group is guarded by `AI_SETTINGS`, so the "switches disabled without `AI_SETTINGS`" branch cannot occur on those pages. It is defense that follows feature 09's section; the server rejects writes without the flag (a Member gets `PERMISSION_DENIED`, reads are allowed through `canAccessAllTools`).
- **Object-delete cleanup** is covered by a unit-tested handler and the same event mechanism proven live for logic functions; it was not run live because custom object creation fails in the current dev workspace. A leftover row for a deleted object is skipped on read and never matches anything.
- **Dev-only Apollo warning** "Cache data may be lost when replacing the aiToolAvailabilities field" after a toggle (rows have no id). A typePolicy in the shared Apollo config would silence it at the price of one more upstream file.
- **Server `test:custom` exits 1** from 8 obsolete snapshots in an untouched upstream spec (`add-person-email-filters-to-query-builder.util.spec.ts`), with all tests passing; feature 09 saw the same.


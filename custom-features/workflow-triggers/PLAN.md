# Several triggers per workflow, webhook auth and `runWorkflow`

**Status:** planned and built 2026-12-23. Shared inputs were built too and removed on 2026-12-24, see Decisions.
**Source reviewed:** `upgrade/2.66` at `d5012975f53`. Facts below come from reading the code unless marked as run.

## Problem
- A workflow has one trigger, so the same steps are copied to run from a webhook, a schedule and a record change.
- Record events are five separate menu items under "Data", each for a single action.
- The workflow webhook ignores its auth setting, and the editor shows it as always disabled. Logic function routes can require auth.
- An app must look up the active version id before it can start a workflow.

## Behavior
1. **One Triggers block.** It lists every trigger with "Add trigger", and all of them lead to the same first step. A workflow has at most one trigger of each type (manual, webhook, schedule, record event, app event), as logic functions do.
2. **One "Record event" menu item** replaces the five. Pick one object, any of Created / Updated / Deleted / Restored, a filter, and watched fields. Watched fields only apply to updates.
3. **Logic functions and agents** get the same multi-select. In the SDK, `action` takes one value or a list. Outgoing webhooks and the wait-for-event step are unchanged.
4. **Agents are unchanged.** They have their own trigger list, can hold several of one type, and run once per matching trigger.
5. **Raw data stays.** `{{trigger...}}` holds the data of the trigger that fired. Steps can also read `{{triggeredBy.type}}` and `{{triggeredBy.name}}`. They sit beside `trigger`, because a webhook body may already use those keys.
6. **Missing raw values.** The editor warns when only some triggers provide a value, but allows it. At run time a missing value behaves as in upstream.
7. **Webhook auth.** None (default) or required, with the same token check as logic function routes: `Authorization: Bearer <token>` with a valid token of that workspace. Apps set `isAuthRequired`.
8. **SDK:** `const { workflowRunId } = await runWorkflow({ workflowUniversalIdentifier, payload })`. It runs the active version, returns once queued, and works in logic functions and front components.

## Decisions
- **One block, not separate trigger boxes.** The editor and server use one fixed trigger id in about 43 files. With separate paths that join again, the shared step would wait for a path that never ran and be skipped. Each trigger still stores its own `nextStepIds`, so paths can be added later without converting data.
- **The app-reach rule stays universal.** An installed app starts only its own workflows, as with agents, functions and jobs. `runWorkflow` adds no exception.
- **No shared inputs.** Named inputs that every trigger fills, with types, required values and defaults, were built and then removed: they added a database column, two upgrade commands, an editor page and about 3,000 lines. Authors handle different trigger data themselves, for example with If/else.
- **Missing values keep the upstream behavior**, including "undefined" inside text.
- **`eventName` holds one name or a list.** A single name keeps today's behavior exactly, including `properties.before` for deleted records. A list always reads `properties.after`, which exists for all four actions.

## Overlap with existing custom features
- **[workflow-restore-trigger](../workflow-restore-trigger/FEATURE.md):** Restored becomes a checkbox in the new form. The listener subscription, record enrichment, `properties.after` filters and wait-for-event support must keep working. `RecordIsRestoredTrigger.ts` goes away with the separate menu items.
- **[workflow-start-by-api-key-and-application](../workflow-start-by-api-key-and-application/FEATURE.md):** `runWorkflow` goes through the same run service, so who may start a run, who is recorded as creator and which permissions apply stay the same. Client-credentials tokens stay refused.

## Implementation (each part is tested and reviewed before the next)

### 1. `runWorkflow` and webhook auth
- Move the active-version lookup out of `workflow-trigger.controller.ts` into a shared method, and use it for a new mutation beside `runCoreWorkflowVersion`.
- Add the SDK function in the style of `run-agent.ts`, exported for logic functions and front components.
- Move the token check out of `route-trigger.service.ts` into one helper used by both callers.
- Enable the Auth field in `WorkflowEditTriggerWebhookForm.tsx`, and map `isAuthRequired` in both manifest converters. The stored value stays `API_KEY`. Switching between GET and POST resets the settings today, so it must keep the chosen auth.

### 2. Record event
- `is-database-event-trigger-listening-to-event.util.ts` accepts a list. Update every reader of `eventName`: trigger settings, output schemas, labels, agent prompts, sample payloads and SDK validation.
- For deletes, also load related records on `after`, so one filter works for every action.
- Replace the picker items and the workflow form. Give the logic function and agent forms the same multi-select.

### 3. Several triggers
- Give each trigger an id, with a stable fallback for saved triggers that have none. Pass it through `workflow-trigger.job.ts` to `core-workflow-runner.service.ts`, so the run saves the trigger that fired.
- Keep a list per workflow in `workflow-automated-trigger-maps.type.ts`.
- The schedule cache and duplicate check stay per workflow.
- Update every place that reads `triggers[0]` (listed below). Adding or removing an edge from the block changes `nextStepIds` on all triggers.
- Add `triggers` next to `trigger` in the API and in the manifest. Refuse a repeated type.
- The AI workflow tools must keep the other triggers when they edit one.
- "Test workflow" asks which trigger to use when there are several.

### 4. `triggeredBy`
- Add `triggeredBy` to the run context, variable validation, variable picker and run details.

## Compatibility
- Triggers are already stored as a list, so there is no database change.
- Existing workflows, the `trigger` manifest property and the `trigger` API field keep working.
- A webhook that already stores `API_KEY` (possible through the API or AI tools, not the editor) ignores it today and will start refusing calls without a token. Count these before deploying.
- An old "created or updated" trigger keeps working. It becomes Created + Updated when edited.
- **Later steps are not rewritten.** When a second event is added to an old "Record is deleted" trigger, only its own filter moves from `properties.before` to `properties.after`. Steps that use `{{trigger.properties.before...}}` keep working for deletes, but the value is missing when a create starts the run, so it has to be picked again. New Record event triggers always use `after`.

## Not covered
- Separate paths per trigger; use If/else.
- Related records more than one level deep; use Find Records.
- Shared inputs, and webhook query parameters.
- Signature checks for services such as Stripe or GitHub.
- Replacing `dispatch-job` in fin-services. From the code, its cross-app start should already be refused; this has not been tested.

## Tests (names include `@custom`)
- **Unit:** event list matching, watched fields, old trigger formats, trigger limits.
- **Integration:** one workflow run from a webhook, schedule, record event and SDK; webhook with no, wrong and valid tokens; an app with several triggers installs and updates; an app is refused another app's workflow.
- **Regression:** the specs of the two overlapping custom features.
- Then `oxfmt`, `oxlint` and `tsgo` for the changed packages, and one browser check on `local` with a throwaway workflow.

## Conflict surface
High. Twenty changes the workflow server, editor, shared schemas, manifest and SDK often. Check upstream before each upgrade.

**Upstream, checked 2026-12-23** (`twenty/v2.74.0` and `main` at `78cb60459e6`): there are no several triggers, multi-action record events, webhook auth or SDK `runWorkflow`, and no open pull request with "workflow" or "trigger" in its title adds them. The list came with #21674, which calls it "a long-due shape change" and keeps single-trigger behavior.

What to handle when we move to a newer release:
- **2.73 deletes unknown keys (#33559, #33574).** An upgrade command removes every key the step and trigger schemas don't declare, from versions and runs, and the schemas then refuse them. Port our schema changes before running it, or trigger ids and lists of events are lost or refused.
- **Record is restored (#32838)** replaces our restore feature. **Permanently deleted (#32836)** adds a sixth action, `destroyed`, which becomes a fifth checkbox.
- **App events (#32430, #32773)** can start app workflows and have filters. Both must work inside the trigger list.
- **Bulk enqueue (#33356)** rewrites the record event listener, where we pass the trigger id.
- **`save_workflow` (#33181)** replaces the AI tools that edit a single trigger.
- **Variable checks (#33796)** compare each variable with what its step returns, so `triggeredBy` must be known there.
- **Automatic runs act as the workflow's creator (#33109).** The open #34064 will also store who a run acts as.

Paths are relative to `packages/`. This is the expected list; `FEATURE.md` will hold the final one.

**Reads only the first trigger (`twenty-server/src/`)**
- `engine/core-modules/workflow/utils/compute-automated-trigger-from-workflow-version.util.ts`
- `engine/core-modules/workflow/controllers/workflow-trigger.controller.ts`
- `engine/core-modules/workflow/services/`: `core-workflow-list.service.ts`, `core-workflow-version-list.service.ts`, `core-workflow-version-write.service.ts`, `core-workflow-lifecycle.workspace-service.ts`, `core-workflow-mutation.workspace-service.ts`, `core-workflow-version-mutation.workspace-service.ts`
- `engine/core-modules/application/application-manifest/utils/build-application-workflow-cron-trigger-cache-entries.util.ts`
- `engine/core-modules/application/application-manifest/converters/from-workflow-manifest-to-universal-flat-workflow-or-throw.util.ts`
- `engine/workspace-manager/workspace-migration/workspace-migration-builder/validators/utils/validate-application-workflow-version.util.ts`
- `modules/workflow/workflow-runner/services/core-workflow-runner.service.ts`
- `modules/workflow/workflow-trigger/automated-trigger/crons/jobs/workflow-cron-trigger-cron.job.ts`

**Other server files (`twenty-server/src/`)**
- `engine/core-modules/logic-function/logic-function-trigger/triggers/route/route-trigger.service.ts`
- `engine/core-modules/workflow/`: entity, DTOs, `resolvers/core-workflow-run.resolver.ts`, `services/core-workflow-version-run.service.ts`, `services/workspace-workflow-automated-trigger-map-cache.service.ts`, `types/workflow-automated-trigger-maps.type.ts`
- `engine/core-modules/application/application-manifest/`: workflow converters, `utils/is-same-workflow-version-definition.util.ts`, `utils/resolve-database-event-trigger-manifest-settings-or-throw.util.ts`, `utils/resolve-agent-trigger-manifests-or-throw.util.ts`
- `engine/workspace-event-emitter/utils/`: the event matcher and `build-database-event-trigger-condition-fields.util.ts`
- `engine/metadata-modules/ai/ai-agent-trigger/utils/` and `engine/metadata-modules/logic-function/`
- `modules/workflow/workflow-trigger/`: `automated-trigger/listeners/workflow-database-event-trigger.listener.ts`, cron cache type and util, `jobs/workflow-trigger.job.ts`, `types/workflow-trigger.type.ts`
- `modules/workflow/`: `workflow-executor/`, `workflow-runner/workflow-run/`, `workflow-builder/` (edges, step insertion, schema, validation), `workflow-tools/`

**Shared, SDK and CLI**
- `twenty-shared/src/application/`: `workflowManifestType.ts`, `workflowTriggerManifestType.ts`, `recordEventTriggerManifestSettingsType.ts`, `agentTriggerType.ts`, `logicFunctionManifestType.ts`
- `twenty-shared/src/workflow/`: trigger schemas, `validation/`, `utils/getWorkflowRunContext.ts`
- `twenty-sdk/src/sdk/`: new `runWorkflow`, `define/common/utils/get-database-event-trigger-settings-errors.ts`, `define/agents/define-agent.ts`, `define/logic-functions/define-logic-function.ts`

**Frontend (`twenty-front/src/modules/`)**
- `side-panel/pages/workflow/trigger-type/` and `side-panel/pages/workflow/step/`
- `workflow/workflow-trigger/`, `workflow/workflow-variables/`, `workflow/workflow-diagram/`, `workflow/hooks/`, `workflow/utils/`
- `workflow/workflow-steps/components/`: run input and output details
- `settings/logic-functions/components/triggers/SettingsLogicFunctionDatabaseEventTriggerSection.tsx`
- `object-core/agents/components/`: agent trigger list and record trigger form

**Docs (`twenty-docs/`, English only)**
- `user-guide/workflows/capabilities/workflow-triggers.mdx`
- `developers/extend/apps/logic/`: `workflows.mdx`, `logic-functions.mdx`, `skills-and-agents.mdx`

## Rollout (each step needs the owner's go-ahead)
1. Deploy the server build.
2. Publish a new SDK and CLI release.
3. Update apps to `triggers` and `runWorkflow`.

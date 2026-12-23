# Several triggers per workflow, webhook auth and `runWorkflow`

**Status:** implemented on `upgrade/2.66`, not deployed. The SDK parts need a new SDK and CLI release. Read [PLAN.md](PLAN.md) for the decisions, the conflict surface and the rollout.

## Native behavior

A workflow has one trigger. Record events are separate menu items, one per action. The workflow webhook ignores its auth setting. An app has to look up the active version id to start a workflow.

## Behavior

- **Triggers:** a workflow holds at most one trigger of each type (manual, webhook, schedule, record event, app event). All of them lead to the same first step. Agents keep their own trigger list, which allows several of one type.
- **Record event:** one menu item with any of Created, Updated, Deleted and Restored, a filter and watched fields. Logic functions and agents have the same multi-select, and `action` in the SDK takes one value or a list.
- **Different data per trigger:** `{{trigger…}}` holds the data of the trigger that fired, and the workflow handles the differences itself, for example with If/else on `{{triggeredBy.type}}` (`{{triggeredBy.name}}` exists too). The editor warns when only some triggers provide a value. A missing value behaves as in upstream.
- **Webhook auth:** a "Require authentication" switch, as on logic function routes. Both accept an API key or a signed-in user's access token of the workspace in `Authorization: Bearer <token>`. Apps set `isAuthRequired`. The stored value is still `API_KEY`.
- **SDK:** `runWorkflow({ workflowUniversalIdentifier, payload })` starts the active version, passes the payload as `{{trigger…}}` and returns `{ workflowRunId }` once queued. An installed app starts only its own workflows.

## Limits

- Later steps are not rewritten. When a second event is added to an old "Record is deleted" trigger, only its filter moves to `properties.after`. Steps that use `{{trigger.properties.before…}}` find no value when a create starts the run.
- `runWorkflow` has no trigger type of its own: the run records the manual trigger, or the first one. To recognize these runs, send a value in the payload and check it with If/else.
- A run doesn't store which record event fired, so If/else can't tell Created from Updated directly.
- Watched fields only limit updates. Every new record starts a run, also on an old "created or updated" trigger, because a new record counts all its fields as changed. The form says so, except on such an old trigger until its events are edited.
- A list of events needs the new SDK to be read from an exported app. One event is saved as a plain name, except Deleted alone on a workflow, which stays a list so it reads `properties.after`.
- Webhooks that already store `API_KEY` start refusing calls without a token. Count them before deploying.

## Upgrade commands

None. Triggers were already stored as a list.

## Verify after an upgrade

Read "Conflict surface" in the plan first: 2.73 removes trigger and step keys that the schemas don't declare. Then run the `@custom` specs, including `several-triggers`, `record-event-trigger` and `run-workflow`. In the editor, build one workflow with a webhook, a schedule and a record event, and run it from each.

## Source map

Paths are relative to `packages/`. Edited upstream files are grouped by folder; the plan lists the ones most likely to conflict.

| Location | Change | Reason |
|---|---|---|
| `twenty-shared/src/workflow/utils/getWorkflowTriggerLimitError.ts` | new file | One trigger per type, used by the server, the app validator and the manifest schema. |
| `twenty-shared/src/workflow/utils/synchronizeWorkflowTriggers.ts` | new file | Keeps every trigger on the same first step and position. |
| `twenty-shared/src/application/databaseEventTriggerEventNameSchema.ts`, `utils/parseDatabaseEventTriggerEventName.ts` | new files | One event name or a list. |
| `twenty-shared/src/application`, `src/workflow` | upstream edits | Manifest types, trigger schemas, `triggeredBy` in the run context and variable checks. |
| `twenty-sdk/src/sdk/workflow/run-workflow.ts` | new file | `runWorkflow`. |
| `twenty-sdk/src/sdk/define` | upstream edits | Validation of action lists. |
| `twenty-server/src/engine/core-modules/auth/utils/assert-token-is-allowed-for-workspace-route.util.ts` | new file | Token check shared by function routes and workflow webhooks. |
| `twenty-server/src/engine/core-modules/workflow` | upstream edits, new `dtos/run-workflow.input.ts` | Mutation, webhook auth and trigger list in the API. |
| `twenty-server/src/modules/workflow` | upstream edits | Passes the trigger that fired to the run. |
| `twenty-server/src/engine/core-modules/application/application-manifest` | upstream edits, new `export-record-event-action-list.util.ts` | `triggers` and `isAuthRequired` on install, sync and export. |
| `twenty-front/src/modules/side-panel/pages/workflow` | upstream edits, new `WorkflowTriggerList` and `SidePanelWorkflowTestTriggers` | Trigger list and the choice of trigger for "Test workflow". |
| `twenty-front/src/modules/workflow` | upstream edits, new `RecordEventActionsSelect` | Events field and one variable list per trigger. |
| `twenty-front/src/modules/object-record/record-field/ui/form-types/components/FormMultiSelectFieldInput.tsx` | upstream edit | New `requireSelection` prop, so the last event can't be removed, and `allOptionValue`, which makes "All events" tick every event. |
| `twenty-front/src/modules/object-core/agents`, `src/modules/settings/logic-functions` | upstream edits | The same Events field for agents and logic functions. |

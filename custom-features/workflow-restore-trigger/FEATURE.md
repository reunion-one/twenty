# Workflow restore events

**Status:** implemented in the current source. Read [PLAN.md](PLAN.md) for implementation details and preserved decisions.

**Evidence:** current branch source and the commits below. Native-baseline summaries are inferred from the source comparison with `twenty/v2.66.3`; deployment state is not inferred from code.

## Native behavior and desired behavior

The ORM emits restored separately from updated. Native workflows at this baseline do not explicitly wire that event as a database trigger or wait-for-event wake-up. This fork adds Record is restored and allows wait-for-event patterns ending in .restored.

Trigger and pending-wake-up listeners subscribe to restore events. Payload enrichment follows update handling so before/after relations and record output are available. The editor, labels, shared workflow/app validators and front/server output schemas accept restore. Trigger filters and record variables read properties.after; watched fields remain update/upsert-only. Restore is not converted into update, and the ordinary permission, filtering and dispatch checks remain in place. No schema/entity or GraphQL enum migration is required.

## Commits on upgrade/2.66

`549b36aff1a`, `7b8a037f396`.

## Verify after an upgrade

Run restore-listener, wait-event pattern/schema, output-generator and default-trigger definition specs, then normal shared/server/front checks. Live-check a soft-deleted record restored through the real ORM: a restore trigger fires, a delete trigger does not fire again, and a matching waiting run resumes. Verify before/after record outputs, trigger filters, unrelated objects, permissions and reconnect/retry behavior. Calling listener methods in a unit test alone does not prove the RESTORED decorators are wired.

## Source map

Paths are relative to the repository root. Status compares the current source with `twenty/v2.66.3`; overlapping integration files can appear in more than one feature. Reasons describe the file's role in this feature. The concise behavior above is source-backed; any inference is explicitly labeled.

<details>
<summary>Upstream edits and new files, one file per row</summary>

| File | Change | Reason |
|---|---|---|
| [packages/twenty-front/src/modules/workflow/constants/WorkflowStepDefaultNames.ts](../../packages/twenty-front/src/modules/workflow/constants/WorkflowStepDefaultNames.ts) | upstream edit | Adds restored-event labels, validation or output handling to Workflow Step Default Names. |
| [packages/twenty-front/src/modules/workflow/workflow-steps/workflow-actions/wait-for-event-action/components/WorkflowEditActionWaitForEvent.tsx](../../packages/twenty-front/src/modules/workflow/workflow-steps/workflow-actions/wait-for-event-action/components/WorkflowEditActionWaitForEvent.tsx) | upstream edit | Offers restore in the wait-for-event editor. |
| [packages/twenty-front/src/modules/workflow/workflow-trigger/constants/DatabaseTriggerDefaultLabel.ts](../../packages/twenty-front/src/modules/workflow/workflow-trigger/constants/DatabaseTriggerDefaultLabel.ts) | upstream edit | Adds restored-event labels, validation or output handling to Database Trigger Default Label. |
| [packages/twenty-front/src/modules/workflow/workflow-trigger/constants/DatabaseTriggerTypes.ts](../../packages/twenty-front/src/modules/workflow/workflow-trigger/constants/DatabaseTriggerTypes.ts) | upstream edit | Adds restored-event labels, validation or output handling to Database Trigger Types. |
| [packages/twenty-front/src/modules/workflow/workflow-trigger/constants/RecordEventTrigger.ts](../../packages/twenty-front/src/modules/workflow/workflow-trigger/constants/RecordEventTrigger.ts) | custom file | Restored is one of the events of the Record event trigger, see [workflow-triggers](../workflow-triggers/FEATURE.md). |
| [packages/twenty-front/src/modules/workflow/workflow-trigger/utils/__tests__/getTriggerDefaultDefinition.test.ts](../../packages/twenty-front/src/modules/workflow/workflow-trigger/utils/__tests__/getTriggerDefaultDefinition.test.ts) | upstream edit | Regression coverage for get Trigger Default Definition. |
| [packages/twenty-front/src/modules/workflow/workflow-variables/utils/generate/computeStepOutputSchema.ts](../../packages/twenty-front/src/modules/workflow/workflow-variables/utils/generate/computeStepOutputSchema.ts) | upstream edit | Adds restored-event labels, validation or output handling to compute Step Output Schema. |
| [packages/twenty-front/src/modules/workflow/workflow-variables/utils/generate/generateRecordEventOutputSchema.ts](../../packages/twenty-front/src/modules/workflow/workflow-variables/utils/generate/generateRecordEventOutputSchema.ts) | upstream edit | Adds restored-event labels, validation or output handling to generate Record Event Output Schema. |
| [packages/twenty-front/src/modules/workflow/workflow-variables/utils/generate/generateWaitForEventOutputSchema.ts](../../packages/twenty-front/src/modules/workflow/workflow-variables/utils/generate/generateWaitForEventOutputSchema.ts) | upstream edit | Adds restored-event labels, validation or output handling to generate Wait For Event Output Schema. |
| [packages/twenty-server/src/engine/core-modules/pending-wake-up/listeners/__tests__/pending-wake-up-database-event.listener.spec.ts](../../packages/twenty-server/src/engine/core-modules/pending-wake-up/listeners/__tests__/pending-wake-up-database-event.listener.spec.ts) | new file | Regression coverage for pending wake up database event.listener. |
| [packages/twenty-server/src/engine/core-modules/pending-wake-up/listeners/pending-wake-up-database-event.listener.ts](../../packages/twenty-server/src/engine/core-modules/pending-wake-up/listeners/pending-wake-up-database-event.listener.ts) | upstream edit | Resolves wait-for-event owners on restored records. |
| [packages/twenty-server/src/modules/workflow/workflow-builder/workflow-schema/utils/generate-fake-object-record-event.ts](../../packages/twenty-server/src/modules/workflow/workflow-builder/workflow-schema/utils/generate-fake-object-record-event.ts) | upstream edit | Adds restored-event labels, validation or output handling to generate fake object record event. |
| [packages/twenty-server/src/modules/workflow/workflow-builder/workflow-schema/workflow-schema.workspace-service.ts](../../packages/twenty-server/src/modules/workflow/workflow-builder/workflow-schema/workflow-schema.workspace-service.ts) | upstream edit | Adds restored-event labels, validation or output handling to workflow schema.workspace service. |
| [packages/twenty-server/src/modules/workflow/workflow-executor/workflow-actions/wait-for-event/constants/wait-for-event-name-pattern.constant.ts](../../packages/twenty-server/src/modules/workflow/workflow-executor/workflow-actions/wait-for-event/constants/wait-for-event-name-pattern.constant.ts) | upstream edit | Accepts .restored in event names. |
| [packages/twenty-server/src/modules/workflow/workflow-trigger/automated-trigger/listeners/__tests__/workflow-database-event-trigger.listener.spec.ts](../../packages/twenty-server/src/modules/workflow/workflow-trigger/automated-trigger/listeners/__tests__/workflow-database-event-trigger.listener.spec.ts) | new file | Regression coverage for workflow database event trigger.listener. |
| [packages/twenty-server/src/modules/workflow/workflow-trigger/automated-trigger/listeners/workflow-database-event-trigger.listener.ts](../../packages/twenty-server/src/modules/workflow/workflow-trigger/automated-trigger/listeners/workflow-database-event-trigger.listener.ts) | upstream edit | Subscribes restored events and enriches before/after records like updates. |
| [packages/twenty-shared/src/application/workflowTriggerManifestType.ts](../../packages/twenty-shared/src/application/workflowTriggerManifestType.ts) | upstream edit | Accepts restored database-event triggers in app manifests. |
| [packages/twenty-shared/src/workflow/constants/WorkflowTriggerDefaultNames.ts](../../packages/twenty-shared/src/workflow/constants/WorkflowTriggerDefaultNames.ts) | upstream edit | Adds restored-event labels, validation or output handling to Workflow Trigger Default Names. |
| [packages/twenty-shared/src/workflow/schemas/database-event-trigger-schema.ts](../../packages/twenty-shared/src/workflow/schemas/database-event-trigger-schema.ts) | upstream edit | Adds restored-event labels, validation or output handling to database event trigger schema. |
| [packages/twenty-shared/src/workflow/schemas/wait-for-event-action-settings-schema.ts](../../packages/twenty-shared/src/workflow/schemas/wait-for-event-action-settings-schema.ts) | upstream edit | Adds restored-event labels, validation or output handling to wait for event action settings schema. |

</details>

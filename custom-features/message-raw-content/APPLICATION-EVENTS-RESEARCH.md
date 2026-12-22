# Native application events for email capture

Research date: 2026-12-09. Source inspection only; no tests, provider calls, database queries, or implementation changes. The webhook decision remains deferred. This note describes the current checkout, including its existing messaging extensions.

**Scope correction from the user:** the intended feature is a platform-owned workspace event, consumable by any authorized installed app using the database-event fan-out model. The app-owned bridge examined below is not the selected design. These are background findings about native APP_EVENT, not a proposal to use it for email capture. Workflow raw-content delivery is deferred. See the current [workspace email-event proposal](EXTERNAL-EXPORT-PROPOSAL.md). The APP_EVENT 32-KiB limit is not automatically a limit on that new workspace-event contract.

## Conclusion

Twenty already has public app-defined events: `defineEvent` declares a schema, `emitEvent` calls `emitAppEvent`, and `ApplicationEventEmitterService` fans an occurrence out to logic functions, agents, and workflows. A small core messaging bridge can reuse this pipeline without creating a custom raw-content object. It must publish an event declared by the receiving app under that app's installed identity, after explicit content/channel authorization. Publishing a standard-app event will **not** trigger another app's logic function. [DEFINE] [SDK-EMIT] [EMITTER] [OWNER] [FUNCTION-MATCH]

Two constraints prevent treating native events as an unrestricted raw-email transport:

- The **whole serialized occurrence is limited to 32,768 bytes**, including `id`, `type`, `occurredAt`, and `properties`. Large HTML, MIME, provider payloads, and attachment bytes cannot be assumed to fit. [LIMITS] [EMITTER]
- Native events have no independent occurrence archive in the emitter, but **queue jobs retain their inputs and workflow runs persist the full event in database state**. Sending raw email through an `APP_EVENT` workflow creates another Twenty copy of that content. A bounded event containing metadata and an external content reference fits the external-storage goal better; that still requires the content to have been durably captured elsewhere. [EMITTER] [QUEUE] [WORKFLOW-CREATE]

The event infrastructure is upstream functionality, not dependent on the local raw-content object: the coordinating research verified `application-event-emitter.service.ts` in local upstream tag `twenty/v2.66.3`, with upstream history in commits [204308dc78c](https://github.com/twentyhq/twenty/commit/204308dc78c) (#31745) and [0a5c01504cb](https://github.com/twentyhq/twenty/commit/0a5c01504cb) (#31515). The proposed messaging bridge is still a source extension.

## Three event mechanisms with different meanings

| Mechanism | What it does | Relevance |
| --- | --- | --- |
| `WorkspaceEventEmitter` | Calls in-process Nest `EventEmitter2.emit` with database/custom batches. | An internal workspace event alone is not a declared public application occurrence. It does not itself call `ApplicationEventEmitterService`. [WORKSPACE-EMITTER] |
| Public application events | Declared event metadata plus `EventOccurrence { id, type, occurredAt, properties }`, validated and dispatched to native consumers. | This is the native app/workflow contract to reuse. [OCCURRENCE] [EMITTER] |
| `EventLogEmitterService` | Sends supported analytics, platform logs, and metric envelopes to the configured workspace event sink. | Logs are a separate storage/observability path, not the public app-event subscription system. [LOG-EMITTER] |

## Declaration, payload, and permissions

`defineEvent` requires a UUID universal identifier, a nonempty label, and a valid camelCase event name. Its optional schema defaults to the empty object schema. The server resolves one target, either event name or event universal identifier, among **the emitting app's own definitions**. [DEFINE] [OWNER]

The schema is an object with at most 50 declared properties. Named property types are `string`, `number`, `integer`, `boolean`, and `record`; string formats are `date-time` and `uuid`. Nested schema keywords (`properties`, `items`, `additionalProperties`) are disallowed on a property. A property with no `type`, such as `providerPayload: {}`, deliberately accepts any JSON value, including nested objects/arrays; it does not provide a nested schema. Undeclared top-level values are rejected, required values are checked, and supported type/format/enum/numeric constraints are validated. Therefore raw provider JSON is representable, but is still subject to the same 32 KiB envelope limit. [SCHEMA] [VALUE-VALIDATION] [LIMITS]

The workflow output schema exposes each declared property as one leaf. Untyped JSON becomes an `unknown` leaf, not a recursively described collection of provider fields. A function can inspect the JSON directly; structured field selection in a workflow does not gain nested schema metadata from `{}`. [WORKFLOW-OUTPUT]

A minimal SDK declaration and the corresponding logic-function manifest field use these source-verified shapes (identifiers are examples): [DEFINE] [FUNCTION-EXAMPLE]

```typescript
const emailCaptured = defineEvent({
  universalIdentifier: '11111111-1111-4111-8111-111111111111',
  name: 'emailCaptured',
  label: 'Email captured',
  schema: {
    type: 'object',
    properties: { messageId: { type: 'string', format: 'uuid' } },
    required: ['messageId'],
  },
});

const eventTriggerSettings = {
  on: 'appEvent',
  eventUniversalIdentifier: '11111111-1111-4111-8111-111111111111',
} as const;
```

`eventTriggerSettings` is a field on the logic-function definition, not a standalone workspace-event registration API. The app manifest must include the event declaration as well as its function. [FUNCTION-EXAMPLE]

`emitAppEvent` permits an application token **without a user**, rejects user sessions, API keys, OAuth clients, and app tokens with a user, and requires no additional permission flags. Its workspace/application IDs come from authentication, not the input. The DTO checks object properties, UUID event identifiers, and the occurrence-ID pattern. The internal emitter accepts explicit workspace/application IDs and does not independently authorize access to email content. A new core bridge must perform those checks before calling it. [EMIT-RESOLVER] [EMIT-INPUT] [EMITTER]

## Which consumers can receive an event?

| Consumer | Registration/configuration | Runtime matching |
| --- | --- | --- |
| Logic function | `eventTriggerSettings: { on: 'appEvent', eventUniversalIdentifier }`. Manifest sync rejects an identifier not declared in the same application's manifest. | Requires both emitting `applicationId` and event UID to match; ignores deleted functions and inactive/missing installations. A consumer app cannot subscribe to a standard/other app's event unchanged. [FUNCTION-REGISTRATION] [DECLARED] [FUNCTION-MATCH] [FUNCTION-TRIGGER] |
| Workspace-created workflow | Builder supports `APP_EVENT`; activation checks that the selected event identifier is a UUID. The picker queries event definitions. | Matches event UID within the workspace, without an emitting-app-ID condition; skips workflows whose owning app installation is pending. This is how a workspace workflow can consume an installed app's event. [WORKFLOW-CONFIG] [WORKFLOW-TRIGGER] [WORKFLOW-TEST] |
| Application-packaged workflow | **Currently cannot declare `APP_EVENT` in its workflow manifest.** Allowed manifest triggers are `MANUAL`, `CRON`, `DATABASE_EVENT`, and `WEBHOOK`; system-side-effect workflow validation enforces this set. | Runtime's broad UID matching does not add a missing manifest capability. Supporting packaged app-event workflows would be a separate extension. [WORKFLOW-MANIFEST] [WORKFLOW-VALIDATION] |

The workflow mutation/activation API requires `WORKFLOWS`, permits eligible sessions/OAuth callers, and rejects API keys and application tokens. Event-definition reads require no extra permission flags but apply application reachability: ordinary apps read their own definitions; sessions/API keys and the workspace custom application can reach all definitions for read/trigger operations. This is definition visibility, **not** proof of access to private message content. [WORKFLOW-PERMISSIONS] [EVENT-READ] [APP-REACH]

The source does not establish a general cross-app sensitive-content subscription grant. Existing workspace workflows can match an app event by UID, so an event carrying raw private email must not be treated as private to its owning app merely because logic-function matching is app-scoped. [WORKFLOW-TRIGGER]

## Delivery, duplicate suppression, and storage

1. `emit` validates the target and payload, assigns a UUID if no occurrence ID is supplied, sets `occurredAt` to the current time, then awaits three receiver fan-outs using `Promise.allSettled`. One receiver's refusal does not prevent the other receiver types from being attempted; a rejection is eventually rethrown. It performs no repository insert or transactional outbox write for the occurrence itself. With no listeners there is no occurrence archive or later replay in this path. Re-emission with the same ID regenerates `occurredAt`. [EMITTER]
2. Logic-function jobs contain the complete occurrence as `payload`; retry limit defaults to 3 and can come from the function, with exponential backoff starting at 1 second and jitter 0.5. The runner forwards that payload to execution, tracks retry count, and only retries application failures classified as retryable; not every returned application error retries. [FUNCTION-TRIGGER] [BACKOFF] [FUNCTION-RUNNER]
3. Workflows enqueue the full occurrence in `WorkflowTriggerJobData`, with retry limit 3. The trigger job verifies an active version and calls the core workflow runner. The runner first inserts the workflow-run row, with the full occurrence at `state.stepInfos.trigger.result`, then queues execution by workflow-run ID. Queue refusal can produce a failed run; emitter success is not proof a workflow executed successfully. [WORKFLOW-TRIGGER] [WORKFLOW-JOB] [WORKFLOW-DISPATCH] [WORKFLOW-RUNNER] [WORKFLOW-CREATE]
4. Cache claims deduplicate retried emissions for **24 hours**: one claim for an app/event's logic-function fan-out and one per workflow/occurrence. A claim is removed when enqueueing fails/refuses. This is bounded duplicate suppression, not a durable event ledger or exactly-once end-to-end processing. A producer must reuse a stable ID and consumers must make external writes idempotent. A process failure between the claim and enqueue, partial fan-out, cache loss/expiry, or a later workflow-trigger retry remains relevant. [CLAIM] [CLAIM-TTL] [FUNCTION-TRIGGER] [WORKFLOW-TRIGGER]
5. In the BullMQ driver, accepted jobs persist their data in Redis. Retention options are completed jobs: 4 hours / 1,000 jobs; failed jobs: 7 days / 1,000 jobs. These are queue retention settings, not a workflow-run deletion policy or a strict content-erasure deadline. Waiting/retrying jobs still hold input. The driver can clear oversized completed-job data, but that is not a general raw-content deletion guarantee. [QUEUE] [QUEUE-RETENTION]
6. Normal logic-function execution logs do **not** automatically include the input: the executor records parsed function log lines/errors plus run metrics and execution metadata. A handler that logs raw content can still place it in logs; its failure-handler job also inherits data from the original job path. No separate persistent function-input history was found in the inspected execution path. Workflow-run payload storage is explicit database persistence and outlives queue eviction unless another policy deletes the run. A deployment-wide workflow/log retention policy was not audited. [FUNCTION-LOGS] [FUNCTION-RUNNER] [WORKFLOW-CREATE]

There is no atomic transaction spanning message persistence and native event enqueue in the current emitter. Simply adding a call after saving a message leaves a save-to-enqueue crash gap; emitting before commit risks consumers seeing content for a rolled-back save. Native retries begin after jobs are accepted, not before that boundary. Reliable capture needs a retryable producer handoff (for example a transactionally captured bounded reference/outbox), separately from the eventual webhook-versus-native-consumer choice. An outbox is not a custom raw-content CRM object, but its stored contents/retention still need to match the external-storage requirement. [EMITTER] [MESSAGE-SAVE]

## Smallest bridge without changing cross-app rules

This is an implementation direction, not completed work:

1. Have the consumer app declare an explicit event (for example `emailCaptured`) and its own logic-function `appEvent` trigger. Keep a bounded schema for stable message/channel/mailbox-copy identity, direction/source, and content metadata/reference. The app remains owner of its event and function. No cross-app emitter/function changes are required. [DEFINE] [FUNCTION-REGISTRATION] [FUNCTION-MATCH]
2. Add one focused server bridge from native messaging to `ApplicationEventEmitterService.emit`, targeting that installed app and declared event UID. Restrict it to explicit approved installation/channel scope and existing content visibility/permission rules; recheck active installation and revoked authorization before delivery. Do not infer email access from event declaration or the app-event API's empty permission list. [OWNER] [EMIT-RESOLVER] [EMITTER]
3. The current shared save coordinator is the smallest common integration point: normal sync calls it after provider fetch/filtering, native outbound persistence calls it for sent messages, and app-message ingestion also reaches it. It has original in-memory messages and post-save IDs. Capture only after successful native persistence, preserve incoming/provider-versus-outgoing/submitted provenance, and give repeated sync/send observations stable IDs. Decide whether the event means a newly saved message, a mailbox-copy observation, or a new content representation; native shared-message dedupe alone does not choose that contract. [SYNC] [SENT-SAVE] [MESSAGE-SAVE]
4. If full email must remain outside Twenty, do not put it in workflow trigger properties. Capture externally and emit a small reference, or introduce a tightly bounded temporary handoff that the app resolves from already-captured data without another provider fetch. Such retrieval would be a proposed new seam, not an existing native event API. Avoid persisting raw content in workflow outputs/logs. If the requirement is lossless delivery for arbitrary-size content with no additional Twenty storage, native app events alone cannot satisfy it. This note leaves the final transport and any capture outbox design open; it does not propose raising the global 32 KiB limit. [LIMITS] [WORKFLOW-CREATE] [QUEUE]

## Source references

[DEFINE]: ../../packages/twenty-sdk/src/sdk/define/events/define-event.ts#L11
[SDK-EMIT]: ../../packages/twenty-sdk/src/sdk/logic-function/events/emit-event.ts#L8
[OCCURRENCE]: ../../packages/twenty-shared/src/application/eventOccurrenceType.ts#L1
[EMITTER]: ../../packages/twenty-server/src/engine/metadata-modules/event-metadata/services/application-event-emitter.service.ts#L33
[OWNER]: ../../packages/twenty-server/src/engine/metadata-modules/event-metadata/utils/find-application-flat-event-metadata-or-throw.util.ts#L22
[LIMITS]: ../../packages/twenty-shared/src/application/constants/EventLimits.ts#L1
[SCHEMA]: ../../packages/twenty-shared/src/application/utils/getEventDefinitionErrors.ts#L17
[VALUE-VALIDATION]: ../../packages/twenty-shared/src/application/utils/getEventPropertyValuesErrors.ts#L75
[EMIT-RESOLVER]: ../../packages/twenty-server/src/engine/metadata-modules/event-metadata/resolvers/application-events.resolver.ts#L24
[EMIT-INPUT]: ../../packages/twenty-server/src/engine/metadata-modules/event-metadata/dtos/emit-app-event.input.ts#L14
[WORKSPACE-EMITTER]: ../../packages/twenty-server/src/engine/workspace-event-emitter/workspace-event-emitter.ts#L45
[LOG-EMITTER]: ../../packages/twenty-server/src/engine/core-modules/event-logs/emit/event-log-emitter.service.ts#L33
[FUNCTION-REGISTRATION]: ../../packages/twenty-server/src/engine/core-modules/application/application-manifest/services/compute-application-manifest-all-universal-flat-entity-maps.service.ts#L254
[FUNCTION-EXAMPLE]: ../../packages/twenty-server/test/integration/metadata/suites/event-metadata/app-event-logic-function-trigger.integration-spec.ts#L31
[DECLARED]: ../../packages/twenty-server/src/engine/core-modules/application/application-manifest/utils/assert-app-event-is-declared-or-throw.util.ts#L8
[FUNCTION-MATCH]: ../../packages/twenty-server/src/engine/core-modules/logic-function/logic-function-trigger/triggers/app-event/utils/find-logic-functions-triggered-by-app-event.util.ts#L5
[FUNCTION-TRIGGER]: ../../packages/twenty-server/src/engine/core-modules/logic-function/logic-function-trigger/triggers/app-event/app-event-trigger.service.ts#L43
[BACKOFF]: ../../packages/twenty-server/src/engine/core-modules/logic-function/logic-function-trigger/constants/logic-function-queue-retry-backoff.constant.ts#L3
[FUNCTION-RUNNER]: ../../packages/twenty-server/src/engine/core-modules/logic-function/logic-function-trigger/logic-function-job-runner.service.ts#L56
[FUNCTION-LOGS]: ../../packages/twenty-server/src/engine/core-modules/logic-function/logic-function-executor/logic-function-executor.service.ts#L781
[WORKFLOW-CONFIG]: ../../packages/twenty-server/src/modules/workflow/workflow-trigger/utils/assert-version-can-be-activated.util.ts#L123
[WORKFLOW-TRIGGER]: ../../packages/twenty-server/src/modules/workflow/workflow-trigger/automated-trigger/workspace-services/workflow-app-event-trigger.workspace-service.ts#L24
[WORKFLOW-TEST]: ../../packages/twenty-server/test/integration/metadata/suites/event-metadata/app-event-workflow-trigger.integration-spec.ts#L76
[WORKFLOW-MANIFEST]: ../../packages/twenty-shared/src/application/workflowTriggerManifestType.ts#L79
[WORKFLOW-VALIDATION]: ../../packages/twenty-server/src/engine/workspace-manager/workspace-migration/workspace-migration-builder/validators/utils/validate-application-workflow-version.util.ts#L20
[WORKFLOW-PERMISSIONS]: ../../packages/twenty-server/src/engine/core-modules/workflow/resolvers/core-workflow-version-mutation.resolver.ts#L35
[EVENT-READ]: ../../packages/twenty-server/src/engine/metadata-modules/event-metadata/resolvers/event-metadata.resolver.ts#L18
[APP-REACH]: ../../packages/twenty-server/src/engine/core-modules/application/utils/get-reachable-applications.util.ts#L8
[WORKFLOW-OUTPUT]: ../../packages/twenty-shared/src/workflow/workflow-schema/utils/build-app-event-trigger-output-schema.ts#L8
[WORKFLOW-JOB]: ../../packages/twenty-server/src/modules/workflow/workflow-trigger/jobs/workflow-trigger.job.ts#L30
[WORKFLOW-DISPATCH]: ../../packages/twenty-server/src/modules/workflow/workflow-trigger/workspace-services/workflow-trigger-dispatch.workspace-service.ts#L38
[WORKFLOW-RUNNER]: ../../packages/twenty-server/src/modules/workflow/workflow-runner/services/core-workflow-runner.service.ts#L66
[WORKFLOW-CREATE]: ../../packages/twenty-server/src/modules/workflow/workflow-runner/workflow-run/workflow-run.workspace-service.ts#L94
[CLAIM]: ../../packages/twenty-server/src/engine/metadata-modules/event-metadata/utils/run-once-per-app-event-occurrence.util.ts#L5
[CLAIM-TTL]: ../../packages/twenty-server/src/engine/metadata-modules/event-metadata/constants/app-event-run-claim-ttl-ms.constant.ts#L1
[QUEUE]: ../../packages/twenty-server/src/engine/core-modules/message-queue/drivers/bullmq.driver.ts#L641
[QUEUE-RETENTION]: ../../packages/twenty-server/src/engine/core-modules/message-queue/constants/queue-retention.constants.ts#L1
[SYNC]: ../../packages/twenty-server/src/modules/messaging/message-import-manager/services/messaging-messages-import.service.ts#L119
[SENT-SAVE]: ../../packages/twenty-server/src/modules/messaging/message-outbound-manager/services/sent-message-persistence.service.ts#L35
[MESSAGE-SAVE]: ../../packages/twenty-server/src/modules/messaging/message-import-manager/services/messaging-save-messages-and-enqueue-contact-creation.service.ts#L57

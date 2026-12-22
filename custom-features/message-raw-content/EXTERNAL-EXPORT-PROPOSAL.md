# Workspace email events — updated proposal

Updated: 2026-12-09. Source inspected on `upgrade/2.66`, HEAD `9c150e60d1f`.

Status: design proposal only. The current direction is **platform-published, workspace-scoped events that any explicitly subscribed, authorized installed app can consume through a logic function**. This replaces the previous webhook-first and app-owned-event bridge candidates. Workflow delivery of raw email is deferred. Whether webhooks are also needed remains undecided.

The existing [FEATURE.md](FEATURE.md) and [PLAN.md](PLAN.md) describe the raw-content feature that still runs today. [Identity research](EXTERNAL-EXPORT-RESEARCH.md) and [application-event research](APPLICATION-EVENTS-RESEARCH.md) provide background; the app-owned bridge described in that research is not the selected direction.

## 1. Public contract

Twenty's messaging backend publishes an email observation within the source workspace. The event belongs to the platform, not to a producer app. Apps do not need to copy an event declaration into their own namespace or share an emitting application ID.

An installed app opts in through a logic-function subscription. The platform checks that recipient app's effective permissions before including content and queuing its function. Another authorized app in the same workspace can independently subscribe to the same event. An app in another workspace cannot receive it.

“Workspace-wide” defines the subscription scope; it does not make the content visible to every member/app. Subscription and permission are separate requirements. There is no wildcard opt-in to sensitive email content.

A proposed SDK shape is:

```typescript
eventTriggerSettings: {
  on: 'workspaceEvent',
  eventName: 'email.observed',
}
```

This is a **new proposed contract**, not an existing SDK option. The current shared trigger union supports only `recordEvent` and `appEvent` [S1]. Keep those contracts intact. Do not use the deprecated database-event settings as an undocumented back door, fabricate a record creation/update, or change native app-event ownership rules.

Initially expose only a small server-owned catalog:

- `email.observed`: an already-fetched/provider-observed or submitted/sent representation, with native associations available at save.
- `email.linked`: a later authoritative native association/file projection, without another content fetch.

These names are proposed. The backend is the authorized publisher; an app cannot forge platform email observations through `emitEvent`. Do not add a general user-defined workspace-event registry before another concrete use case exists.

## 2. Native behavior to reuse and the actual extension

The existing database-event path already provides the useful model: find matching functions across applications, group by application, verify active installation, filter readable events under each application's identity, then enqueue that application's jobs with its retry/fairness/resource settings [S2, S3].

Reuse those native facilities. Add a workspace-event subscription/matching/dispatch path with the same recipient-isolation model, while keeping the email envelope distinct from `ObjectRecordEvent`.

| Concern | Decision |
| --- | --- |
| User Gmail login, refresh tokens and provider access | Existing native connections; no second user authorization |
| Cross-app subscription and recipient identity | Follow native database-event fan-out pattern |
| Event subscription in an app definition | Extend the SDK/shared trigger union and manifest sync explicitly |
| Record/field/row/channel access | Reuse existing permission services through an email-specific policy |
| Logic-function execution, retries, job scope, quotas | Reuse native queue/execution infrastructure |
| Workspace email publication/catalog | New focused platform extension |
| Permanent email storage, parsing, deduplication and processing | Consumer app/external service responsibility |
| Webhook configuration/signing | Native facilities if a webhook adapter is selected later |
| Workflow trigger changes for raw content | Deferred |

This is more than adding one `emit` call: the subscription contract, persistence/manifest round trip, dispatch, permission policy and capture points must agree. It still avoids a raw-content standard object and its field/index/view/layout/seed/read-masker changes.

## 3. Permissions and isolation

Every delivery uses the **recipient application's** effective permissions. It does not inherit the provider connection owner's personal access, the producer's system context, an administrator's session, or another recipient app's role.

For raw provider content, require readable native message content and full visibility of the actual source channel/association. A visible copy in a different mailbox is not permission to expose this mailbox's private headers. Apply row/field restrictions to the real native message/file records; an opaque nested provider JSON object is not automatically protected by database field masking.

Use the existing native permission rules as the baseline. Do not introduce a parallel owner-grant UI or silently override private-message sharing. If native sharing/role rules do not grant full content, do not send that content. References/file descriptors must follow their own native access rules.

Evaluate per-recipient access before enqueue. Before execution, confirm the recipient installation and authorization are still valid for the sensitive delivery. Revocation, uninstall, subscription removal and workspace mismatch stop subsequent delivery. Already executed consumer work cannot be retracted.

Example: an archive app and a classifier app can both subscribe to `email.observed`. Each receives only the observations its own permissions allow. A third app with no message-content access receives no raw email, even if it declares the same subscription.

## 4. Capture the data already available

### Sync

The Gmail driver already retains the provider response before normalization [S4]. Carry that original response through the save operation as transient capture data. After native message, association, participant, folder and attachment writes, assemble the observation with the resulting IDs [S5].

Do not fetch the message again to construct the event, deliver it to a recipient, retry a consumer, or add native links. Move semantic-snapshot/MIME interpretation out of Twenty rather than preserve the current custom builder in a new location.

Only messages passing normal native import policy/parser validation are included. V1 does not scan an entire mailbox independently of Twenty, and does not claim capture of every rejected/excluded message.

### Send

Reuse the exact MIME bytes already composed for the send and the actual provider acknowledgement. Carry them through native sent-message persistence, then publish a sent observation with native IDs. Keep the current provider-correct native Message-ID behavior through the existing metadata/header read when removing the custom full snapshot read [S6]. No export-only full-message read is added.

`source: send_accepted` means a witnessed provider acknowledgement, not recipient delivery. OUTGOING direction or a historical SENT label during sync is not a fresh send event.

The initial contract covers successful native persistence. Provider acceptance can precede native persistence, so a crash/failure in that interval may lose the submitted representation. Normal sync may later capture the provider copy; exact submission recovery is not guaranteed. The event subsystem never resends email to repair capture.

## 5. Event envelope and reconciliation

Keep provider data separate from native context. A proposed envelope contains event/schema version, stable event/observation IDs, source workspace, capture time, source kind, connected-account/channel identity, actual provider IDs/history revision, native bindings, representation/completeness, and authorized file references.

Content variants are `gmail_message_json`, `submitted_mime`, and migration-only `legacy_semantic_snapshot`. Submitted MIME records send input; provider JSON records what Gmail returned. Neither is relabeled as the other.

Use these distinct identities:

| Identity | Purpose |
| --- | --- |
| `(workspaceId, connectedAccountId, provider, actualProviderMessageId)` | One provider mailbox occurrence |
| `(workspaceId, messageChannelMessageAssociationId)` | Native binding |
| Observation ID + representation/digest | One captured content observation |
| Event ID + recipient app/function identity | Idempotent recipient delivery |

Sent-first and sync-first must produce the same logical result: one mailbox occurrence with both representations when available. Different mailboxes remain separate even if native Twenty dedupe uses one shared message or identical Message-ID headers. Missing provider IDs remain missing; native fallback header IDs are not Gmail IDs.

Use numeric Gmail history IDs within one mailbox to order comparable provider state. Preserve older immutable evidence without allowing it to overwrite newer state. Native link revisions are separate. Missing partial fields do not revoke richer data; authoritative empty projections/tombstones can. Equal revisions with conflicting observations remain visible conflicts rather than last-arrival wins.

Draft replacements/sends can change provider IDs. Add a predecessor edge only when the source witnessed that draft send. Recreated connections are not automatically merged by email-address equality. Consumer side effects and external storage writes must be idempotent under repeated event delivery.

## 6. Payload size, temporary storage and delivery guarantees

The **32,768-byte limit belongs to native app-owned `APP_EVENT` occurrences**. It is not automatically a limit for this proposed workspace-event contract. We are not routing through that API or raising its global limit.

The new contract must still respect actual queue memory, serialization, job-retention and executor limits. Decide and test a bounded raw-email payload size before implementation. For the supported size, pass the already-captured data directly; if larger observations need a reference, it must resolve to the saved original capture, not another Gmail fetch. Do not pretend a captured-email retrieval API already exists.

Native queues already persist job data and retry eligible failed execution after enqueue. Their payload retention/encryption behavior is not an automatic encrypted, fixed-expiry email buffer. Raw data in queue jobs, logs and function results must be accounted for; handler code must not log or return full email unnecessarily. Workflow delivery of this raw payload is deferred, avoiding workflow-run body retention in the initial scope.

There are two separate decisions:

1. **Payload staging:** where an oversized or asynchronously consumed original capture is temporarily retained, with bounded access/retention/encryption.
2. **Publication durability:** whether native after-commit publication semantics are sufficient, or whether save and pending-event capture must commit atomically.

The minimal baseline is native after-commit publication plus native queued logic-function execution. A process can still die after the message commits but before the event reaches the queue. That gap must be documented; native consumer retries do not repair an event never enqueued.

An encrypted transactional outbox is an optional stronger design: commit the native rows and original pending capture in the same database transaction, then dispatch later and delete on handoff/expiry. It adds a transport table, migration, dispatcher, retention and operational work. Temporary buffering was accepted; that does not itself select this stronger guarantee. If chosen later, it must identify a workspace observation and recipient handoffs, not be keyed exclusively to a webhook.

Neither option makes Gmail send and PostgreSQL atomic or guarantees exactly-once external effects. No automatic provider refetch or resend is introduced to conceal a gap.

## 7. Files and later native links

Include file/attachment IDs, status, filename, size/MIME type, available origin/part references and hashes only when actually known. Do not export storage credentials, filesystem paths, whole credential-bearing entities, or expiring URLs as permanent storage identities.

Incoming native REMOTE files usually have no stored bytes. Some filtered/inline/calendar parts have no native file. A provider body backed only by an attachment ID remains unresolved, not empty or archived. Sent MIME already contains the submitted attachment bytes, even when native file upload later fails.

Push what was actually fetched and describe missing data. Native REMOTE downloads can re-read Gmail before downloading a part [S7]; optional downstream downloads therefore have a different efficiency contract from event capture. No generic Gmail proxy or custom attachment-capability endpoint is included now.

Some person/contact/target matching occurs after the initial save [S5]. `email.linked` can carry a current authoritative native projection derived from existing native events/queries, without resending content or fetching Gmail. Removing one native binding does not delete another mailbox occurrence. Native cleanup, disconnect, draft supersession and confirmed provider deletion must not be conflated. Native history reduction is not a complete provider changefeed.

Permanent archive retention/purge is owned by consumers. Stopping an app or subscription stops later delivery; it cannot erase content a consumer already accepted.

## 8. Webhooks and workflows

**Webhooks remain optional.** If selected later, an adapter can consume the same platform observation and reuse native workspace webhook URL/role/secret/signing, with explicit subscription and permission checks. No duplicate destination table/settings page/signing protocol is needed. Existing wildcard/CRUD subscribers must not silently receive raw email.

A logic-function consumer may instead handle external URL/service authentication using its supported app configuration/connection facilities. The messaging producer does not need to know that external destination, and external credentials do not replace users' native Google connections.

**Workflow raw-content support is deferred.** Do not add a workspace-email workflow trigger, change workflow manifests, insert raw content into workflow history, or add a workflow-specific retention system in this implementation. A later metadata-only notification or workflow orchestration decision is separate.

## 9. Implementation reach and acceptance

Reuse the database-event architecture, not its record-mutation semantics. Expected implementation reach is:

- Shared/SDK workspace-event subscription discriminator, validation and exports.
- Logic-function manifest sync/storage/metadata round trip for that subscription; use an explicit representation and required generated migration rather than hiding it in app-owned/legacy record-event settings.
- A focused server-owned workspace-event catalog, matcher and per-app authorization/dispatch path.
- Existing Gmail fetch/send capture and the common native save point, plus transient capture types.
- Native logic-function queues, installation checks, retry/job identity and quota/fairness facilities.
- Only the staging/outbox facilities selected by the still-open payload/durability decisions.

Do not add a new generic broker, user-defined event platform, app-owned event bridge, raw-content standard object, duplicate auth/configuration system, or raw workflow support.

Verify at real boundaries: two independent apps can subscribe; same-app ownership is not required; workspace isolation; denied/revoked content access; no wildcard opt-in; native manifest round trip; no additional provider message fetch; sent/sync/draft reconciliation; native failure-handler/retry behavior; uninstall/removal; payload/retention limits; and any chosen capture-to-enqueue guarantee.

Pilot with native consumer apps before changing the existing raw-content writer. Optional legacy backfill uses stored rows only and labels their representation honestly. Retire the raw standard object separately after receipt/retention decisions and supported upgrade-path checks. Preserve committed historical upgrade-command behavior [S8].

## 10. Decisions still open

The event scope and consumer direction are now clear: platform-owned workspace events, permission-checked installed apps, logic functions first. Remaining decisions are the raw payload bound/staging mechanism, publication durability guarantee, and whether an additional native webhook adapter is needed. Workflow raw-content delivery is deferred, not one of the initial choices.

No runtime code was changed for this proposal. Source inspection does not prove production queue capacity, live permissions or delivery behavior; those need the focused implementation checks above.

## Source anchors

- [S1 — current shared trigger union contains record/app events only](../../packages/twenty-shared/src/application/eventTriggerManifestSettingsType.ts#L4), [logic-function manifest field](../../packages/twenty-shared/src/application/logicFunctionManifestType.ts#L16).
- [S2 — native cross-app database-event listener matching](../../packages/twenty-server/src/engine/core-modules/logic-function/logic-function-trigger/triggers/database-event/utils/find-logic-functions-triggered-by-event-name.ts#L19).
- [S3 — per-app permissions, installation checks and queued execution](../../packages/twenty-server/src/engine/core-modules/logic-function/logic-function-trigger/triggers/database-event/call-database-event-trigger-jobs.job.ts#L53).
- [S4 — original Gmail response retained before normalization](../../packages/twenty-server/src/modules/messaging/message-import-manager/drivers/gmail/services/gmail-get-messages.service.ts#L53).
- [S5 — native save transaction and subsequent matching](../../packages/twenty-server/src/modules/messaging/message-import-manager/services/messaging-save-messages-and-enqueue-contact-creation.service.ts#L97).
- [S6 — native Gmail send/composition and post-send details](../../packages/twenty-server/src/modules/messaging/message-outbound-manager/drivers/gmail/services/gmail-message-outbound.service.ts#L29).
- [S7 — native REMOTE Gmail attachment download](../../packages/twenty-server/src/modules/messaging/message-import-manager/drivers/gmail/services/gmail-fetch-message-attachment.service.ts#L20).
- [S8 — upgrade-command requirements](../../packages/twenty-server/docs/UPGRADE_COMMANDS.md).
- [Native internal workspace emitter](../../packages/twenty-server/src/engine/workspace-event-emitter/workspace-event-emitter.ts#L45) exists, but does not itself provide the proposed public workspace-event subscription.

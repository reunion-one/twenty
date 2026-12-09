# Workspace email events: research

Date: 2026-12-09. Branch `upgrade/2.66` before it was rewritten (HEAD `9c150e60d1f`, with the old feature as `feb43e8132b`; production runs it as `fef3d64980a` on `staging`). Source inspection, git history and Google's published Gmail API docs only. No tests, no running app, no provider calls.

Paths below are relative to `packages/twenty-server/src/` unless they start with `packages/`. Line numbers are for the current working tree.

Question: can the custom `messageRawContent` feature be replaced by an event that Twenty publishes after it saves a synced or sent email, which any installed app with the right permissions can subscribe to? The answer must respect these decisions: no second Gmail login, no second Gmail fetch of a message, storage outside Twenty.

## Summary

1. **The custom feature is one commit, `feb43e8132b`: 66 files, +6,684 / -937 lines.** It adds 30 files and edits 36 upstream files. Most of the size is the standard object (fields, views, page layout, seeds, snapshots, upgrade command, read handler), not the capture. (§1)
2. **Twenty already publishes `message.created` and `messageChannelMessageAssociation.created` after commit**, with per-app permission filtering, to app logic functions. Only the raw provider payload is missing. (§2, §5)
3. **No existing trigger lets an app subscribe to a non-record event, except the deprecated legacy form** `databaseEventTriggerSettings: { eventName }`. For logic functions it accepts any non-empty name, the server stores it unchanged, and no native dispatcher can match a name like `email.observed`. A new trigger kind with its own column would touch shared types, the SDK, both manifest converters, the entity (new jsonb column and migration) and validators. Stored in the existing `databaseEventTriggerSettings` column and added only to the logic-function manifest type, it needs 2 new shared files and 4 small edits (see the proposal, §4). (§2)
4. **App events (`appEvent`) cannot carry raw email.** Every occurrence is capped at 32,768 bytes, and app events also fan out to agents and workspace workflows, which persist the payload. (§2)
5. **Sync already fetches the full Gmail message.** `messages.get` with no format returns `full` by default. Upstream discards that response after parsing; the fork added a map to keep it. (§4)
6. **Sent mail must be captured at send time.** Sync skips any Gmail ID whose association already exists, so a message saved by the send path is never fetched again. The send path already holds the exact RFC 822 bytes (`messageBuffer`) upstream. (§4)
7. **The fork changed upstream's post-send read** from `format: 'metadata'` (Message-ID only) to `format: 'full'`. Reverting restores the cheap read. (§4)
8. **The fork drops a synced message from import when building its snapshot fails**, and makes extra `messages.attachments.get` calls for inline body parts. Both go away with the snapshot. (§4)
9. **An app acting alone sees full message content only through `SHARE_EVERYTHING` channels** or channels whose connected account it created. **An app acting as the mailbox owner** (delegated token) sees the owner's private mailbox in full, limited by the app's role. (§3, §3.1)
10. **Queue jobs can hold up to 20 MiB by default.** Gmail `full` responses carry body parts inline and reference attachments by ID, so one email per job fits in almost all cases. (§6)
11. **Delivery is not durable across long outages.** App retries are capped at 3 with backoff from 1 second. Webhooks never retry HTTP failures. Publishing after commit has a crash window, the same one every native database event has. (§5, §7)
12. **Production (2.59) already has the object and data**, and 2.66 is not deployed yet. Removing the feature needs a 2-66 workspace command that deletes the object, or the fresh-install path. (§8)

## 1. Size of the custom feature

`git show --stat feb43e8132b`: 66 files, 6,684 insertions, 937 deletions. 30 added, 36 modified. It is an ancestor of HEAD, and no later commit touches the messaging or record-read-permission folders.

| Area | Added files | Upstream files edited |
| --- | --- | --- |
| Standard object metadata (object, fields, indexes, views, view fields, view field groups, page layout, icons, search fields, universal IDs in `twenty-shared`) | 9 | 18, plus 3 snapshot files |
| Read permission handler for the object | 2 (handler, spec) | 2 (constant, module) |
| Dev seeds | 2 | 1 |
| 2-66 workspace command that adds the object | 2 (command, spec) | 1 (module) |
| Capture and persistence (snapshot builder, base64 decoder, raw-content service, types) | 8 | 7 (`gmail-get-messages`, `gmail-message-outbound`, save orchestrator, import module, `message.type.ts`, `send-message-result.type.ts`, `format-sent-message.util.ts` and its spec) |
| Integration spec | 1 | 0 |
| Docs | 2 (`FEATURE.md`, `PLAN.md`) | 0 |
| Dependency | 0 | `package.json` (`libmime`, plus `test:custom` scripts other features use), `yarn.lock` |

`libmime` is used only by `build-gmail-email-snapshot.util.ts`.

## 2. How events reach app logic functions today

**Emission.** `WorkspaceEventEmitter.emitDatabaseBatchEvent` builds `{ name: '<object>.<action>', workspaceId, objectMetadata, events }` and calls Nest's in-process `EventEmitter2.emit` (`engine/workspace-event-emitter/workspace-event-emitter.ts:48`). `emitCustomBatchEvent` sends `{ name, workspaceId, events }` for names shaped `x_y` (`workspace-event-emitter.ts:86`, `types/custom-event-name.type.ts`). Every `@OnCustomBatchEvent` listener is core code (billing, telemetry, cleaners). None reaches apps.

**Fan-out.** `EntityEventsToDbListener.handleEvent` sends each database batch to the SSE publisher, webhooks, logic functions, agents, timeline activity and the audit log (`engine/api/graphql/workspace-query-runner/listeners/entity-events-to-db.listener.ts:95`, `:126`). For logic functions it enqueues `CallDatabaseEventTriggerJobsJob` when any function matches (`:193`).

**Matching.** A function matches when its stored `databaseEventTriggerSettings.eventName` is one of `object.action`, `*.action`, `object.*`, `*.*` for the emitted name (`engine/workspace-event-emitter/utils/compute-trigger-event-names-matching-event.util.ts:3-13`, `.../database-event/utils/find-logic-functions-triggered-by-event-name.ts:6`). `parseEventNameOrThrow` throws unless the action is a database action (`engine/workspace-event-emitter/utils/parse-event-name.ts:8`). Every caller of it parses an emitted event's name; none parses a stored trigger name.

**Per-app dispatch.** `CallDatabaseEventTriggerJobsJob.handle` groups matching functions by application, skips inactive installs (`findActiveFlatApplicationById`, `.../call-database-event-trigger-jobs.job.ts:88`), filters the batch with `RecordEventPermissionsReadService.filterReadableEvents` under `{ type: 'application', workspace, application }` (`:99`), throttles per app, then `bulkAdd`s `LogicFunctionTriggerJob` with the function's retry limit and `LOGIC_FUNCTION_QUEUE_RETRY_BACKOFF` (`:196`).

**Permission filter.** `filterReadableEvents` resolves the app's role, drops events whose record the app cannot read, removes unreadable fields, then runs the custom read handlers (`engine/permissions/record-event-permissions-read.service.ts:54-122`, handlers at `:112`).

**How a function declares a trigger.**

- `twenty-shared` `EventTriggerManifestSettings` is `RecordEventTriggerManifestSettings | AppEventTriggerManifestSettings` (`packages/twenty-shared/src/application/eventTriggerManifestSettingsType.ts:4`). `recordEvent` needs a known `objectUniversalIdentifier` or none (meaning `*`), plus a database action (`packages/twenty-shared/src/application/recordEventTriggerManifestSettingsType.ts`).
- The deprecated `databaseEventTriggerSettings: { eventName }` is still in `LogicFunctionManifest` (`packages/twenty-shared/src/application/logicFunctionManifestType.ts:18`). For logic functions the SDK only checks that `eventName` is a non-empty string; there is no pattern check (`packages/twenty-sdk/src/sdk/define/logic-functions/define-logic-function.ts:110-119`, `.../common/utils/get-database-event-trigger-settings-errors.ts`). The block is marked `TODO: remove with the legacy databaseEventTriggerSettings / DATABASE_EVENT manifest form`.
- The server keeps a legacy `eventName` as given when there is no condition (`engine/core-modules/application/application-manifest/utils/resolve-database-event-trigger-manifest-settings-or-throw.util.ts:107-117`). It stores it in the `databaseEventTriggerSettings` jsonb column (`engine/metadata-modules/logic-function/logic-function.entity.ts:105`) and prints it back unchanged for export (`.../converters/from-flat-logic-function-to-logic-function-manifest.util.ts:43`).
- App events have their own column, `appEventTriggerSettings` (`logic-function.entity.ts:124`), added in 2.66 with an instance command (`database/commands/upgrade-version-command/2-66/2-66-instance-command-fast-1796070784495-add-app-event-trigger-settings-to-logic-function.ts`). A third trigger kind would follow the same pattern: shared type and guard, SDK validation, both manifest converters, flat builders, entity column and migration, validator.

**Inference.** A logic function stored with `databaseEventTriggerSettings: { eventName: 'email.observed' }` is never matched by native code, because no emitted database event has action `observed`. Fork code can select exactly those functions by comparing names exactly, so wildcard (`*.*`) functions never receive raw email.

**App events are ruled out.** `ApplicationEventEmitterService.emit` rejects any occurrence over `EVENT_LIMITS.MAX_PAYLOAD_BYTES` = 32,768 bytes (`engine/metadata-modules/event-metadata/services/application-event-emitter.service.ts:82`, `packages/twenty-shared/src/application/constants/EventLimits.ts`). It also sends to agents and workflows (`:94-102`). Logic-function matching requires the emitting app's own event (`.../app-event/utils/find-logic-functions-triggered-by-app-event.util.ts`). The user also rejected app-owned events as the direction.

## 3. Permissions for an app recipient

`MessageReadCustomPermissionHandlerService` (`engine/permissions/record-read-custom-permissions/handlers/message/message-read-custom-permission-handler.service.ts`):

- For a user auth context it returns at once, because the user's role already enforces channel visibility (`:41`, `engine/permissions/channel-visibility/utils/is-channel-visibility-enforced-by-individual-role.util.ts`).
- For any other caller it masks `text` and `attachments`, and `subject` unless the channel is `SUBJECT`. A message counts as fully visible when **any** of its channels is `SHARE_EVERYTHING` or owned by the viewer (`:156`).
- An application owns a channel only when the channel's connected account has that `applicationId`. Email connections carry none (`:185-189`).

Consequences, by inference:

- An app receives full email content only from `SHARE_EVERYTHING` channels, unless it created the connection itself.
- The handler judges the message, not the mailbox. If mailbox A is private and mailbox B is shared, an app can read the message text through B. A raw payload is per-mailbox (its own headers and labels), so a raw event should check the **source** channel's visibility itself.
- The custom handlers run in the API query runner and in `filterReadableEvents`, not in plain ORM repository reads (`RecordReadCustomPermissionsService` users: `engine/api/common/common-query-runners/common-base-query-runner.service.ts`, `engine/permissions/record-event-permissions-read.service.ts`). A plain ORM read as the app enforces object permissions (it throws on deny, `engine/twenty-orm/repository/workspace-repository.ts:2484`) and row filtering. I did not confirm field-level masking there.
- Reusable pieces: `buildApplicationAuthContext` (`engine/core-modules/auth/utils/build-application-auth-context.util.ts`), the read-as-app pattern (`engine/workspace-event-emitter/services/database-event-trigger-condition.service.ts:185-195`), and `filterReadableEvents`.

### 3.1 An app acting as a user (delegated access)

Correction to the section above: "an app sees full content only through shared channels" holds for an app acting **alone**, not for an app acting as a user.

- **Two tokens.** A logic function whose job carries `userId` and `userWorkspaceId` gets two tokens. The default one is delegated: the app acting as that user. `runAs: 'application'` selects the app-only one (`engine/core-modules/logic-function/logic-function-executor/logic-function-executor.service.ts:609-628`, `:690-700`). Database-event jobs carry the user who made the change (`.../database-event/utils/transform-event-batch-to-event-payloads.ts:99-104`).
- **A delegated token becomes a user auth context.** It resolves to `type: 'user'` with `application` set (`engine/core-modules/auth/utils/build-workspace-auth-context-from-request.util.ts`, `engine/core-modules/auth/types/workspace-auth-context.type.ts:27-38`). The token is checked against a per-user app authorization only when it carries an `applicationAuthorizationId` (`application-authorization.service.ts:207-224`).
- **For a user context, channel visibility comes from the member's individual role.** The message read handler returns early (`message-read-custom-permission-handler.service.ts:41`, `is-channel-visibility-enforced-by-individual-role.util.ts`). Each member's individual role gets row rules from `ChannelVisibilityRuleSyncService`, which treats the member's **own** channels as `SHARE_EVERYTHING` whatever their visibility (`engine/permissions/channel-visibility/utils/build-channel-visibility-object-records-permissions.util.ts`, `isOwnedByHolder`). So a mailbox owner reads their own private mailbox in full.
- **The app's role limits the user.** For a user principal, the application's role is added as a limiting role unless the member already holds it, so access is what both allow (`engine/permissions/internal/principal/utils/get-permissions-principals-limiting-role-ids.util.ts`).
- **The native dispatcher filters as the app alone.** `CallDatabaseEventTriggerJobsJob` filters every batch with `{ type: 'application' }`, even when the event has a user (`call-database-event-trigger-jobs.job.ts:99`). That is where the "shared channels only" rule comes from. A new publisher isn't bound by it.
- **Sync has no user.** Sync saves under `buildSystemAuthContext` (`messaging-save-messages-and-enqueue-contact-creation.service.ts:81`), so native `message.created` triggers on synced mail carry no user.

Inference: an event published with the mailbox owner as the acting user, and filtered under that delegated context, reaches private mailboxes. The owner sees their own mail in full, and the app's role still has to allow reading `message` and its `text`.

## 4. Where the data already exists

**Sync (Gmail).** `fetchMessages` calls `users.messages.get({ userId: 'me', id })` (`modules/messaging/message-import-manager/drivers/gmail/services/gmail-get-messages.service.ts:207`). Gmail's discovery document gives `format` a default of `full` (https://gmail.googleapis.com/$discovery/rest?version=v1). `full` "Returns the full email message data with body content parsed in the `payload` field" (https://developers.google.com/workspace/gmail/api/reference/rest/v1/Format). A `MessagePartBody` carries its bytes in `data`. When `attachmentId` is present, the bytes are fetched separately with `messages.attachments.get` (https://developers.google.com/workspace/gmail/api/reference/rest/v1/users.messages.attachments).

Upstream parses `data` and drops it. The fork added `gmailMessagesById` to keep it (`:228`), and `attachRawContent` to build the snapshot (`:54`). When building fails, `attachRawContent` reports the error and **drops the message from the import** (diff of `feb43e8132b`, `attachRawContent` catch branch). The snapshot builder also calls `messages.attachments.get` for inline body parts (`.../gmail/utils/build-gmail-message-raw-content.util.ts:32`).

**Send (Gmail).** `composeGmailMessage` builds `messageBuffer` with MailComposer and `keepBcc = true` (`modules/messaging/message-outbound-manager/drivers/gmail/services/gmail-message-outbound.service.ts:248-253`). This is upstream code. After `messages.send`, upstream read only the Message-ID: `messages.get({ format: 'metadata', metadataHeaders: ['Message-ID'] })`. The fork replaced it with `format: 'full'` to build the snapshot (`:77`, diff of `feb43e8132b`).

**One shared save point.** Sync (`modules/messaging/message-import-manager/services/messaging-messages-import.service.ts:203`), sent persistence (`modules/messaging/message-outbound-manager/services/sent-message-persistence.service.ts:83`), inbound email and app message ingestion all call `saveMessagesAndEnqueueContactCreation`. It runs one workspace transaction (`.../services/messaging-save-messages-and-enqueue-contact-creation.service.ts:98`) and returns message, association and thread ID maps. The fork's raw-content write is one call inside that transaction (`:291`). The fork already passes raw content from send to save through `SendMessageResult.rawContent`, `formatSentMessage` and `MessageWithParticipants.rawContent`.

**Attachments and row references.** Attachment rows are written inside the save transaction, before commit (`messaging-save-messages-and-enqueue-contact-creation.service.ts:239`, `:260`). A synced Gmail attachment is a remote file whose `remoteOrigin` is `{ originType: MESSAGE, originId: <association id>, originKey: <Gmail partId> }` (`modules/messaging/message-import-manager/services/messaging-message-attachment.service.ts:140-144`, `drivers/gmail/utils/get-attachment-data.util.ts:45`). `remoteOrigin` lives on the core `file` entity and appears in no DTO or resolver, so apps can't read it through the API. The fork stores `messageId`, `messageChannelMessageAssociationId` and a `twentyAttachments` list (`partPath`, `mimePartId`, `attachmentId`, `fileId`, `match`). It matches synced files by `partId` and sent files by `filename === label` (`messaging-message-raw-content.service.ts:174-363`).

**Gmail assigns the sent Message-ID.** Upstream's post-send read is named `getGmailAssignedHeaderMessageId` and exists to learn the `Message-ID` Gmail put on the sent message. So the MIME Twenty composed doesn't carry the header recipients received.

**Sent mail is not fetched again by sync.** List fetch skips Gmail IDs whose association already exists in the channel (`modules/messaging/message-import-manager/services/messaging-message-list-fetch.service.ts:182-187`). The only exception is IDs removed from a folder, which are fetched again. If sent persistence fails, sync later imports the provider copy as a normal message.

**Other providers.** IMAP fetches the full raw `source` (`modules/messaging/message-import-manager/drivers/imap/services/imap-message-parser.service.ts:52`). Microsoft fetches selected JSON fields through Graph `$batch` (`.../microsoft/services/microsoft-fetch-by-batch.service.ts:56`), not MIME.

## 5. Commit timing

`WorkspaceDataSource.transaction` wraps `emitDatabaseBatchEvent` so it runs in `afterCommit` callbacks (`engine/twenty-orm/datasource/workspace-data-source.ts:91-103`). `WorkspaceTransactionScope` exposes `afterCommit` (`engine/twenty-orm/types/workspace-transaction-scope.type.ts:24`). Message and association inserts in the messaging save emit database events (`modules/messaging/message-import-manager/services/messaging-message.service.ts:338`, `:370`); only folder associations and draft-participant deletes skip emission (`messaging-save-messages-and-enqueue-contact-creation.service.ts:158`, `messaging-message-folder-association.service.ts:78`).

Inference: code that runs after `executeTransactionInWorkspaceContext` returns is already after commit. A process crash between commit and enqueue loses the event. That gap is the same for every native database event, webhook and logic-function trigger.

## 6. Payload size and retention

- Maximum job size: `JOB_QUEUE_MAX_JOB_SIZE_BYTES` = 20,971,520 (`engine/core-modules/twenty-config/config-variables.ts:1702`). Larger jobs are refused with `JOB_TOO_LARGE` (`engine/core-modules/message-queue/drivers/memory/job-size-limiter.ts:57`). The native dispatcher logs refused enqueues and moves on (`call-database-event-trigger-jobs.job.ts:206-224`).
- Retention: completed jobs 4 h or 1,000; failed jobs 7 days or 1,000 (`engine/core-modules/message-queue/constants/queue-retention.constants.ts`). Completed jobs above the size limit have their data replaced by a hash (`engine/core-modules/message-queue/drivers/bullmq.driver.ts:978`). Waiting and retrying jobs keep their data in Redis.
- Logic-function driver: `LOCAL` in development, `DISABLED` by default elsewhere (`config-variables.ts:795-798`), so production sets it explicitly. The Lambda driver caps HTTP-egress invoke payloads at 5,500,000 bytes (`engine/core-modules/logic-function/logic-function-drivers/drivers/lambda/constants/lambda-driver.constant.ts:70`). I found no size cap in the local driver; not verified at runtime.
- Inference: one email per job fits the 20 MiB limit in nearly all cases, because Gmail `full` references attachments by ID. A single huge HTML body could exceed it. Production's Redis memory and real message sizes were not measured.

## 7. Delivery and retries

- Logic functions: app retries happen only when the function throws the named retryable error, and are capped at `min(3, queue attempts left)` (`engine/core-modules/logic-function/logic-function-trigger/logic-function-job-runner.service.ts:74-79`, `.../logic-function-executor/utils/is-logic-function-retry-scheduled.util.ts`, `.../constants/logic-function-application-retry-limit.constant.ts`). Backoff is exponential from 1 s with jitter 0.5 (`.../constants/logic-function-queue-retry-backoff.constant.ts`). A function can declare `jobFailureHandlerName` to run when retries run out.
- Webhooks: `CallWebhookJob` signs with HMAC-SHA256 over `timestamp:JSON` (`engine/metadata-modules/webhook/jobs/call-webhook.job.ts:38-47`), posts with a 5 s timeout (`:117`) and catches every error into a failed response (`:141`). It never retries an HTTP failure. Webhooks only receive record event batches (`entity-events-to-db.listener.ts:164-190`). Some event names are excluded from wildcard matching (`engine/metadata-modules/webhook/utils/find-webhooks-matching-event-name.util.ts:15`).
- Inference: an external outage longer than a few seconds loses events delivered through a logic function. Nothing in Twenty replays a failed job. The consumer's first step must be a fast, durable write.

## 8. Removing the object

- Production runs the 2.59 staging build, which includes the raw-content commit `fef3d64980a`. The 2.66 port is not deployed: T9 (live check) and T10 (rehearsal on a production dump) are open (`custom-features/upgrade-2-66/PROGRESS.md`).
- The fork's 2-66 command adds the object, its two relation fields (`message.messageRawContents`, `messageChannelMessageAssociation.messageRawContents`), indexes, views, view fields, view field groups and page layout to workspaces that lack it (`database/commands/upgrade-version-command/2-66/2-66-workspace-command-1796376981115-add-message-raw-content-object.command.ts`). A removal command would delete the same set through the same `WorkspaceMigrationValidateBuildAndRunService`.
- There is no upstream example of removing a standard object from existing workspaces, and this did not check what upgrade does with a standard object whose definition is gone. An explicit delete command avoids depending on that.
- The upgrade plan's fresh-install path applies if production has no real data (`custom-features/upgrade-2-66/PLAN.md`, "Fresh-install path").

## 9. Not verified

- Field-level masking on plain ORM reads by an app role.
- Runtime behavior of the legacy `eventName` form in the Settings UI (display only).
- Whether upgrade tolerates a standard object whose definition was removed.
- How often Gmail externalizes body parts (not attachments) in `full` responses.
- Real message sizes and Redis memory in production.

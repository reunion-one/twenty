# Workspace email events: plan

**Status:** implemented 2026-12-09 on `upgrade/2.66`, with the changes listed in [As built](#as-built); not checked live. Read [FEATURE.md](FEATURE.md) for the summary. Evidence and citations: [RESEARCH.md](RESEARCH.md).

## Goal

When Twenty saves an email from a mailbox, it tells subscribed apps, handing over the provider's response exactly as received, plus the IDs that tie it to Twenty's records. An app forwards the event to an external service, which stores and processes the raw email. Twenty stores nothing extra.

Constraints: no second Gmail login, no extra Gmail requests, no custom transformation of the provider data, storage outside Twenty, a workspace-wide event any permitted app can subscribe to, workflows deferred.

## The event

### What it describes

Twenty keeps one `message` per email in a workspace, however many mailboxes (`messageChannel`) saw it. The provider's data is per mailbox: Gmail IDs, labels and history belong to one mailbox's copy. So the event is **one mailbox's copy of one email, saved for the first time**: one event per new pair of `messageChannelId` and `messageId`.

It fires for:

- **Synced mail:** each new message a Gmail import saves.
- **Sent mail:** each message Twenty sends through Gmail. Sync never fetches a message the send path already saved, so the send path is the only place sent mail can be captured.

It doesn't fire for label changes, deletions or messages fetched again; see Not doing.

### Payload

The type lives in `twenty-shared`, next to the other trigger payload types, and the SDK re-exports it:

```ts
// twenty-shared/src/application/emailObservedPayloadType.ts
import { type gmail_v1 } from 'googleapis';

import { type ConnectedAccountProvider } from '@/types';

export type EmailObservedProviderResponse = {
  provider: ConnectedAccountProvider.GOOGLE;
  providerPayload: gmail_v1.Schema$Message;
};

export type EmailObservedPayload = EmailObservedProviderResponse & {
  name: 'email.observed';
  workspaceId: string;
  messageChannelId: string;
  handle: string;
  messageId: string;
  attachments: { fileId: string; providerPartId: string }[];
};
```

Each key is there because the app can't do without it:

- **`name`, `workspaceId`**: the envelope Twenty's own database-event payloads use. One external service usually serves every workspace the app is installed in, so it needs the workspace to partition storage.
- **`messageChannelId`, `handle`**: the mailbox this copy came from (and the argument to `mailboxAccessToken`), and its address. Message channels are metadata now. As the app, a function can't read a native mailbox through the API: the `connectedAccount` field only resolves `APP` and email-group channels for apps (`message-channel.resolver.ts:176-254`). As the owner (see "Publishing", step 6), `myMessageChannels` would work, but carrying the two values saves every handler that call. `messageChannelId` with `messageId` is the idempotency key. The owner isn't a key: the function runs as the owner and can ask the API who that is.
- **`messageId`**: Twenty's record for the email. The CRM context hangs off it in the API: thread, participants and their people and companies, and attachment records.
- **`provider`, `providerPayload`**: the provider's response body as received. `provider` uses Twenty's existing `ConnectedAccountProvider` values and is the type discriminant. For Gmail, the payload is the full `users.messages.get` body: `id`, `threadId`, `labelIds`, `snippet`, `historyId`, `internalDate`, `payload`, `sizeEstimate`. Only the HTTP envelope (status, headers, request config) is left out, since it says nothing about the email. `gmail_v1.Schema$Message` is the type `googleapis` (already a server dependency, 188.0.0) gives that body, so the server assigns it without a cast. `twenty-shared` adds `googleapis` as a dev dependency for this type-only import.
- **`attachments`**: which Gmail part became which Twenty file. The `full` payload names each attachment part but has only a Gmail `attachmentId` for its bytes, which an app can't use without Gmail access. Twenty already holds those bytes as a file. Reading the message's attachment records through the API gives each file's `fileId` and a signed download URL, but not its Gmail part. This list is that missing link, nothing more.

Left out, because the API or the payload already has them, or nothing needs them: the thread, connected account and association IDs; direction (`labelIds`, and the association's `direction`); the provider message and thread IDs (`id`, `threadId` in the payload); subject, participants and text.

Adding a provider later is one more union member. IMAP, for example, would be `{ provider: ConnectedAccountProvider.IMAP_SMTP_CALDAV; providerPayload: string }`, the raw `source` in base64 (the only encoding JSON needs). An app narrows on `provider` to get the right payload type.

## Querying the provider from a logic function

The event carries what Twenty already fetched. A function that needs more from Gmail (the whole thread, another format, a later state) should use the mailbox's existing connection, not a second one the app owns.

**Today no API hands out that connection's token,** whatever the caller:

- Native tokens are `@HideField` on `ConnectedAccountDTO` (`engine/metadata-modules/connected-account/dtos/connected-account.dto.ts:35-39`). `myConnectedAccounts` returns the public DTO without them, even to the mailbox owner.
- The app connection API (`appConnections`, the SDK's `listConnections` and `getConnection`) returns only `provider: APP` accounts the app's own connection provider created (`application-connections-list.service.ts:87-97`, `:140-147`).
- Running as the user doesn't help. This event's function runs as the mailbox owner (see "Publishing", step 6), but the owner can't read the token through the API either.

**Addition: one metadata query for apps, `mailboxAccessToken(messageChannelId: UUID!): String!`.**

- Gate: the caller is an application acting as the user who owns the mailbox's connected account. That's the delegated token this event's function already has. The check reuses `connectedAccountMetadataService.findByIdAndUserWorkspaceId`, as the `connectedAccount` field resolver does. A plain user session and an application acting alone are refused. The check is ownership, not visibility, so a private mailbox's token is returned to its owner's delegated context like any other.
- Body: the two calls `ApplicationConnectionsListService.decryptAccessToken` already makes (`:299-315`), `ConnectedAccountRefreshTokensService.resolveTokens` then `ConnectedAccountTokenEncryptionService.decrypt`. So the token comes back refreshed, from the one native connection.
- Size: one resolver method, one service method, its spec, and the regenerated metadata client.

```ts
handler: async (event: EmailObservedPayload) => {
  const { mailboxAccessToken } = await new MetadataApiClient().query({
    mailboxAccessToken: { __args: { messageChannelId: event.messageChannelId } },
  });

  const response = await fetch(
    `https://gmail.googleapis.com/gmail/v1/users/me/threads/${event.providerPayload.threadId}?format=metadata`,
    { headers: { Authorization: `Bearer ${mailboxAccessToken}` } },
  );
  // ...
},
```

The function can only call hosts the app declares: `defineApplication({ allowedOutboundHosts: ['gmail.googleapis.com'] })`, enforced by the executor's outbound host guard (`logic-function-drivers/constants/executor/outbound-host-guard.mjs`).

The token carries every scope Twenty requested for the mailbox: `gmail.readonly`, `gmail.send` and `gmail.compose` (`engine/core-modules/auth/utils/get-google-apis-oauth-scopes.ts`). If the app should only read, the alternative is a read-only proxy instead: Twenty makes the `GET` to `gmail.googleapis.com` itself and returns the response, and the token never leaves the server. That is slightly more code.

## Capture

Both Gmail paths already hold the response; it only has to reach the save step.

```ts
// modules/messaging/message-import-manager/types/message.type.ts
providerResponse?: EmailObservedProviderResponse;
```

- **Sync**, `gmail-get-messages.service.ts` `fetchMessages`: `users.messages.get` already returns the full message (the default format is `full`), and upstream drops `data` after parsing it. Set `providerResponse: { provider: ConnectedAccountProvider.GOOGLE, providerPayload: data }` on the parsed message. That's one line, with no extra request.
- **Send**, `gmail-message-outbound.service.ts` `sendMessage`: upstream already reads the sent message once, with `format: 'metadata'`, to learn the `Message-ID` Gmail assigned. Widen that read to `format: 'full'` and return `providerResponse` the same way. It's the same request, with a larger response. Gmail's stored copy is better than the MIME Twenty composed: it carries the `Message-ID` recipients actually got, it has the same shape as a synced message, and it includes `labelIds`, `internalDate` and `historyId`. Pass it through `SendMessageResult` and `formatSentMessage` to the save step. If the read fails, upstream already logs a warning and saves the message anyway; that message then has no event.

## Publishing

One new service, `EmailObservedEventService`, called once by `saveMessagesAndEnqueueContactCreation` after its transaction commits. That's the one save step that sync, send, inbound email and app ingestion all go through. The service's errors are logged and never fail the save.

It follows the native database-event dispatcher (`CallDatabaseEventTriggerJobsJob`) and reuses its parts:

1. Keep the messages that have a `providerResponse` and whose association was not already there. The message save returns `refetchedMessageChannelMessageAssociationIds` for the ones that were, so this is a filter, not a new query. Inbound email and app channels never set a `providerResponse`. If none are left, return.
2. From the workspace cache, select logic functions subscribed to `email.observed`, by exact name. If there are none, return, so nothing is spent without subscribers.
3. Group them by application and skip inactive installs (`findActiveFlatApplicationById`).
4. **Permission gate, as the mailbox owner:** `RecordEventPermissionsReadService.filterReadableEvents` on `message` events for these message IDs, under the owner's delegated context: a user auth context for `connectedAccount.userWorkspaceId`, with `application` set. Keep a message only if its `text` comes back unmasked. The owner's individual role treats their own mailboxes as fully shared, whatever the channel's visibility, so private mailboxes pass. The app's role is applied as a limit, so the app still needs read access to `message` and its `text`. This is the same context the function itself runs in (step 6). The native dispatcher filters as the app alone, which is why it only lets shared mailboxes through; see research §3.1.
5. **Attachments:** Twenty saves attachment rows in the same transaction, so they exist at this point. Load the message's attachment files and their core `file` rows. For each file whose `remoteOrigin.originId` is this mailbox copy, add `{ fileId, providerPartId: remoteOrigin.originKey }`. `remoteOrigin` is not exposed by any API, so only the server can add this.
6. Throttle with `ApplicationJobEnqueueThrottlerService`, then `bulkAdd` one `LogicFunctionTriggerJob` per message and function. Each job carries the mailbox owner's `userId` and `userWorkspaceId` (`connectedAccount.userWorkspaceId` and its user). The executor then issues a delegated token, the app acting as that user, which the function's default `CoreApiClient` and `MetadataApiClient` use, as native record triggers do for the user who made the change (`logic-function-executor.service.ts:609-628`). The owner is the natural actor: sync saves run under the system context (`buildSystemAuthContext`), so native `message.created` triggers on synced mail carry no user at all. `runAs: 'application'` still gives the app token. Jobs also use the function's `retryLimit` and `LOGIC_FUNCTION_QUEUE_RETRY_BACKOFF`. If the queue refuses a job (`MessageQueueException`, for example over 20 MiB), log it and skip it, as the native dispatcher does.

Publishing after commit means an app never gets an event for a message that was rolled back.

## Subscribing

A new trigger type, `workspaceEvent`:

```ts
export default defineLogicFunction({
  // ...
  eventTriggerSettings: { on: 'workspaceEvent', eventName: 'email.observed' },
  handler: async (event: EmailObservedPayload) => {
    // ...
  },
});
```

It's stored in the existing `databaseEventTriggerSettings` column as `{ eventName: 'email.observed' }`. That means no new column, migration or entity change. Native dispatch never matches it, because no database event has the action `observed`.

Edits:

- `twenty-shared/src/application/`: add `workspaceEventTriggerManifestSettingsType.ts` (`{ on: 'workspaceEvent'; eventName: 'email.observed' }`), an `isWorkspaceEventTriggerManifestSettings.ts` guard, and the payload type above. In `logicFunctionManifestType.ts`, widen `eventTriggerSettings` to `EventTriggerManifestSettings | WorkspaceEventTriggerManifestSettings`. Export the new types from `index.ts`.
- `twenty-sdk` `define-logic-function.ts`: one more branch that accepts `on: 'workspaceEvent'` with a known `eventName`, before the record-event check. Re-export `EmailObservedPayload` from `sdk/define/index.ts` and `sdk/logic-function/index.ts`, as `DatabaseEventPayload` is.
- Server `from-flat-logic-function-to-logic-function-manifest.util.ts`: print the `workspaceEvent` form when the stored `eventName` is `email.observed`.

Only the logic-function manifest type is widened, not the `EventTriggerManifestSettings` union agents share. Agents and workflows therefore stay out with no extra code. Installing needs no edit: `{ on, eventName }` passes through the legacy branch of `resolveDatabaseEventTriggerManifestSettingsOrThrow` and is stored as `{ eventName }`. A spec pins that.

The app's role needs read access to `message` and `attachment`. Its handler writes to the external service quickly, and throws the retryable error on a transient failure.

## Tests

- `EmailObservedEventService` (`@custom`):
  - a subscribed app with access gets one job per new mailbox copy, carrying the payload, the attachment links and the mailbox owner as the acting user;
  - a private mailbox is delivered, with the owner as the acting user;
  - an app whose role can't read `message` or its `text` gets no job;
  - a `*.*` subscriber gets no job;
  - no subscribers means no work.
- `mailboxAccessToken`: returns a token to an app acting as the mailbox owner, and refuses an app acting as another user, an app acting alone, and a plain user session.
- Trigger type: a manifest with `on: 'workspaceEvent'` is stored as `{ eventName: 'email.observed' }` and exported back in the same form, and the SDK rejects an unknown `eventName`.

## Not doing

- Label changes, deletions and messages fetched again.
- Matching sent and synced copies.
- Attachment bytes in the event, and links for files uploaded at send time (the app matches those by filename).
- Microsoft and IMAP.
- Webhooks, workflows and agents.
- An outbox.

## Known limits

- **Crash window:** a crash between commit and enqueue loses the event, as it does for every native database event.
- **External outages:** retries are capped at 3, with backoff from 1 second. An external outage longer than a few seconds loses events. Failed jobs stay in Redis for 7 days, and nothing replays them. A `jobFailureHandlerName` can record failures.
- **Size:** an email over 20 MiB of JSON is skipped and logged.
- **Large body parts:** a body part Gmail stores separately arrives as an `attachmentId` with no bytes.
- **Shared messages:** Twenty keeps the attachment files of the first mailbox that saved a message. Later mailboxes' events carry no attachment links; the first mailbox's event had them.
- **Failed read after send:** that sent message has no event.
- **Drafts:** a synced draft is published. If it's later sent from Gmail, Twenty refetches the same mailbox copy, so the sent version has no event.

## Replacing the current feature

1. `git revert feb43e8132b`, then restore the two `test:custom` scripts in `packages/twenty-server/package.json`, which other features use. That removes the `messageRawContent` object with its metadata, views, page layout, seeds and read handler, plus the snapshot builder, the add command and `libmime`.
2. Add one 2-66 workspace command, `remove-message-raw-content-object`, with a timestamp after every existing 2-66 command. It deletes the object, its two relation fields, indexes, views, view fields, view field groups and page layout through `WorkspaceMigrationValidateBuildAndRunService`, and skips workspaces without it. Existing rows are dropped, not exported. Add one `@custom` spec: it removes the object, and a second run is a no-op.

| | Old feature (`feb43e8132b`) | This plan |
| --- | --- | --- |
| Upstream files edited | 36 | about 12: two Gmail drivers, `message.type.ts`, `send-message-result.type.ts`, `format-sent-message.util.ts`, the save step, the import module, the 2-66 module, `logicFunctionManifestType.ts`, shared `index.ts`, SDK `define-logic-function.ts` and its two index files, the manifest export converter, the connected-account resolver and service, the generated metadata client |
| New files | 30 | about 8: the service and its spec, the trigger type, its guard, the payload type and the trigger spec, the removal command and its spec, the `mailboxAccessToken` spec |
| Stored in Twenty | a standard object per mailbox copy | nothing |
| Gmail requests | one extra full read after send, plus inline-part reads during sync | none added |
| New dependency | `libmime` | none |

## Decisions (2026-12-09)

1. **Subscription:** a new trigger type, `on: 'workspaceEvent'`, because the edits are small.
2. **Existing production rows:** dropped with the object, with no export and no data migration.
3. **Outages:** losing events while the external service is down for more than a few seconds is accepted for v1. No outbox.
4. **Payload:** the provider's response as received, typed per provider, with no custom transformation.
5. **Delivery and acting user:** each event runs as the mailbox owner, through the app. Private mailboxes are delivered; the app's role is the limit.

## As built

Where the implementation differs from the plan above:

- **Payload, for parity with the old `twentyAttachments`:** it adds `messageChannelMessageAssociationId`, and `attachments` lists every file of the message as `{ attachmentId, fileId, label, size, remoteOrigin }`. `remoteOrigin` is `{ messageChannelMessageAssociationId, providerPartId }` for imported files and null for files Twenty sent. So a later mailbox copy of a shared message still gets the first copy's files, and sent files can be matched by name and size. The "Shared messages" limit and the "links for files uploaded at send time" item no longer apply.
- **Install:** `compute-application-manifest-all-universal-flat-entity-maps.service.ts` maps the `workspaceEvent` form to `{ eventName }` explicitly instead of relying on the legacy branch.
- **`mailboxAccessToken`:** a `MailboxAccessTokenService` behind `application-message-channels.resolver.ts`, not the connected-account resolver. The metadata client is not regenerated yet.
- **Send:** `getSentGmailMessage` reads the sent message once with `format: 'full'`. Twenty's own logic still gets only `Message-ID` from it, as with upstream's `metadata` read, falling back to the composed buffer.
- **Refetches are published too.** Step 1 no longer drops copies whose association already existed: Twenty reports every save and the app dedupes on `messageChannelMessageAssociationId`. A resync therefore re-delivers every copy Twenty downloads again, and a synced draft later sent from Gmail gets a second event.
- **Payload off the save path:** the save step takes `providerResponse` off the messages before Twenty's save logic runs and keeps it only for the event.
- **Tests not written:** the install-side spec, the removal command spec, and a separate private-mailbox case (the owner-context test covers the delegated context).

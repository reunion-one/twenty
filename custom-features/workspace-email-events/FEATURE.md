# Workspace email events (`email.observed`)

**Status:** implemented on `upgrade/2.66`; covered by unit specs, not checked live. Read [PLAN.md](PLAN.md) for the decisions and [RESEARCH.md](RESEARCH.md) for the evidence.

**Evidence:** the `upgrade/2.66` source, compared with `twenty/v2.66.3`. Deployment state is not inferred from code.

## Native behavior

Logic functions subscribe to record events (`recordEvent`) and app events (`appEvent`) only. Gmail sync and send parse the provider response and drop it; nothing outside Twenty can get an email's raw form. Native tokens of a mailbox are never returned by any API.

This fork previously stored a snapshot of each Gmail message in a `messageRawContent` standard object (`fef3d64980a` on `staging`). That object is gone; this feature replaces it.

## Behavior

- A logic function subscribes with `eventTriggerSettings: { on: 'workspaceEvent', eventName: 'email.observed' }` and receives an `EmailObservedPayload` (from `twenty-sdk/define` or `twenty-sdk/logic-function`).
- One event each time Twenty saves a mailbox copy of an email from Gmail: on first import, on a refetch (folder move, resync) and on sends through Gmail. The same copy can arrive more than once, so apps dedupe on `messageChannelMessageAssociationId`. Not for label changes without a refetch, deletions, Microsoft or IMAP.
- Payload: `workspaceId`, `messageChannelId`, `handle`, `messageId`, `messageChannelMessageAssociationId`, `provider`, `providerPayload` (the untouched Gmail `users.messages.get` body, `format: 'full'`) and `attachments` (`attachmentId`, `fileId`, `label`, `size`, and `remoteOrigin` with the association and Gmail part ID, or null for files Twenty sent).
- Published after the save commits. Each job runs as the mailbox owner through the app (delegated token), only if the app can read `message.text` as that owner, so private mailboxes are delivered. Failures are logged and never break the save.
- `mailboxAccessToken(messageChannelId)` (metadata API) returns the mailbox's refreshed access token to an app acting as the mailbox owner, and refuses anyone else.
- Twenty stores nothing extra. An app stores or forwards the data; the reference app is `ai-fin-service-wts/test-app-integration/twenty_apps/email-handler`, which keeps the old object's data in its own `emailRawContent` object.

## Upgrade path

The 2-66 workspace command `upgrade:2-66:remove-message-raw-content-object` deletes the `messageRawContent` object and its relation fields on `message` and `messageChannelMessageAssociation` from workspaces that have it. Existing rows are dropped, not exported. No other schema change: the trigger is stored in the existing `databaseEventTriggerSettings` column as `{ eventName: 'email.observed' }`.

Apps using the payload type need `googleapis` installed (dev only), because the type imports Gmail's `Schema$Message`.

## Verify after an upgrade

- `saveMessagesAndEnqueueContactCreation` is still the single save step for sync and send, and still returns `refetchedMessageChannelMessageAssociationIds`.
- `fetchMessages` (Gmail import) still has the full response, and the send path still reads the sent message after sending.
- `RecordEventPermissionsReadService.filterReadableEvents` and `LogicFunctionTriggerJob` keep their signatures, and a job carrying `userId` still gets a delegated token.
- Run `yarn test:custom` in `twenty-server` and the `@custom` spec in `twenty-sdk`.
- Live-check: install the reference app, sync a Gmail mailbox, and confirm one `emailRawContent` row per new mailbox copy.

## Source map

| Area | File |
|---|---|
| Trigger type, guard, payload | `packages/twenty-shared/src/application/workspaceEventTriggerManifestSettingsType.ts`, `isWorkspaceEventTriggerManifestSettings.ts`, `emailObservedPayloadType.ts`, `logicFunctionManifestType.ts` |
| SDK validation and exports | `packages/twenty-sdk/src/sdk/define/logic-functions/define-logic-function.ts`, `packages/twenty-sdk/src/sdk/define/index.ts`, `packages/twenty-sdk/src/sdk/logic-function/index.ts` |
| Install and export of the trigger | `packages/twenty-server/src/engine/core-modules/application/application-manifest/services/compute-application-manifest-all-universal-flat-entity-maps.service.ts`, `.../converters/from-flat-logic-function-to-logic-function-manifest.util.ts` |
| Capture | `packages/twenty-server/src/modules/messaging/message-import-manager/drivers/gmail/services/gmail-get-messages.service.ts`, `packages/twenty-server/src/modules/messaging/message-outbound-manager/drivers/gmail/services/gmail-message-outbound.service.ts`, `send-message-result.type.ts`, `format-sent-message.util.ts`, `message.type.ts` |
| Attachments | `packages/twenty-server/src/modules/messaging/message-import-manager/services/messaging-message-attachment.service.ts` (`findEmailObservedAttachmentsByMessageId`) |
| Publishing | `packages/twenty-server/src/modules/messaging/message-import-manager/services/messaging-save-messages-and-enqueue-contact-creation.service.ts`, `packages/twenty-server/src/engine/core-modules/logic-function/logic-function-trigger/triggers/workspace-event/email-observed-event.service.ts` |
| Mailbox token | `packages/twenty-server/src/engine/metadata-modules/message-channel/services/mailbox-access-token.service.ts`, `.../resolvers/application-message-channels.resolver.ts` |
| Upgrade command | `packages/twenty-server/src/database/commands/upgrade-version-command/2-66/2-66-workspace-command-1796812598279-remove-message-raw-content-object.command.ts` |
| Tests (`@custom`) | `email-observed-event.service.spec.ts`, `mailbox-access-token.service.spec.ts`, `from-flat-logic-function-to-logic-function-manifest.util.spec.ts`, SDK `define-logic-function.spec.ts` |

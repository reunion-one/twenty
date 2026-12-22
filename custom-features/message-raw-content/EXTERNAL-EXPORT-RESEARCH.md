# External email export: identity and reconciliation research

Research date: 2026-12-09. This is source research and a proposed contract, not an implementation or a claim about live Gmail behavior. The existing FEATURE.md and PLAN.md were not changed. No tests, provider calls, database queries, or GitHub operations were run. Official Gmail documentation was read over HTTP.

**Current design:** [EXTERNAL-EXPORT-PROPOSAL.md](EXTERNAL-EXPORT-PROPOSAL.md) is authoritative. The user clarified a platform-published workspace event that any explicitly subscribed, authorized installed app may consume, following the database-event fan-out model. An app-owned event bridge is not selected. Logic functions are the initial consumers; workflow raw-content delivery is deferred. Webhooks, payload staging and stronger transactional publication guarantees remain open decisions.

The native-webhook inventory and broader candidate mechanisms below remain source research, not implementation commitments. [Application-event research](APPLICATION-EVENTS-RESEARCH.md) explains why native APP_EVENT ownership/limits differ from the selected workspace-event direction. Its 32-KiB limit does not automatically constrain the proposed new workspace-event contract.

## Native webhook reuse verified after the design review

| Concern | Current source evidence | Consequence for the proposal |
| --- | --- | --- |
| Workspace URL, description, subscriptions, role and secret | Existing webhook form [WEBHOOK-FORM] | Reuse the existing Settings → Developers → Webhooks page. |
| Configuration/secret persistence and default generation | Native entity and creation converter [WEBHOOK-ENTITY] [WEBHOOK-CREATE] | No separate destination table. The current secret column is not the proposed versioned encrypted store; do not claim it is. |
| Request signing | Native caller [WEBHOOK-CALL] | Keep HMAC-SHA256 over `timestamp + ':' + JSON.stringify(payloadWithoutSecret)` and native timestamp/signature/nonce headers. Timestamp is milliseconds; nonce is not part of that signature input. |
| Delivery failure | Native caller catches HTTP errors and returns a failed outcome [WEBHOOK-CALL] | Retain an encrypted durable outbox for the accepted reliability requirement; reuse native single-attempt delivery rather than write another signer. |
| Exact-only event selection | Existing matching and wildcard-exclusion mechanism [WEBHOOK-MATCH] | New enriched-email operations must be explicitly selected and excluded from wildcard fan-out. They are new event contracts, not existing native events. |
| URL validation | Native validator permits HTTP and HTTPS [WEBHOOK-VALIDATION] | HTTPS/nonempty-secret requirements for sensitive email events are focused extensions, not claims about current generic webhooks. |

The revised v1 exports the content already present and native file references. Missing parts stay explicitly unresolved; ordinary native file downloads can perform another provider read, as established below. No custom part capability/authentication API is included in v1.

## Conclusions for the replacement proposal

- Keep native per-user Gmail authorization. Both sync and outbound obtain the client by `connectedAccount.id`; the native provider resolves and decrypts that account's refresh token. Export no OAuth tokens. [AUTH]
- Export the already-fetched Gmail `Schema$Message` during sync, and the exact MIME buffer already composed for outbound. Let the external service store/parse them. Do not reconstruct MIME or build the existing semantic snapshot in Twenty for this export. The native sync currently retains the fetched provider objects in a map, so no second full message read is needed. [SYNC] [COMPOSE]
- Preserve a mailbox copy identity separately from the shared Twenty message identity. `headerMessageId`, provider message ID, Twenty `message.id`, channel ID, and channel-message association ID have different roles. Native dedupe does not make these interchangeable. [DEDUPE] [ASSOC]
- Treat a successfully submitted MIME message and a later provider observation as two representations with explicit provenance. The submitted MIME is the exact request input, not proof of provider-stored or recipient-delivered bytes. Gmail `full` returns a parsed payload, not RFC message bytes. [OUTBOUND] [GMAIL-FORMAT]
- A temporary encrypted durable outbox committed with native message persistence gives retryable delivery for committed captures. It cannot close the gap between Gmail accepting a send and the first durable local capture. Never resend an email merely to repair export. [COORDINATOR] [SEND-SERVICE]
- Attachment association is not byte identity. Native storage is first-attachment-set-wins per shared Twenty message, while existing raw-content mappings include same-association, other-copy, ancestor, and sent filename/size matching. Keep these distinctions in the external contract. [ATTACHMENTS] [RAW-MAPPING]

## Current behavior, established from executable paths

### 1. Authorization, account ownership, and reconnect

`GoogleOAuth2ClientProvider.getClient(connectedAccountId)` loads a connected account, checks the GOOGLE provider, resolves tokens using its workspace, decrypts the refresh token, and sets it on the OAuth client. Sync calls this with `connectedAccount.id`; composition does the same. `userId: 'me'` therefore denotes that client's authenticated mailbox, not the Twenty user or workspace. [AUTH] [SYNC] [COMPOSE]

Google reconnect finds `userWorkspace` from `(userId, workspaceId)`, then finds a connected account by `(handle, userWorkspaceId, workspaceId, GOOGLE)`. It reuses that account's ID if found, otherwise generates a UUID. It finds/reuses message channels by that connection ID and only creates a channel when none exists. The reconnect update changes tokens, scopes, failure/archive fields; it does not change the account ID. Therefore ordinary matching reconnect preserves the native connection/channel IDs, but deleting/recreating a connection, a changed matching handle, a different Twenty membership, or connecting the same physical mailbox elsewhere is not proven to preserve those IDs. [RECONNECT] [RECONNECT-UPDATE]

The native Google account creation path saves the native connection ID, handle, provider, userWorkspaceId, scopes and workspaceId. It does not populate a Google subject identifier in `externalAccountId`. Do not infer that the nullable entity field is an available stable Gmail account identity. `accountOwnerId` is resolved through a workspace-member record to user and user-workspace records; these are distinct native identities. [CREATE-ACCOUNT]

Official Gmail documentation calls a Message `id` immutable. That is a property of a particular Gmail message, not of a draft across replacement/sending, and it does not make the native connected-account UUID a provider account ID. Use a connection-scoped key initially; merge reconnect identities only through an explicit, verified alias if supporting recreated connections is required. [GMAIL-MESSAGE] [GMAIL-DRAFTS]

### 2. Sync already has the provider object, but normalization loses details

`GmailGetMessagesService.fetchMessages` calls `users.messages.get({userId:'me', id})`, parses each response, and stores the original `response.data` by normalized `message.externalId`. After folder policy processing it uses this map to attach raw content. This is an existing same-fetch reuse point. [SYNC]

`parseGmailMessage` reads provider `id`, `threadId`, `historyId`, `internalDate`, label IDs, and top-level headers; asserts that id/historyId/internalDate exist; selects a body; and extracts attachment metadata. `parseAndFormatGmailMessage` passes through `id` as `externalId` and provider thread ID as `messageThreadExternalId`, but does not retain `historyId` on the resulting message. A proposed export must carry historyId from the provider object rather than assuming the normalized native message already has it. [PARSE] [FORMAT]

For drafts without Message-ID, normalization synthesizes `draft-${id}`. Non-drafts without a usable From, Message-ID, or thread ID are rejected; non-drafts without a recipient are also rejected. Draft bodies are therefore not guaranteed to be exported through a hook that only sees successfully normalized/saved native messages. Folder exclusions/policies can also prevent normal import. Export scope must explicitly choose native-imported messages or all fetched observations; the smallest aligned scope is native-imported messages, with these exclusions documented. [FORMAT] [SYNC]

The current custom snapshot can call `messages.attachments.get` to load inline text body parts, while attachments remain locators. That is an additional part fetch, not a second `messages.get`. The snapshot builder creates an `email-semantic-snapshot` JSON string and may transform charset/header/part structure; it is not provider RAW MIME. Moving parsing externally means exporting the already-fetched provider JSON plus explicit completeness, rather than presenting this custom snapshot as original provider bytes. [RAW-BUILD] [SNAPSHOT] [GMAIL-FORMAT]

### 3. Native message dedupe is a lookup algorithm, not an exactly-once export guarantee

`MessagingMessageService.saveMessagesWithinTransaction` first queries existing messages by exact `headerMessageId` inside the workspace context. It also queries associations in the current channel whose `messageThreadExternalId` matches an incoming thread. For each incoming message it prefers an existing message with the same provider external ID found through that channel/thread query; otherwise it chooses an existing exact headerMessageId match. [DEDUPE]

Consequences proven by those queries and write branches:

- Sequential imports of the same mail in multiple channels can resolve to one shared Twenty message by Message-ID, with separate channel associations. Mailbox-specific payload/header differences must not overwrite each other externally.
- External-ID lookup is channel scoped and is reached through the incoming thread query. It is not a global query or a demonstrated unique database constraint on `(account, providerMessageId)`.
- For an existing native message, association lookup uses that message ID in the current channel. If such an association exists with a different incoming provider ID, the code reuses it; it only inserts an association when no existing association was found. It does not update that association's provider IDs in this branch. Thus an export must carry the provider ID from the observed input as well as IDs read from the persisted association, and flag a mismatch rather than silently replacing one with the other. [ASSOC]
- Existing messages generally keep their stored subject/text/date. The special draft refresh only fires when the association external ID equals the incoming external ID, the existing message is a draft, and the incoming one is not. It updates subject, receivedAt, text and isDraft, not headerMessageId. A changed-ID draft-to-sent transition is not guaranteed to refresh the old native row. [DRAFT-REFRESH]
- Native standard metadata defines headerMessageIdIndex as nonunique (the shared index builder defaults `isUnique` to false), and defines a unique active `(messageChannelId, message)` association index. Neither proves unique provider-copy identity or protection against simultaneous independent native message inserts. No live schema or concurrency behavior was verified. [INDEXES]

The sync-before-send-persistence race is explicitly handled for actor metadata: after resolving an existing message, incoming outbound `message.createdBy` overwrites that existing row's createdBy. It does not reapply the whole outbound content. A later outbound export should add submitted content/actor metadata, not replace a provider observation which won the race. [ACTOR-RACE]

The shared save orchestrator performs message, participant, folder, attachment and raw-content writes in a workspace transaction. Contact creation enqueue and participant/person matching occur afterwards. An event emitted inside that transaction can include the committed IDs/file references, but cannot claim that post-transaction person/target associations are already complete. Later link/association updates need their own revision or an explicitly eventual snapshot. [SAVE]

The existing raw-content service keys rows by association ID, compares raw content/metadata/mappings, and updates on difference. Within a batch its map retains one input per association. There is no provider history revision check in this method: an older observation arriving later can replace newer content. Do not reuse that last-writer behavior as the external reconciliation rule. [RAW-SAVE]

### 4. Outbound MIME, provider response, drafts, and failure windows

Composition obtains the native account's OAuth client, validates a requested sender alias, resolves a display name, builds a MailComposer with recipients/body/HTML/attachments/reply headers, sets keepBcc, builds a MIME `messageBuffer`, and base64url-encodes it. That buffer exists before the provider send. [COMPOSE] [MAIL-OPTIONS]

The Gmail sender calls `users.messages.send({raw: encodedMessage, optional threadId})`. After the send it currently calls `users.messages.get(format:'full')` to obtain provider Message-ID and construct the custom raw snapshot. It returns provider `data.id`/`data.threadId`, and uses the provider Message-ID when available, otherwise extracts Message-ID from the submitted MIME. If the details fetch fails it logs and returns the successful send with the MIME-derived Message-ID. If snapshot construction fails it keeps the provider Message-ID. The source does not prove the submitted and provider Message-IDs are always equal. [OUTBOUND]

For the replacement, export the already-composed MIME and actual send response without adding any full-message read. The existing post-send full fetch cannot be described as free if its only remaining purpose would be export. If native dedupe still needs provider-correct Message-ID before sync, deliberately preserve that behavior via a metadata/header-only read; otherwise declare MIME Message-ID provisional and reconcile when the normal sync supplies provider headers. This is a design choice, not a claim that removing the current read is behavior-neutral. A send response must not be assumed to contain a complete payload. [OUTBOUND] [GMAIL-FORMAT]

`formatSentMessage` uses provider messageExternalId, falling back to headerMessageId when absent; sets headerMessageId separately; uses composed subject/body, the current local time, outgoing, isDraft false; supplies local uploaded attachmentFiles and no provider attachment metadata. Its From participant is the connected account's handle even though the MIME sender may use an alias. The composed MIME/provider observation is stronger evidence of the sent headers than this native summary. Missing provider IDs must remain missing externally, not be disguised as Gmail IDs by copying the native fallback. [SENT-FORMAT] [COMPOSE]

The Gmail `sendDraft` implementation does **not** call Gmail `drafts.send`: it calls its own sendMessage with freshly composed input, then best-effort locates/deletes the old provider draft. It is passed a provider **message ID** from the synced draft association, finds the draft container by comparing `currentDraft.message.id`, then deletes the container. A failed draft delete only logs a warning after successful send. Native local draft cleanup later deletes the old channel association and orphans. [DRAFT-SEND] [DRAFT-RESOLVE] [CLEANER]

Official Gmail drafts behave similarly in one important respect but through a different API: the draft container has a stable ID, replacing draft content changes the underlying message ID, and sending deletes the draft and creates a new SENT message with an updated ID. The current native draft import stores message IDs; it is not a stable draft-container lineage tracker. For native user-triggered sends, export an explicit predecessor edge using old association/message ID and new send-result ID; for Gmail-side edits/sends without a witnessed edge, do not guess lineage from subject/thread/time/header alone. [GMAIL-DRAFTS] [DRAFT-SEND] [FORMAT]

The resolver sends first, then tries persistence, local/provider-draft cleanup, original attachment cleanup, and target-record linking. `SendEmailService.persistSentMessage` catches persistence errors, warns "sync will recover", and returns undefined. The resolver also catches post-send failures and still returns `success:true`. The email tool follows the same send-then-persist order and can return success without native message/thread IDs. These paths do not create a durable export attempt before sending. [COORDINATOR] [SEND-SERVICE] [SEND-TOOL]

Failure/recovery distinctions for the proposal:

| Failure window | What can be recovered without resending | Limit |
| --- | --- | --- |
| Provider accepted; native persistence throws | A future native sync can fetch/import that provider copy and export it. | Requires sync/credentials, provider retention and native import eligibility; original submission-only data/actor/target links need not be recovered. The log is not a guarantee. |
| Provider accepted; process dies before local capture | Normal sync may later discover the sent copy. | A transaction outbox added only to native save cannot recover lost submitted MIME or prove whether an unacknowledged send happened. |
| Native message + encrypted outbox commit; external unavailable | Retry the exact stored event; external idempotently acknowledges it. | Needs bounded durable buffering, retry/terminal failure visibility, and deletion after acknowledgement/retention policy. No resend. |
| Provider send times out after possible acceptance | Mark the outbound attempt outcome unknown; normal sync can supply evidence later. | Treating this as definitely failed and retrying messages.send can duplicate mail. Export reliability is not Gmail send idempotency. |

If stronger submitted-MIME survival is required, the minimum additional proposal is an encrypted durable **pre-send** attempt containing the exact composed bytes, native account scope, app-generated Message-ID and attempt ID; then durably bind the actual provider acknowledgement. This can share a transport table with outbox events, but it is a further behavior change. It still cannot atomically commit Gmail send and PostgreSQL, and an unknown send outcome must not automatically resend. The proposed transaction outbox alone should explicitly accept this residual gap rather than claiming complete losslessness. [COORDINATOR] [OUTBOUND]

### 5. Attachment files and mapping provenance

Sent persistence uploads each composed attachment buffer to the native attachment file field before native message saving, using allSettled; individual upload failures are logged and omitted. It cleans up uploaded files that remain temporary/unclaimed even when saving fails. A send can therefore succeed with an incomplete native attachment set. [SENT-FILES]

`saveMessageAttachments` queries whether any attachment already targets a shared message. If so, it creates none of the submitted attachment file references. `saveMessageRemoteAttachments` likewise skips messages with existing attachments, marks a message as handled once within the batch, filters provider attachment metadata, and creates REMOTE files whose origin is `(MESSAGE, messageChannelMessageAssociationId, externalId)`. For Gmail that `externalId` is the MIME `partId`, **not** Gmail's attachmentId. It filters inline images and configured mail-system files. [ATTACHMENTS] [GMAIL-ATTACHMENTS] [ATTACHMENT-FILTER]

REMOTE creation stores file rows with status REMOTE and does not write their bytes. File fields attach those file IDs to the shared native message. Repeated fetches and additional mailbox copies do not guarantee a second, complete, or more accurate attachment set: whichever existing nonempty set is found prevents later creation, including a partially uploaded outbound set. [REMOTE-FILES] [ATTACHMENTS]

Existing `twentyAttachments` mapping behavior is concrete but intentionally weaker than content proof: [RAW-MAPPING]

| Existing `match` | Current rule | Meaning for external processing |
| --- | --- | --- |
| `association` | REMOTE origin part ID exactly matches a snapshot node; origin association equals the snapshot association. | Same mailbox-copy/part provenance; no attachment byte comparison. |
| `message` | Exact part ID, but only another association's file exists. Same-association candidates are preferred when available. | Cross-copy reuse for one shared Twenty message; not proof of the same bytes or headers. |
| `ancestor` | No exact externalized node; map to the longest externalized MIME ancestor whose ID prefixes the attachment part ID. | Mapping to an enclosing part, potentially several children, not one-to-one equality. |
| `sent` | A current input attachmentFiles entry without remoteOrigin matches an unmapped node by filename and size, scanning forwards in MIME order. | Filename/size/order heuristic, not a hash proof. Repeated identical filenames/sizes can be ambiguous. |

On a later sync event, attachmentFiles is absent, so existing local uploaded attachments cannot necessarily be reconstructed into `sent` mappings by this method. A later raw-content row can therefore replace a prior row's mappings with fewer mappings even when the files remain. Preserve known provenance externally; absence of a new mapping is not a revocation. [RAW-MAPPING] [SENT-FORMAT] [RAW-SAVE]

For export, include native attachment ID, file ID, file status, size/mime/hash if actually available, and remoteOrigin separately from provider part-path/part-ID/attachment-ID. Carry `match`/provenance and `unmatched` state rather than claiming every provider part has a Twenty file. Do not invent a match based only on filename. New outbound export can preserve the input ordinal and byte digest while the composed buffers exist; that would be stronger evidence but is proposed, not current behavior.

Dereferencing a normal REMOTE Twenty file can violate the no-second-full-read requirement: the native resolver loads the origin association/channel/account, and GmailFetchMessageAttachmentService performs `messages.get(format:'full', fields:'payload')` to find the part's attachmentId, then calls `messages.attachments.get` for bytes. Merely exporting file URLs is therefore not evidence of no additional full provider message fetch. [REMOTE-RESOLVER] [GMAIL-FETCH-ATTACHMENT]

The smallest initial contract pushes already-available file references and captured provider locators without downloading them during export. If the external processor needs missing attachment bytes without owning Gmail OAuth, a proposed native authenticated bridge can use a previously captured, account/message/association-scoped attachmentId for `attachments.get` directly. That requires trust-boundary validation against the captured locator; it must not accept arbitrary caller-supplied Gmail IDs. Whether that bridge is necessary is an explicit follow-up requirement. Missing inline body bytes must similarly be marked unresolved until an allowed part fetch supplies them, not silently treated as an empty body.

### 6. Deletion and history limitations

Gmail history fetch requests messageAdded, messageDeleted, labelAdded, and labelRemoved. Its reduction emits changed IDs from messageAdded and labelAdded, deletion IDs from messageDeleted, and does not emit labelRemoved-only IDs. It removes IDs seen in both add and delete collections from both outputs. That reduced native list is not a full ordered change log and does not carry each event's history ID. A provider-accurate deletion/label export would need the already-fetched original history records, or must declare its narrower native-state semantics. [HISTORY]

Gmail history IDs increase chronologically but have gaps and can expire; a missing/expired cursor calls for full sync according to Google. A full sync is native recovery, not an export-only second read. Do not use `internalDate` or header Date as a revision: migrated/imported mail can set internalDate from header Date. [GMAIL-HISTORY] [GMAIL-MESSAGE]

The native cleaner deletes associations scoped by channel/external ID, then deletes attachments/message/thread only when orphaned. Removing one mailbox association does not prove all copies of the shared message were deleted. Disconnect, filter exclusion, native orphan cleanup, provider deletion, and draft supersession need distinct event reasons; they cannot all be one global delete. [CLEANER]

## Proposed deterministic external merge contract

Everything in this section is a researched candidate contract, not an existing Twenty guarantee. The final proposal selects the v1 subset and deferrals; this section does not override it.

### Keys and envelope

1. Provider-copy key: `(workspaceId, provider='gmail', mailboxScopeId, providerMessageId)`, where v1 mailboxScopeId is native connectedAccountId. Keep userWorkspaceId/accountOwnerId and messageChannelId for ownership and routing, not as interchangeable provider keys. This safely partitions recreated connections unless an explicit verified mailbox alias is added later. Do not merge by email handle alone.
2. Twenty binding key: `(workspaceId, messageChannelMessageAssociationId)` with messageId/messageThreadId, channel/account IDs, and observed provider-copy key. Keep the observation's provider ID even if the persisted association points elsewhere. A differing provider ID is a reconciliation conflict, not permission to erase the observation.
3. Outbound attempt key: `(workspaceId, connectedAccountId, durableAttemptId)` if a pre-send attempt is implemented. It can exist before Gmail IDs or Twenty bindings. Never fabricate a Gmail ID from headerMessageId.
4. Delivery event ID: a durable UUID generated once at capture and reused for every transport retry; store an immutable event payload digest. A receiver atomically stores event ID + digest + changes before acknowledging. Same ID/same digest is an acknowledgement replay; same ID/different digest is a conflict. HTTP success alone is not proof of durable ingestion.
5. Envelope: schema version; event ID/kind; capture time; source (`provider_observed`, `send_accepted`, `binding_changed`, `provider_deleted`, `association_removed`); native scope and optional bindings; actual provider IDs/historyId; representation (`gmail_message_json` or `submitted_mime`); explicit projection/completeness; content digest; native binding revision; predecessor edge if witnessed; file references and mapping provenance. Never include native OAuth credentials.

The outbox payload should be captured from in-memory objects and committed with the native message transaction, including generated IDs/attachment references. It must be copied/encrypted as an immutable payload; a worker reloading current native summary rows later cannot recreate the provider object or guarantee the same revision. Post-transaction target/person changes are separate native binding revisions.

### Revision and authority rules

- Keep submitted MIME and provider observations as separate immutable content variants. For a provider-copy view, prefer an available provider observation; keep submitted MIME as submission evidence. A late send_accepted event must never downgrade a provider-observed body or mailbox state.
- Preserve provider historyId as a decimal string and compare numeric values with arbitrary precision, scoped to the same mailbox. Do not compare lexically, coerce to JavaScript Number, compare across mailboxes, or use transport receipt time as Gmail chronology.
- Separate content revision/digest from mutable state revision (labels/deletion). Repeated identical provider projection/history/content is a no-op for content processing; a newer provider state can still update labels/tombstone. Different valid projections cannot clear fields they did not include.
- A larger provider history ID replaces that provider copy's comparable state. A smaller one may add a previously unavailable immutable content variant or missing provenance, but cannot undo newer labels/deletion. An unversioned submitted MIME cannot overrule versioned provider state.
- Equal provider history IDs with different values for the same fully observed field are a conflict: retain both variants and mark that field unresolved. Do not silently choose whichever HTTP request arrived last. A later unambiguous higher provider revision resolves the materialized view. Equal revision + identical projection/digest is a replay.
- Native binding revisions need their own monotonic per-binding value generated transactionally; Gmail historyId cannot order later Twenty person/file/target changes. Higher binding revision replaces the authoritative native association snapshot. Missing/unobserved fields are no-ops; explicit authoritative empty sets or tombstones can revoke prior links. Treat this revision as a proposed mechanism, not an existing updatedAt guarantee.
- Provider deletion is a tombstone for one provider-copy key with its provider revision when known; association removal is a tombstone for one native binding. Neither deletes other mailbox copies. Retain immutable content according to the external service's explicit retention policy. A late older upsert cannot revive a deleted provider copy. A delete without a comparable provider revision is provisional and must not claim chronological certainty.
- Link outbound and sync representations by actual same account-scoped providerMessageId when present. Use a witnessed durable-attempt/predecessor edge for draft-to-sent. Treat headerMessageId as correlation evidence and a record of native dedupe, not a unique external primary key or sufficient authority to merge conflicting messages. Never infer a send event from OUTGOING direction or SENT label on a historical import.
- Attachment mappings are facts with source revision and strength. An absent mapping in a later partial observation does not remove a prior proven reference; an authoritative native binding revision can explicitly revoke a file reference. Keep weak cross-copy/ancestor/filename-size matches inspectable; content hash equality is the criterion for byte equivalence when bytes are available.

### Required examples

| Arrival order | Deterministic result |
| --- | --- |
| Sync `(A,m42,h120)` commits with message M/association C; send acknowledgement for m42 arrives later | One provider-copy record; one native binding. Provider JSON remains preferred. MIME variant and actor/native-link updates are added under their own provenance/revision. No second email or provider full fetch. |
| Send-accepted m42 with submitted MIME; normal sync m42 arrives later with a different provider Message-ID/body representation | Preserve submitted MIME/header and provider-observed representation/header separately; provider view wins for the mailbox copy. Native shared-message IDs can be reconciled as bindings without rewriting content identity. |
| Same provider JSON is fetched/imported repeatedly, with repeated HTTP deliveries | Stable event ID makes transport retries no-ops; independent captures dedupe content by provider-copy/projection/history/content digest. Do not suppress a newer Twenty association/file revision just because body content is unchanged. |
| Two user mailboxes A/m1 and B/m9 have the same Message-ID and resolve to shared native message M | Two provider-copy records, two native bindings. No cross-user header/payload replacement. A file originating from A's association stays marked A-origin even if exported with B's shared M. |
| Draft d1 without Message-ID is edited to d2, then sent as s1 | d1, d2, s1 are distinct provider-copy identities. Native synthetic draft IDs do not establish continuity. Only a witnessed draft-container/attempt/predecessor edge links them; a native send can explicitly link old draft association to s1. |
| Delete m42 at provider history 130 arrives, then stale sync upsert at 120 | Provider copy stays tombstoned at 130. Preserve stale content for history if retention allows; do not revive it. Other mailbox copies remain active. |
| Native draft cleanup removes d1 after s1 was accepted, then an old d1 snapshot is delivered | The d1 native binding remains removed by native revision; s1 is unaffected. A late snapshot can be retained as historical evidence, not an active sent record. |
| Send definitely rejected before provider acceptance | Failed attempt only; no send_accepted event or sent copy is invented. Existing draft remains until separately observed/removed. |
| Send outcome unknown because of timeout/process death | Keep unknown attempt if captured; reconcile with normal sync and verified identity evidence. Do not automatically call messages.send again. Without a durable attempt, exact submitted bytes/intent may be lost. |
| Historical Gmail import has old internalDate, SENT label, outgoing direction and a new provider message ID | Export provider_observed/history-import data under its actual provider-copy key; do not emit a new send acknowledgement or use the old date to order export revisions. Duplicate Message-ID remains correlation/conflict evidence. |
| REMOTE file reference exists but source association was removed or credentials were revoked before download | File reference remains known; availability becomes unresolved/unavailable. Do not substitute another user's mailbox or mark bytes archived merely because a Twenty file ID exists. |

## Open decisions and risks that the final proposal must state

The revised final proposal resolves the scope choices below; this research checklist remains as the evidence behind those choices, not as a second implementation plan.

1. **Outbound success gap:** transaction outbox only, or an additional durable pre-send attempt? The latter improves submitted-byte survival but still has ambiguous provider outcomes. Neither design promises exactly-once email delivery.
2. **Native header reconciliation:** current code prefers provider Message-ID after a full get. Switching to MIME-only provisional IDs can affect native dedupe; a header-only metadata read is an explicit alternative. The requirement forbids a second full read solely for export, not all native metadata reads.
3. **Account recreation:** v1 connection-scoped IDs are safe but may duplicate the same physical mailbox after deletion/recreation. Cross-reconnect aliases require a verified stable provider identity; it is not established by the current Google creation path.
4. **Native association mismatch/collisions:** same-header different-provider-ID cases and concurrent native inserts can make native bindings ambiguous. Export needs to preserve evidence/conflicts rather than promise the native dedupe is exact.
5. **Snapshot ordering:** current normalized messages omit historyId; reduced history loses event order/labelRemoved-only changes. Accurate revisions/tombstones need the original already-fetched provider objects/history to be carried through capture.
6. **Attachment availability:** REMOTE means bytes remain provider-backed; inline images/filtered files may have no native file; outbound upload failures can create partial native attachment sets; current ordinary REMOTE fetch rereads the provider payload. The proposal must not claim the external archive has all attachment bytes until acknowledged as such.
7. **Atomic core outbox:** use the same physical database transaction/query runner as native workspace writes; a separate connection to a core table would not be atomic merely because both calls occur inside one callback. Transaction wiring and encryption/retention limits require implementation verification later.
8. **Post-commit associations:** person/contact/target record links can change after capture; an initial message event is a point-in-time native binding snapshot, not a guarantee of final CRM linkage.
9. **Scope and deletion semantics:** exported native-imported messages inherit filters and parser exclusions. Historical backfill from already-stored custom snapshots should be labeled as that legacy representation; missing original JSON/MIME cannot be manufactured without an explicitly authorized provider read. Local disconnection/removal and provider deletion need distinct retention semantics.

## Source references

References point to the inspected working-tree source; line ranges below identify the supporting branches. They are not assertions about the running deployment's schema or behavior.

[AUTH]: /home/sudipta/twenty-development/packages/twenty-server/src/modules/connected-account/oauth2-client-manager/drivers/google/google-oauth2-client.provider.ts:29
<!-- AUTH: lines 29–83. -->
[SYNC]: /home/sudipta/twenty-development/packages/twenty-server/src/modules/messaging/message-import-manager/drivers/gmail/services/gmail-get-messages.service.ts:28
<!-- SYNC: lines 28–112 and 198–239. -->
[PARSE]: /home/sudipta/twenty-development/packages/twenty-server/src/modules/messaging/message-import-manager/drivers/gmail/utils/parse-gmail-message.util.ts:12
<!-- PARSE: lines 12–63. -->
[FORMAT]: /home/sudipta/twenty-development/packages/twenty-server/src/modules/messaging/message-import-manager/drivers/gmail/utils/parse-and-format-gmail-message.util.ts:35
<!-- FORMAT: lines 35–93. -->
[COMPOSE]: /home/sudipta/twenty-development/packages/twenty-server/src/modules/messaging/message-outbound-manager/drivers/gmail/services/gmail-message-outbound.service.ts:202
<!-- COMPOSE: lines 202–253. -->
[MAIL-OPTIONS]: /home/sudipta/twenty-development/packages/twenty-server/src/modules/messaging/message-outbound-manager/utils/to-mail-composer-options.util.ts:4
[OUTBOUND]: /home/sudipta/twenty-development/packages/twenty-server/src/modules/messaging/message-outbound-manager/drivers/gmail/services/gmail-message-outbound.service.ts:29
<!-- OUTBOUND: lines 29–105. -->
[DEDUPE]: /home/sudipta/twenty-development/packages/twenty-server/src/modules/messaging/message-import-manager/services/messaging-message.service.ts:114
<!-- DEDUPE: lines 114–146 and 455–486. -->
[ASSOC]: /home/sudipta/twenty-development/packages/twenty-server/src/modules/messaging/message-import-manager/services/messaging-message.service.ts:202
<!-- ASSOC: lines 202–264 and 562–591. -->
[DRAFT-REFRESH]: /home/sudipta/twenty-development/packages/twenty-server/src/modules/messaging/message-import-manager/services/messaging-message.service.ts:226
<!-- DRAFT-REFRESH: lines 226–247 and 436–451. -->
[ACTOR-RACE]: /home/sudipta/twenty-development/packages/twenty-server/src/modules/messaging/message-import-manager/services/messaging-message.service.ts:338
<!-- ACTOR-RACE: lines 338–358. -->
[SAVE]: /home/sudipta/twenty-development/packages/twenty-server/src/modules/messaging/message-import-manager/services/messaging-save-messages-and-enqueue-contact-creation.service.ts:97
<!-- SAVE: transaction lines 97–307; post-transaction work lines 309–361. -->
[RAW-BUILD]: /home/sudipta/twenty-development/packages/twenty-server/src/modules/messaging/message-import-manager/drivers/gmail/utils/build-gmail-message-raw-content.util.ts:10
[SNAPSHOT]: /home/sudipta/twenty-development/packages/twenty-server/src/modules/messaging/message-import-manager/drivers/gmail/utils/build-gmail-email-snapshot.util.ts:52
<!-- SNAPSHOT: externalization lines 99–141; inline loading lines 162–201; schema lines 203–211. -->
[RAW-SAVE]: /home/sudipta/twenty-development/packages/twenty-server/src/modules/messaging/message-import-manager/services/messaging-message-raw-content.service.ts:66
<!-- RAW-SAVE: lines 66–98 and 129–171. -->
[RAW-MAPPING]: /home/sudipta/twenty-development/packages/twenty-server/src/modules/messaging/message-import-manager/services/messaging-message-raw-content.service.ts:224
<!-- RAW-MAPPING: lines 224–361. -->
[SENT-FORMAT]: /home/sudipta/twenty-development/packages/twenty-server/src/modules/messaging/message-outbound-manager/utils/format-sent-message.util.ts:21
<!-- SENT-FORMAT: lines 21–69. -->
[SENT-FILES]: /home/sudipta/twenty-development/packages/twenty-server/src/modules/messaging/message-outbound-manager/services/sent-message-persistence.service.ts:35
<!-- SENT-FILES: lines 35–96, 100–163. -->
[ATTACHMENTS]: /home/sudipta/twenty-development/packages/twenty-server/src/modules/messaging/message-import-manager/services/messaging-message-attachment.service.ts:39
<!-- ATTACHMENTS: local skip lines 61–89; remote skip/origin lines 114–165; existing check lines 169–185. -->
[GMAIL-ATTACHMENTS]: /home/sudipta/twenty-development/packages/twenty-server/src/modules/messaging/message-import-manager/drivers/gmail/utils/get-attachment-data.util.ts:32
<!-- GMAIL-ATTACHMENTS: lines 32–51. -->
[ATTACHMENT-FILTER]: /home/sudipta/twenty-development/packages/twenty-server/src/modules/messaging/message-import-manager/utils/filter-importable-message-attachments.util.ts:7
[REMOTE-FILES]: /home/sudipta/twenty-development/packages/twenty-server/src/engine/core-modules/file-storage/services/file-storage.service.ts:678
<!-- REMOTE-FILES: lines 678–720. -->
[REMOTE-RESOLVER]: /home/sudipta/twenty-development/packages/twenty-server/src/modules/messaging/message-import-manager/services/messaging-remote-attachment.service.ts:53
<!-- REMOTE-RESOLVER: lines 53–105. -->
[GMAIL-FETCH-ATTACHMENT]: /home/sudipta/twenty-development/packages/twenty-server/src/modules/messaging/message-import-manager/drivers/gmail/services/gmail-fetch-message-attachment.service.ts:20
<!-- GMAIL-FETCH-ATTACHMENT: lines 20–70. -->
[DRAFT-SEND]: /home/sudipta/twenty-development/packages/twenty-server/src/modules/messaging/message-outbound-manager/drivers/gmail/services/gmail-message-outbound.service.ts:130
<!-- DRAFT-SEND: lines 130–199. -->
[DRAFT-RESOLVE]: /home/sudipta/twenty-development/packages/twenty-server/src/modules/messaging/message-outbound-manager/services/messaging-draft-send.service.ts:28
<!-- DRAFT-RESOLVE: lines 28–55, 87–112 and 117–164. -->
[COORDINATOR]: /home/sudipta/twenty-development/packages/twenty-server/src/modules/messaging/message-outbound-manager/resolvers/send-email.resolver.ts:109
<!-- COORDINATOR: lines 109–179. -->
[SEND-SERVICE]: /home/sudipta/twenty-development/packages/twenty-server/src/modules/messaging/message-outbound-manager/services/send-email.service.ts:80
<!-- SEND-SERVICE: lines 80–110. -->
[SEND-TOOL]: /home/sudipta/twenty-development/packages/twenty-server/src/engine/core-modules/tool/tools/email-tool/send-email-tool.ts:56
<!-- SEND-TOOL: lines 56–87. -->
[CLEANER]: /home/sudipta/twenty-development/packages/twenty-server/src/modules/messaging/message-cleaner/services/messaging-message-cleaner.service.ts:61
<!-- CLEANER: lines 61–135. -->
[HISTORY]: /home/sudipta/twenty-development/packages/twenty-server/src/modules/messaging/message-import-manager/drivers/gmail/services/gmail-get-history.service.ts:27
<!-- HISTORY: lines 27–39 and 66–118. -->
[RECONNECT]: /home/sudipta/twenty-development/packages/twenty-server/src/engine/core-modules/auth/services/google-apis.service.ts:151
<!-- RECONNECT: lines 151–238. -->
[RECONNECT-UPDATE]: /home/sudipta/twenty-development/packages/twenty-server/src/engine/core-modules/auth/services/update-connected-account-on-reconnect.service.ts:50
[CREATE-ACCOUNT]: /home/sudipta/twenty-development/packages/twenty-server/src/engine/core-modules/auth/services/create-connected-account.service.ts:58
<!-- CREATE-ACCOUNT: lines 58–101. -->
[INDEXES]: /home/sudipta/twenty-development/packages/twenty-server/src/engine/workspace-manager/twenty-standard-application/utils/index/compute-message-standard-flat-index-metadata.util.ts:43
<!-- Header index lines 43–54; default false in create-standard-index-flat-metadata.util.ts:41–47; unique association index in compute-message-channel-message-association-standard-flat-index-metadata.util.ts:47–59. -->
[GMAIL-MESSAGE]: https://developers.google.com/workspace/gmail/api/reference/rest/v1/users.messages
[GMAIL-FORMAT]: https://developers.google.com/workspace/gmail/api/reference/rest/v1/Format
[GMAIL-DRAFTS]: https://developers.google.com/workspace/gmail/api/guides/drafts
[GMAIL-HISTORY]: https://developers.google.com/workspace/gmail/api/reference/rest/v1/users.history/list
[WEBHOOK-FORM]: /home/sudipta/twenty-development/packages/twenty-front/src/modules/settings/developers/components/SettingsDevelopersWebhookForm.tsx:126
[WEBHOOK-ENTITY]: /home/sudipta/twenty-development/packages/twenty-server/src/engine/metadata-modules/webhook/entities/webhook.entity.ts:13
[WEBHOOK-CREATE]: /home/sudipta/twenty-development/packages/twenty-server/src/engine/metadata-modules/flat-webhook/utils/from-create-webhook-input-to-flat-webhook-to-create-or-throw.util.ts:58
[WEBHOOK-CALL]: /home/sudipta/twenty-development/packages/twenty-server/src/engine/metadata-modules/webhook/jobs/call-webhook.job.ts:38
[WEBHOOK-MATCH]: /home/sudipta/twenty-development/packages/twenty-server/src/engine/metadata-modules/webhook/utils/find-webhooks-matching-event-name.util.ts:8
[WEBHOOK-VALIDATION]: /home/sudipta/twenty-development/packages/twenty-server/src/engine/workspace-manager/workspace-migration/workspace-migration-builder/validators/services/flat-webhook-validator.service.ts:17

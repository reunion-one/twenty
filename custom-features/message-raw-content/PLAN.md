# PORT PLAN 03: messageRawContent (fb9b4f0, PR reunion-one/twenty#24) → upstream twenty v2.59.3

- **Status:** implementation plan, git-excluded, do not commit.
- **Latest user decision (2026-11-19):** attachment mappings belong in the separate `messageRawContent.twentyAttachments` field. §3 step 7 is the current contract; §8 records the superseded MIME-node design and the approved replacement.
- **Base:** `twenty/v2.59.3` (per user, not upstream/main). No worktree. Planning only.

**Sources:**
- **Final design:** fb9b4f0, merged to staging 2026-11-14 as PR #24 "Store Gmail raw content in a messageRawContent system object".
- **Implementation session:** e1942e56 (2026-11-14). Its plan is copied to `reference/03-message-raw-content/impl-session-plan.logical-conjuring-pixel.md`.
- **Reference implementation:** `reunion-one/ai-agents` branch `int-003/communication-followups`, `comm-service/email_processing/` (`gmail_adapter.py`, `views.py`, `pipeline.py`), fetched read-only into `reference/03-message-raw-content/ai-agents-int-003/`.

**Decisions carried over from the implementation session**, still in force unless you change them:
- Nothing is in production, so no backward compatibility or data recovery.
- Gmail only.
- Snapshot byte parity with ai-agents `raw_content`, with one documented deviation for `text/calendar`.
- Latest content wins, one row per association.
- Behavioral tests only, no golden or parity tests.
- The filter/sort-on-masked-`rawContent` gap is kept, matching upstream `message.text`.

---

## 1. Upstream status: NOT LANDED, but the ground moved

| Check | Result | Evidence |
|---|---|---|
| Raw or original message storage | **none** | `git grep -E 'rawContent\|raw_content\|rawMessage\|messageRawContent\|rawProviderData\|semantic-snapshot' twenty/v2.59.3` returns only legacy agent-chat migrations and inbound-email *sources* (which read raw MIME from Resend/SES, not stored). PR/issue search for raw email, original message, MIME or eml export finds nothing relevant |
| New standard objects since v2.55 | **none added** (only `workflow`, `workflowAutomatedTrigger` removed in 2.58) | `git diff bfba20a twenty/v2.59.3 -- twenty-shared/.../standard-object.constant.ts`. **accessGroup (#29331, 6fb06974db) is still the newest object template**, including its upgrade command `2-55-workspace-command-1793384492383-sync-access-group-object.command.ts` (158 lines) |
| **Native message attachments (NEW since v2.55)** | **landed** | #29578 app-ingested attachments (2026-11-05). **#29941 "Import email attachments as remote files streamed from the provider"** (2026-11-09). 2-57 command `add-message-attachment-target` (adds `attachment.targetMessage`, `message.attachments`, index; enables **`IS_MESSAGE_ATTACHMENT_ENABLED`**). 2-58 `add-remote-origin-to-file`. Details in §1a |
| `MessagingMessageService.saveMessagesWithinTransaction` | changed (+100/−12) | It **now returns `messageExternalIdToMessageChannelMessageAssociationIdMap`** plus `messageExternalIdsAndIdsMap`. That is exactly the join our raw writer computed by hand inside this method (fork +144 lines). Later commits: #30309, #29395, #29483 |
| Orchestrator `MessagingSaveMessagesAndEnqueueContactCreationService` | changed | It calls `saveMessageAttachments` and `saveMessageRemoteAttachments` **after** `saveMessagesWithinTransaction`, **in the same `transactionScope`** (`:213-250`). **All five persistence paths go through it**: Gmail/IMAP/Microsoft import (`messaging-messages-import.service.ts:203`), inbound email (`inbound-email-import.service.ts:138`), app ingestion (`application-message-ingestion.service.ts:104`), sent messages (`sent-message-persistence.service.ts:86`) |
| `GmailGetMessagesService`, `parse-and-format-gmail-message.util.ts`, `GmailMessageOutboundService` (still `format: 'metadata'` at `:69`), `send-message-result.type.ts`, `HiddenSystemFieldNames.ts` | **unchanged** v2.55 → v2.59.3 | fork edits re-apply cleanly |
| Visibility | changed in our favour | `ApplyMessagesVisibilityRestrictionsService.findVisibleMessageIds` is now **public** and takes `messageIds` (#29941 made it so for the new `ApplyAttachmentsVisibilityRestrictionsService`). It is still message-level (visible through *any* channel copy). The private `isMessageChannelOwnedByViewer` is unchanged |
| Registration files | **shrank** (workflow objects removed) | `create-standard-flat-object-metadata.util.ts` −82, `standard-object.constant.ts` −70/+17, `standard-object-fields.constant.ts` −72/+23, `standard-page-layout-universal-identifiers.constant.ts` −31, `build-standard-flat-*-maps` −2…−5. Our entries only need re-anchoring |
| `libmime` | only `libmime@5.4.3`, transitive through imapflow | `yarn.lock:34634`. Not a direct twenty-server dependency |
| `test:custom`, `test:custom:integration` scripts | absent | port the two lines from 5543db7 |
| `TWENTY_CURRENT_VERSION` | `'2.59.0'` | upgrade commands go under `2-59/` |

### 1a. Upstream's native attachment model (needed for the mapping you asked about)

- **Records.** Each imported attachment is a standard `attachment` record with `targetMessageId` and a `file` FILES value pointing to a **REMOTE** `FileEntity`. No bytes are stored; they are streamed from the provider on access.
- **Key.** `FileEntity.remoteOrigin = { originType: 'MESSAGE', originId: <messageChannelMessageAssociationId>, originKey: <attachment externalId> }` (`messaging-message-attachment.service.ts:145-149`).
- **Gmail `externalId` = `part.partId`.** This is the Gmail MIME part id, e.g. `"1"` or `"2.1"` (`get-attachment-data.util.ts`).
  - The volatile Gmail `attachmentId` is **not** stored. Fetching re-runs `messages.get(format: 'full')` and finds the part by `partId`, then calls `attachments.get` (`gmail-fetch-message-attachment.service.ts:24-48`).
- **Which parts become attachments.** The walker is depth-first over **all** parts, including the children of `message/rfc822`, capped at `GMAIL_MAX_MESSAGE_PARTS_TO_PROCESS`. It keeps parts that have a filename **and** an `attachmentId`. `filterImportableMessageAttachments` then drops:
  - mail-system files and extensions (e.g. `.ics`, per the `NON_IMPORTABLE_*` constants);
  - inline images.
- **First copy only.** Attachments are saved **only for the first channel copy** that saves the message (`findMessageIdsWithAttachments` skips messages that already have attachments). So `originId` is the first association; other mailboxes' copies of the same message get no attachment rows.
- **Sent messages** use `saveMessageAttachments` with uploaded `attachmentFiles` (a fileId and label, no `remoteOrigin`, no partId).
- **Visibility.** `ApplyAttachmentsVisibilityRestrictionsService` masks `name`, `fullPath` and `file` unless the target message is fully visible.
- **API exposure.** `remoteOrigin` exists only on the core `FileEntity` and is **not exposed via the API**.

**The join with our snapshot.** Our `provider_locator.mime_part_id` is the same Gmail `partId` (`gmail_adapter.py:75,91`; `build-gmail-email-snapshot.util.ts`). So:

> a snapshot node with `externalized: true` ↔ the Twenty attachment whose file has `remoteOrigin = { MESSAGE, originId: row.messageChannelMessageAssociationId, originKey: node.mime_part_id }`

Where the two sets differ:

| Case | Snapshot | Twenty attachment | Mapping |
|---|---|---|---|
| Regular file part (filename + attachmentId) | externalized node with locator | yes, same partId | **1:1 by partId** |
| Inline image, `.ics`, mail-system file | externalized node | **filtered out** | snapshot-only (expected) |
| Part with filename but **inline data, no attachmentId** (small files) | externalized node, locator `attachment_id: null` | not imported (needs an attachmentId) | snapshot-only |
| Attachment **inside** an attached `message/rfc822` (partId `2.1`) | not walked (the rfc822 node `2` is opaque) | **imported** | Twenty-only. Map to the nearest snapshot ancestor whose `mime_part_id` is a prefix (`2`) |
| Second and later channel copies of the same message | own raw row (own association) | no rows with that `originId` | fall back to the same `messageId` (`targetMessageId`) plus `partId`. The MIME tree, and therefore partIds, is the same for the same RFC822 message; verify per case |
| Sent message (Gmail outbound) | snapshot from post-send `messages.get` | uploaded files, **no partId** | no stable key. Best effort by `filename` + `size`, or leave unmapped (Q-M2) |

The mapping only applies where `IS_MESSAGE_ATTACHMENT_ENABLED` is on.

---

## 2. Gap table

| fb9b4f0 piece | Upstream v2.59.3 | Action |
|---|---|---|
| Revert of `Message.rawProviderData`, 2.46/2.52 commands, IMAP/Microsoft/inbound/app-ingestion/SDK edits, `HiddenSystemFieldNames` | never existed upstream | **skip** (pure reverts) |
| `messageRawContent` object, fields, indexes, inverse relations, views, record page; universal identifiers | absent | **port**, keeping every UID from the prompt; page-layout ids derive from the object UID plus `home`/`fields` keys |
| Gmail snapshot utils (`build-gmail-email-snapshot`, `build-gmail-message-raw-content`, `decode-gmail-base64-url`, content-format constant) | absent | **port as-is** (new files) |
| Import wiring in `gmail-get-messages.service.ts` (+39) | file unchanged | **port**, error semantics per Q-D1 |
| Outbound (`format: 'full'`, snapshot, warn-and-continue) | file unchanged | **port** |
| Persistence inside `MessagingMessageService.saveMessagesWithinTransaction` (+144) | upstream now returns the association map | **adapt: move to a NEW `MessagingMessageRawContentService`**, called from the orchestrator right after `saveMessageRemoteAttachments`, inside the same transaction. That replaces about 144 lines in a hot upstream method with about 20 lines of call site |
| Visibility handler (new) + extracted `isMessageChannelFullyVisibleToViewer` util + refactor of `ApplyMessagesVisibilityRestrictionsService` (+34) | upstream made `findVisibleMessageIds` public, but it is message-level | **adapt**: port the handler and the util as **new files**. **Do not** refactor upstream's messages service; the small duplication of the per-channel ownership check is intentional |
| **Twenty attachment ↔ snapshot part mapping** | — (new requirement) | **dedicated `messageRawContent.twentyAttachments` RAW_JSON field**, per §3 step 7 and revised Q-M1 |
| Dev seeds (+ `dev-seeder-data.service.ts` batch7, async) | seeder unchanged | **port** |
| `libmime@5.6.3` | transitive 5.4.3 only | **add** a direct dependency (MIT licence; ships its own types) |
| Upgrade command | none in fork | **decide (Q-U1)** |

---

## 3. Ordered steps (paths under `packages/`; NEW = new file, EDIT = upstream file with size)

**0. Setup.**
- Implementation checkout on v2.59.3, then `yarn install`.
- `twenty-server/package.json`: add `"libmime": "5.6.3"` (+1) and the `test:custom` / `test:custom:integration` scripts from 5543db7 (+2).
- Commit the `yarn.lock` delta. **Do not** touch locales.

**1. twenty-shared constants** (EDIT; rebuild with `npx nx build twenty-shared --skip-nx-cache`)
- `metadata/constants/standard-object.constant.ts`: add the `messageRawContent` block (fields, indexes, views, view fields, view field groups; about +50). Add `messageRawContents` under `message` and `messageChannelMessageAssociation` (+2 each). UIDs are exactly those in the prompt.
- `metadata/constants/standard-object-fields.constant.ts` (about +24), `standard-object-universal-identifiers.constant.ts` (+1), `standard-page-layout-universal-identifiers.constant.ts` (+12, `buildStandardObjectRecordPageLayout` with `home`/`fields`).
- Add the approved `twentyAttachments` field identifier to `STANDARD_OBJECT_FIELDS.messageRawContent` and include it in the list/record-page view field declarations. Generate one new UUID v4 for this new field and preserve it; existing fork UIDs stay unchanged.
- Regenerate `metadata/__tests__/__snapshots__/standardObjectUniversalIdentifiers.test.ts.snap` (do not hand-copy).

**2. Standard-application builders** (under `twenty-server/src/engine/workspace-manager/twenty-standard-application/`)
- NEW, from fb9b4f0 and re-checked against accessGroup's current helpers:
  - `utils/field-metadata/compute-message-raw-content-standard-flat-field-metadata.util.ts`
  - `utils/index/compute-message-raw-content-standard-flat-index-metadata.util.ts`
  - `utils/view/compute-standard-message-raw-content-views.util.ts`
  - `utils/view-field/compute-standard-message-raw-content-view-fields.util.ts`
  - `utils/view-field-group/compute-standard-message-raw-content-view-field-groups.util.ts`
  - `utils/page-layout-config/standard-message-raw-content-page-layout.config.ts`
- EDIT registration entries (each +1 to +2):
  - `build-standard-flat-{field-metadata,index-metadata,view,view-field,view-field-group}-maps.util.ts`
  - `page-layout-config/index.ts`
  - `build-standard-flat-page-layout-widget-metadata-maps.util.ts` (`RECORD_PAGE_FIELDS_VIEW_NAME_BY_OBJECT`)
  - `constants/standard-page-layout.constant.ts`
  - `constants/search-fields-by-standard-object-name.constant.ts` (`messageRawContent: []`)
  - `workspace-migration/constant/standard-object-icons.ts`
- EDIT `utils/object-metadata/create-standard-flat-object-metadata.util.ts` (about +45). Flags:
  - `isSystem`, `isSearchable: false`, `isAuditLogged: false`, `isUICreatable/isUIEditable: false`
  - `PLATFORM_WRITTEN_DISABLED_OBJECT_PERMISSION_ACTIONS`
  - label identifier `id`
- Extend the messageRawContent field builder with nullable, system-managed, non-UI-editable `twentyAttachments: RAW_JSON`; include it in the standard list view and General record-page field group. Reuse the existing metadata helpers; no new index or relation.
- EDIT `compute-message-standard-flat-field-metadata.util.ts` (+about 30) and `compute-message-channel-message-association-standard-flat-field-metadata.util.ts` (+about 30): inverse `messageRawContents`.

**3. Workspace entities.** NEW `modules/messaging/common/standard-objects/message-raw-content.workspace-entity.ts`, including `twentyAttachments` typed as the mapping-entry array from step 7 or `null`. EDIT `message.workspace-entity.ts` (+3) and `message-channel-message-association.workspace-entity.ts` (+2). The Gmail driver input stays provider-only; the persistence service computes the mapping.

**4. Gmail utils** (NEW, ported verbatim from fb9b4f0) under `modules/messaging/message-import-manager/drivers/gmail/`:
- `utils/build-gmail-email-snapshot.util.ts`
- `utils/build-gmail-message-raw-content.util.ts`
- `utils/decode-gmail-base64-url.util.ts`
- `constants/gmail-email-snapshot-content-format.constant.ts`
- NEW `types/message-raw-content-input.type.ts`; EDIT `types/message.type.ts` (+2: `rawContent?: MessageRawContentInput`).

**5. Import and outbound**
- EDIT `drivers/gmail/services/gmail-get-messages.service.ts` (about +35, the fork hunk). The final error semantics depend on Q-D1; the fork's behavior is described in §7.
- EDIT `message-outbound-manager/drivers/gmail/services/gmail-message-outbound.service.ts` (about +45): `format: 'full'`, snapshot, warn-and-continue. EDIT `types/send-message-result.type.ts` (+2) and `utils/format-sent-message.util.ts` (+2).

**6. Persistence (redesigned for a smaller conflict surface)**
- NEW `modules/messaging/message-import-manager/services/messaging-message-raw-content.service.ts`:
  - `saveMessageRawContents({ messages, messageExternalIdsAndIdsMap, messageExternalIdToMessageChannelMessageAssociationIdMap, transactionScope })`.
  - Logic is the fork's: no repository touch when there is no `rawContent`; load by association id; insert missing rows; update only changed rows (`lodash.isequal` on metadata and `twentyAttachments`) in `QUERY_MAX_RECORDS` chunks; `getRepositoryWithoutPermissionChecks`.
- EDIT `services/messaging-save-messages-and-enqueue-contact-creation.service.ts` (about +15): inject the service and call it right after `saveMessageRemoteAttachments` with the two maps upstream already computes. Register it in `messaging-import-manager.module.ts` or the module that provides the orchestrator (+2).
- **No edit** to `MessagingMessageService` (the fork had +144 there).

**7. Attachment ↔ raw-part mapping: separate `twentyAttachments` field** (user-approved replacement, 2026-11-19)
- **Storage.** Add `twentyAttachments` as a nullable `RAW_JSON` field on the standard `messageRawContent` object/table. It holds an array, exposed as `twentyAttachments` through the dynamic workspace API. Keep `rawContent` byte-for-byte equal to the Gmail snapshot builder output: no Twenty keys in MIME nodes and no parse/re-serialize of the stored snapshot. Existing `metadata` stays independent.
- **Entry contract:**
  ```json
  [
    {
      "partPath": "1",
      "mimePartId": "2.1",
      "attachmentId": "<Twenty attachment record uuid>",
      "fileId": "<FileEntity uuid>",
      "match": "ancestor"
    }
  ]
  ```
  - `partPath` equals the associated externalized snapshot node's `part_path` (including `root` where applicable). It locates the node within this row's snapshot.
  - `mimePartId` is the actual Gmail attachment part id. For an opaque attached email, node `mime_part_id: "2"` can have mapped children `2.1`, `2.2`, etc.; those entries share the node's `partPath` but retain their own `mimePartId`.
  - `attachmentId` identifies the Twenty `attachment` record; `fileId` identifies its core file. `match` is one of `association`, `message`, `ancestor`, `sent`.
- **Matching rules remain unchanged.** Load only attachments belonging to the same Twenty message and workspace-scoped files. Prefer a `MESSAGE` remote origin with this row's association id and `originKey` equal to the node's Gmail `mime_part_id` (`association`). Allow the same-message/part-id fallback for another mailbox copy (`message`). An imported descendant of an opaque `message/rfc822` maps to its nearest externalized MIME ancestor (`ancestor`), respecting dotted part-id boundaries. Exact part matches take precedence. Sent files use Q-M2's ordered filename/byte-size subsequence (`sent`), without guessing.
- **When written.** `MessagingMessageRawContentService` runs after uploaded and remote attachment creation in the same transaction. Parse the snapshot only to discover nodes and build the separate array; retain the original `rawContent` string. Persist both fields together. Use deterministic mapping order and deep comparison so unchanged mappings cause no row update. A changed mapping updates the row even when `rawContent` is unchanged. Re-import replaces the full computed array, including clearing mappings that no longer resolve.
- **Empty and hidden values.** Store `[]` when no mappings exist, attachments are disabled, or the provider/format is unsupported. Filtered inline images, `.ics`, filename-but-inline-data parts, failed/mismatched sent uploads and other unmatched parts contribute no entry. The field is nullable so visibility masking can return `null`. No extra "not evaluated" state is introduced.
- **Visibility.** Mask `twentyAttachments` to `null` whenever this raw row's own channel is not fully visible, alongside the existing rawContent restriction and metadata masking. The handler must run when only `twentyAttachments` is selected; infer association ids through the existing lookup path if absent from the selection.
- **Consequences.** Snapshot byte parity and `schema_version: 1` are preserved; ai-agents needs no mapping-key change. The accepted volatile Gmail `attachment_id` locator still participates in raw-content comparison (Q-D4). Mapping IDs are an import-time snapshot: deleting an attachment can leave a dangling ID until re-import, and consumers must tolerate missing records.
- **Schema/verification reach.** Update shared field/view identifiers and snapshots, server field/view builders, the workspace entity, persistence/change comparison, visibility handler, seed records and metadata/persistence/visibility/integration tests. Generate snapshots through their tests. No upgrade command, production migration or backfill is added under Q-U1/Q-U2; recreate/reset dev workspaces when the schema is exercised.
- **Superseded.** The former `rawContent` MIME-node `twenty_attachments` approach is historical only. Do not resume the old T5 prompt or treat its partial code as accepted; revise it to this contract. No mapping is stored inside `metadata`, and no new attachment relation or read-time resolver is introduced.

**8. Visibility**
- NEW `modules/messaging/common/query-hooks/message-raw-content/apply-message-raw-contents-visibility-restrictions.service.ts`.
- NEW `modules/messaging/common/query-hooks/message/utils/is-message-channel-fully-visible-to-viewer.util.ts`, a copy of the fork util used only by our handler.
- EDIT `messaging-query-hook.module.ts` (+2).
- `apply-messages-visibility-restrictions.service.ts` stays **untouched**.
- Include `twentyAttachments` in the restrictable-field trigger and mask it to `null` for a hidden channel, even when queried alone. Keep rawContent/metadata behavior unchanged and leave upstream message visibility service untouched.

**9. Seeds**
- NEW `engine/workspace-manager/dev-seeder/data/constants/message-raw-content-data-seeds.constant.ts`.
- Seed each raw row with `twentyAttachments: []` unless a seed defines a real mapping; add its column to the raw-content seed column list.
- EDIT `dev-seeder/data/services/dev-seeder-data.service.ts` (about +20: batch7; `getRecordSeedsBatches` becomes async). The upstream file is unchanged since v2.55.

**10. Tests** (all `@custom`; see §5)

**11. Upgrade command** (only if Q-U1 = yes): see §4.

---

## 4. Upgrade or migration plan, and legacy rawProviderData

- **The fork shipped no command.** Existing workspaces never get the object; only fresh workspaces and `database:reset` do. That matched the session decision "nothing is in production".
- **Decided (2026-11-18): nothing is in production. No upgrade command, no migration, no `rawProviderData` cleanup.** New workspaces get the object from the standard application; dev workspaces use `npx nx database:reset twenty-server`. The rest of this section is kept only as reference in case that changes.
- **If any real workspace must get it (Q-U1 = yes; not chosen):**
  - NEW `twenty-server/src/database/commands/upgrade-version-command/2-59/2-59-workspace-command-<epoch-ms > 1794548649004>-sync-message-raw-content-object.command.ts`, plus registration in the 2-59 workspace command module (+2).
  - Template: accessGroup's `2-55-…-sync-access-group-object.command.ts`, plus `2-57-…-add-message-attachment-target.command.ts`. The pattern:
    1. `computeTwentyStandardApplicationAllFlatEntityMaps`
    2. `getStandardFlatEntitiesToCreateOrThrow` for the object, fields, indexes, views, view fields, view field groups and page layout (with tabs and widgets) by our UIDs
    3. `validateBuildAndRunLegacyWorkspaceMigration`
    4. dry-run support
  - Caveat: `2-59` is a released version. Placing our command there is the CLAUDE.md rule, but if upstream ships a 2.59.x patch with a later timestamp in `2-59/`, ordering stays correct only while our timestamp is higher. Re-check at each upgrade.
- **No backfill** of historical messages (out of scope).
- **Legacy `Message.rawProviderData`** (field UID `8d6210a5-2195-49bc-b03e-2f9f792f7f45` on object `20202020-3f6b-4425-80ab-e468899ab4b2`): **not checked**. The read-only Postgres MCP returned `ECONNREFUSED 127.0.0.1:5432`; the dev containers were deleted in session e1942e56. Run this on each deployed instance:
  ```sql
  select f."workspaceId", f.name, f."universalIdentifier"
  from core."fieldMetadata" f
  where f."universalIdentifier" = '8d6210a5-2195-49bc-b03e-2f9f792f7f45' or f.name = 'rawProviderData';
  ```
  Cleanup options (plan only):
  - (a) none, if no hits (expected if nothing is deployed);
  - (b) a 2-59 workspace command that deletes that field metadata through the migration runner, which drops the column;
  - (c) a manual `database:reset` for dev-only instances.

---

## 5. Tests and validation

Port as `@custom`, adapting to the new service location:
- `compute-message-raw-content-standard-metadata.spec.ts`
- `apply-message-raw-contents-visibility-restrictions.service.spec.ts`, `is-message-channel-fully-visible-to-viewer.util.spec.ts`
- `build-gmail-email-snapshot.util.spec.ts`, `build-gmail-message-raw-content.util.spec.ts`
- `gmail-get-messages.service.spec.ts` (fork hunk), `gmail-message-outbound.service.spec.ts`
- `messaging-message.service.spec.ts` raw-content cases → **move** to a NEW `messaging-message-raw-content.service.spec.ts`
- `message-raw-content-data-seeds.constant.spec.ts`
- NEW `twentyAttachments` cases, in `messaging-message-raw-content.service.spec.ts`:
  - association match writes the dedicated array with the snapshot node's `partPath` and actual `mimePartId`
  - second-copy fallback (`match: "message"`) stays within the same message/workspace
  - rfc822 children share their ancestor node's `partPath`, retaining each child's `mimePartId` (`match: "ancestor"`)
  - filtered inline images, `.ics` and other unmatched parts create no entries
  - rawContent remains byte-identical to driver output for matched and unmatched messages; no MIME node gains a Twenty key
  - sent messages use ordered filename/size matching (`match: "sent"`); failed middle uploads and size/name mismatches stay unmapped
  - feature flag off and unsupported provider/format persist `[]`
  - stable ordering/deep equality avoids rewriting unchanged mappings; mapping-only changes update the row and re-import clears stale mappings
- Metadata/seeds: field is RAW_JSON, nullable and system-managed; views and seed column/values include it.
- Visibility: mask `twentyAttachments` to `null` for hidden rows, including a query selecting only this field or omitting association ids.
- Integration: `test/integration/google/messaging/message-raw-content.integration-spec.ts`. Add:
  - a separate-field attachment-mapping case with unchanged rawContent;
  - CASCADE on delete;
  - visibility masking of `rawContent`, `metadata` and `twentyAttachments`, including mapping-only selection.
- Regenerate, never hand-copy:
  - `get-standard-object-metadata-related-entity-ids.util.spec.ts.snap`
  - `get-standard-page-layout-metadata-related-entity-ids.util.spec.ts.snap`
  - twenty-shared `standardObjectUniversalIdentifiers.test.ts.snap`
  - application export/sync snapshots if they list standard objects
- Front GraphQL generation: **not needed** (workspace objects are served by the dynamic schema).

Commands (on the implementation checkout):

```bash
NODE_OPTIONS=--max-old-space-size=6144 npx nx build twenty-shared --skip-nx-cache --parallel=1
(cd packages/twenty-server && NODE_OPTIONS=--max-old-space-size=6144 npx tsgo -p tsconfig.json --noEmit)
NODE_OPTIONS=--max-old-space-size=6144 npx jest packages/twenty-server/src/modules/messaging/message-import-manager/drivers/gmail/utils/__tests__/build-gmail-email-snapshot.util.spec.ts --config=packages/twenty-server/jest.config.mjs
#   …one file at a time for each spec above
(cd packages/twenty-server && yarn test:custom)
NODE_OPTIONS=--max-old-space-size=6144 npx nx run twenty-server:test:integration:with-db-reset --parallel=1 -- --testPathPattern=message-raw-content
# lint/format on changed + new files vs the tag (lint:diff-with-main needs a local main branch, which does not exist here)
(cd packages/twenty-server && FILES=$( { git diff --name-only --relative --diff-filter=d twenty/v2.59.3 -- src/ test/; git ls-files --others --exclude-standard -- src/ test/; } | grep -E '\.(ts|tsx)$' | sort -u); npx oxlint -c .oxlintrc.json $FILES && npx oxfmt --check $FILES)
```

Manual check:
1. `npx nx database:reset twenty-server`, then `yarn start`.
2. Connect Gmail with `IS_MESSAGE_ATTACHMENT_ENABLED` on.
3. Sync, then query `messageRawContents`.
4. Compare one `rawContent` with ai-agents output for the same Gmail id.
5. Query `twentyAttachments` as a separate field; resolve its `attachmentId`/`fileId` and locate the raw snapshot node by `partPath`. Verify hidden-channel mapping-only queries return `null`.
6. Send an email and check that its raw row exists.

---

## 6. Conflict surface (upstream files edited)

| File | ~Lines | Why |
|---|---|---|
| twenty-shared `standard-object.constant.ts` | +55 | object block and inverse UIDs (unavoidable for a standard object) |
| twenty-shared `standard-object-fields.constant.ts`, `standard-object-universal-identifiers.constant.ts`, `standard-page-layout-universal-identifiers.constant.ts` | +24 / +1 / +12 | same |
| `create-standard-flat-object-metadata.util.ts` | +45 | object definition |
| `compute-message-standard-flat-field-metadata.util.ts`, `compute-message-channel-message-association-standard-flat-field-metadata.util.ts` | +30 each | inverse relations |
| 10 registration maps and constants (`build-standard-flat-*-maps`, page-layout index, widget map, page-layout constant, search fields, icons) | +1 to +2 each | registration entries |
| `message.workspace-entity.ts`, `message-channel-message-association.workspace-entity.ts` | +3 / +2 | relations |
| `message.type.ts` | +2 | `rawContent` on Message |
| `gmail-get-messages.service.ts` | +35 | import hook. **Hot spot** if upstream touches Gmail fetch |
| `gmail-message-outbound.service.ts`, `send-message-result.type.ts`, `format-sent-message.util.ts` | +45 / +2 / +2 | send path |
| `messaging-save-messages-and-enqueue-contact-creation.service.ts` (+ its module) | +15 / +2 | single call site. **Hot spot**: upstream changed it 5× between v2.55 and v2.59.3 |
| `messaging-query-hook.module.ts` | +2 | handler registration |
| `dev-seeder-data.service.ts` | +20 | seed batch |
| `twenty-server/package.json`, `yarn.lock` | +3 | libmime and test scripts |

Versus the fork, this **removes** about 175 lines of upstream-file edits:
- `MessagingMessageService` +144 (moved to a new service);
- the `ApplyMessagesVisibilityRestrictionsService` refactor +34 (replaced by a new util file);
- all revert churn.

---

## 7. Design questions

- **Q-D1. Snapshot failure during import (fork behavior, flagged as asked).** In the fork, `gmail-get-messages.service.ts` builds the snapshot per message inside `Promise.all`; on error it calls `gmailMessagesImportErrorHandler.handleError(error, messageId)` and returns `undefined`. Consequences:
  - **404/410 from the inline-body loader**: `handleError` returns silently, and the **whole message is skipped** (never imported), even though the message itself was fetched fine.
  - **Any non-HTTP error** (invalid base64url, bad charset, unexpected MIME): it falls through to `throw MessageImportDriverException`, so the **whole batch fails and retries**. One malformed message can block the channel's import indefinitely (a poison message).
  - Options:
    - (a) **recommended:** import the message without `rawContent` and log a warning (raw content is a side product). Optionally record the failure in `metadata`.
    - (b) keep the fork behavior.
    - (c) skip only on 404/410 and import without raw content otherwise.
- **Q-D2. Loader concurrency.** `Promise.all` over a batch calls `attachments.get` with no limit. Upstream throttles attachment fetches (`MESSAGE_ATTACHMENT_FETCH_RATE_LIMIT_*`). Recommended: cap concurrency, e.g. sequential per message.
- **Q-D3. Visibility helper.** Port it as a **new util file** and do not refactor upstream's messages service (recommended, zero conflict), rather than the fork's extraction (+34 in an upstream file).
- **Q-D4. Gmail `attachment_id` in the locator is volatile.** Gmail reportedly returns a different `attachmentId` on each `messages.get`; verify. The snapshot then changes on every re-import of a message with attachments, so "update only when changed" rewrites those rows on each re-fetch. Options:
  - keep it (ai-agents parity);
  - or exclude `attachment_id` from the *change check only*.
  - Upstream itself keys by `partId` for this reason.
- **Q-D5. Other providers** (IMAP, Microsoft, inbound, app ingestion) stay out of scope. The new service is provider-agnostic: a driver opts in by setting `rawContent`. For the mapping, IMAP and Microsoft use their own `externalId` (IMAP body-structure part, Graph attachment id), so a per-provider locator key would be needed later.

## 8. Decisions (2026-11-18) and remaining questions

**Decided:**
- **Q-U1 / Q-U2:** nothing in production. No upgrade command, no migration, no legacy cleanup (Step 11 dropped).
- **Q-M1 (superseded on 2026-11-19):** the original decision stored `twenty_attachments` inside each externalized MIME part. The user-approved separate-field replacement below is authoritative.
- **Q-D1:** keep the fork's failure behavior: 404/410 from the loader skips the message; any other snapshot error fails and retries the batch. The poison-message risk is accepted and documented.
- **Q-M3:** allow the `messageId` + `partId` fallback for other mailbox copies (`match: "message"`).

**Decided 2026-11-19:**
- **Q-M4:** keep `schema_version: 1`. The original rationale was an additive MIME key; the revised design leaves the snapshot unchanged, so no schema bump or ai-agents adaptation is needed.
- **Q-D2:** the snapshot loader fetches `attachments.get` sequentially per message (no unbounded `Promise.all`).
- **Q-D4:** keep the volatile Gmail `attachment_id` in locators and in the change check (full parity; rows with attachments may be rewritten on re-fetch).
- **Q-M2: sent messages are mapped by partId, using an ordered (filename, size) match.**
  - Why it is exact: `GmailMessageOutboundService` composes the MIME with `MailComposer` from `sendMessageInput.attachments` in order (`to-mail-composer-options.util.ts`), so the attachment parts appear in that order. The post-send `messages.get(format: 'full')` (step 5) returns them with Gmail `partId`, `filename` and `body.size`, and the snapshot's externalized nodes carry the same `mime_part_id`, filename and size.
  - Twenty side: `SentMessagePersistenceService.uploadAttachmentFiles` uploads in the same order but **drops failed uploads** (`flatMap`), so `attachmentFiles[i]` is not guaranteed to be input `i`. Index matching alone is unsafe.
  - Rule, in `MessagingMessageRawContentService`, only for a message that carries `attachmentFiles` (the sent path, no `remoteOrigin`):
    1. load the message's `attachment` rows (`targetMessageId`) and their `FileEntity` (id, size), ordered as `attachmentFiles` (by `fileId`);
    2. walk the snapshot's externalized attachment nodes in document order;
    3. consume nodes and files as an order-preserving subsequence: a file matches the next node whose filename equals the file label **and** whose size equals the file size; skipped nodes stay unmapped;
    4. append a separate `twentyAttachments` entry for each match: `{ partPath: node.part_path, mimePartId: node.mime_part_id, attachmentId, fileId, match: "sent" }`, without modifying the node.
  - Anything that does not match (failed upload, size or name mismatch, flag off) stays unmapped. Never guess.
  - No upstream file edit is needed beyond the fork's existing outbound hunk; `Message.attachmentFiles` already exists upstream (`message.type.ts:30`).
  - Tests: two attachments with the same filename and different sizes; a failed middle upload (subsequence skips it); flag off gives an empty mapping array; a size mismatch leaves the node unmapped.

**Revised Q-M1 — user approved 2026-11-19, 13:24 IST:**
- The user requested "keep a separate field in raw message table instead of keeping in the externalized MIME part", asked for the proposal first, then agreed and requested durable documentation for Claude's coordinator resumption.
- **Decision:** dedicated `messageRawContent.twentyAttachments: RAW_JSON`, nullable, containing the array defined in §3 step 7. Its entries are exactly `partPath`, `mimePartId`, `attachmentId`, `fileId`, `match`; field/entry names use camelCase.
- **Reason:** keep the provider snapshot byte-identical and query the Twenty association data independently. This supersedes storage inside MIME nodes; it does not reopen association/message/ancestor/sent matching, Q-M2, Q-M3, Q-D2 or Q-D4.
- **Empty/security semantics:** persisted no-match/flag-off arrays are `[]`; hidden-channel reads return `null`, including selection of this field alone.
- **Implementation consequence:** T1/T2 require a focused new field/view/snapshot extension; revise interrupted T5 persistence/mapping and T6 visibility/seeds, then validate. No upgrade/backfill under the existing dev-only decision. No feature code for the revised design has been implemented or validated yet.
- **Resume:** original 03 implementer thread `01a1f28a-a6e6-71c0-b0b7-8ff9704198eb`, model `gpt-6.1-sol`, effort low. The coordinator stopped T5; its old MIME-enrichment code remains unreviewed in the working tree. Write a replacement task from this contract before resuming it. The old `codex-tasks/03-T5.md` is superseded.

**Still open:** none. The revised storage design is approved; implementation and validation remain pending.

## Original open questions (answered above)

- **Q-U1.** Do any deployed workspaces need `messageRawContent`? The implementation session said "nothing is in production", but this prompt mentions deployed instances. Choose between no command (fresh workspaces and `database:reset` only) and a 2-59 sync command.
- **Q-U2.** Run the `rawProviderData` SQL above on each deployed instance and report hits, so I can pick the cleanup option.
- **Q-M1.** Attachment mapping: M2 (persist in `metadata`, recommended for API consumers), M1 (read-time server util), or defer?
- **Q-M2.** Sent messages: match uploaded attachments to snapshot parts by `filename` + `size`, or leave them unmapped?
- **Q-M3.** Second and later mailbox copies: allow the `messageId` + `partId` fallback, borrowing the first copy's attachment rows (which follows upstream's message-level attachment visibility)? Or map only within the same association?

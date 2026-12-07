# Lock a record against UI edits

**Status:** implemented 2026-12-07 as planned, no deviations, and checked live on the dev stack. Read [FEATURE.md](FEATURE.md) for the summary and the live checks.

**Source reviewed:** `upgrade/2.66` at `f69f52c4892`.

An object can define a BOOLEAN field named `isLockedForUiEdit`. When a record has it set to `true`, the UI treats that record as read-only everywhere it already treats a deleted record or a non-UI-editable object as read-only. Twenty does not create this field. Objects without it behave as today.

This is UI-only, like `isUIEditable`. The server, the API, workflows, logic functions and AI tools ignore the field and keep their normal permissions. No server, shared-type or metadata change.

## Why not an app alone

Checked 2026-12-07 against what an app manifest can declare. No combination gives a per-row, UI-only lock in the native views:

- **Row-level permissions (role RLS):** can deny update where the lock is true, but it is a real permission. It also blocks the API for users on that role. The front does not evaluate RLS predicates per record, so the cells stay editable and the save fails on the server.
- **Validation rules, logic functions or workflows on update:** server-side, so they also block or revert API writes, and only after the user has edited.
- **Widget `conditionalAvailability`:** it can read `currentRecord`, so a record page can hide widgets on locked records. But the FIELDS widget has no read-only option (only RECORD_TABLE `isUIEditable`, FIELD `isUIEditable` for the relation table mode, and FIELDS_GROUP_FROM_RELATION `isReadOnly`). The title header cannot be gated, and nothing applies to table, board or calendar views.
- **Front components:** could render a custom read-only field list on the record page, which is custom UI and still leaves the views editable.
- **Object or field `isUIEditable`:** object- or field-wide, not per row.

## How the gate works today

The front has one read-only chain in `object-record/read-only/`:

- `isObjectMetadataReadOnly`: object `isUIEditable === false`, remote object, or no update permission.
- `useIsObjectReadOnly`: the above, or layout customization mode.
- `useIsRecordReadOnly({ recordId, objectMetadataId })`: `useIsObjectReadOnly || useIsRecordDeleted`. **This is the per-record step.** `useIsRecordDeleted` reads `deletedAt` from the record store.
- `isRecordFieldReadOnly` / `useIsRecordFieldReadOnly`: record read-only, or field `isUIEditable === false`, or field/RLS permissions.

Everything that edits a record in the UI ends up in this chain: `FieldContextProvider`, inline cells, table cells, board and calendar cards (including drag), `RecordFieldList` (show page and expanded relation cards), title and image identifier, rich text editor, Field / Fields / Fields group from relation widgets and their actions, relation section dropdowns.

There is one place that does not call `useIsRecordReadOnly` but repeats it: `RecordTableTr` builds the row context as `isObjectReadOnly || isRecordDeleted`.

So the lock is a third per-record term next to `isRecordDeleted`, added in those two places. No new UI.

## Data: is the field loaded?

The record store only has fields that the query fetched.

| Surface | Query | Has the lock field? |
|---|---|---|
| Show page, side panel record | `buildFindOneRecordForShowPageOperationSignature`, all depth-1 fields | yes |
| Expanded relation card, Fields group from relation | `useRecordShowContainerData` / `useFindOneRecord`, all fields | yes |
| Index table, board, calendar, record table widget | `useRelevantRecordsGqlFields`: visible columns + `id`, identifiers, `position`, `createdAt`, `updatedAt`, `deletedAt` | **only if the column is visible** |
| Relation chips on another record | `buildIdentifierGqlFields`: `id` + identifiers | no (see question 4) |

Fix: `useRelevantRecordsGqlFields` always adds the lock field, like `deletedAt`, when the object has it.

A missing value (not fetched, or `null`) means unlocked. That is the safe default for a UI-only lock.

## Field detection

`isLockedForUiEdit` is a lock field when it is in `objectMetadataItem.readableFields`, `isActive`, and of type `BOOLEAN`. Only readable fields go into queries, so a role that cannot read the field sees the record as unlocked. That matches the UI-only intent and avoids a query error.

The hook itself needs no metadata check. It reads `recordStore[recordId].isLockedForUiEdit === true`, and an object without the field never has that value.

## Implementation

### 1. New fork-owned folder `object-record/record-ui-edit-lock/`

- `constants/RecordUiEditLockFieldName.ts`: `RECORD_UI_EDIT_LOCK_FIELD_NAME = 'isLockedForUiEdit'`.
- `utils/getRecordUiEditLockGqlFields.ts`: given the object, returns `{ isLockedForUiEdit: true }` when it has the lock field (rule above), else `{}`.
- `hooks/useIsRecordLockedForUiEdit.ts`: `({ recordId }) => boolean`, the same `recordStoreFamilySelector` read as `useIsRecordDeleted`.

### 2. Upstream edits, registration points only

| File | Edit |
|---|---|
| `object-record/read-only/hooks/useIsRecordReadOnly.ts` | call the hook, add `\|\| isRecordLockedForUiEdit` |
| `object-record/record-table/record-table-row/components/RecordTableTr.tsx` | same, in `isRecordReadOnly` and the memo deps |
| `object-record/record-field/hooks/useRelevantRecordsGqlFields.ts` | spread `getRecordUiEditLockGqlFields(objectMetadataItem)` next to `deletedAt` |

About 8 changed lines upstream. No change to `isRecordFieldReadOnly`, `isObjectMetadataReadOnly` or any component.

### 3. What this covers with no further change

Table cells and row, board cards and their drag, calendar cards and their drag, show page field list, title and avatar, rich text body, Field, Fields and Fields group from relation widgets, the widget edit actions, relation section add/remove on the locked record, expanded relation cards of a locked related record.

### 4. Not covered, by design

- Server, REST/GraphQL API, workflows, logic functions, AI tools, imports: normal permissions.
- Layout customization: already read-only.
- The field-level `isUIEditable` gate stays independent; a locked record ignores it (it is already read-only).

## Tests

One `@custom` unit case: `useIsRecordReadOnly` returns `true` for a record whose store has `isLockedForUiEdit: true` and `false` when it is `false` or missing. Nothing else; the rest is the existing gate.

## Acceptance on the dev stack

1. Add a BOOLEAN field `isLockedForUiEdit` to Company (custom field, or an app object field).
2. Set it to `true` on one company through the API, with the column hidden in the view.
3. That company: table cells, board card, show page fields, title, Field widgets and drag are read-only. Another company stays editable.
4. The same API update on the locked company still succeeds.
5. Set it back to `false` through the API; the UI becomes editable after refresh (and live, if the SSE update reaches the store).

## Decisions

1. **Detection:** an active BOOLEAN field named exactly `isLockedForUiEdit`, on any object, standard or custom, from Settings or an app. Twenty does not create it.
2. **Whole record:** a locked row is read-only in every field, with no exemptions, for every user, admins included.
3. **Scope is the existing edit gate only:** editing in views (table, board, calendar) and on the record page and its widgets. Nothing else changes:
   - delete, restore, destroy;
   - bulk "Update records";
   - linking or unlinking the record from another record's page;
   - notes, tasks and attachments;
   - the server, API, workflows, imports.
4. **Locking and unlocking** are out of scope. How the field is defined and set is up to whoever adds it.
5. **Unreadable lock field:** if field permissions hide `isLockedForUiEdit` from a role, that role sees rows as unlocked, because the value never reaches the front.
6. **No lock indicator** in v1. A locked record looks like any other read-only record.

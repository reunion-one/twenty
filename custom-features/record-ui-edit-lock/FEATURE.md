# Record UI edit lock

**Status:** implemented on `upgrade/2.66`; checked live on the dev stack. Read [PLAN.md](PLAN.md) for the decisions, the data analysis and why an app alone cannot do this.

**Evidence:** the `upgrade/2.66` source, compared with `twenty/v2.66.3`. Deployment state is not inferred from code.

## Native behavior

The front treats a record as read-only when its object is not UI-editable, the role cannot update it, layout customization is on, or the record is soft-deleted (`useIsRecordReadOnly`). There is no per-record lock.

## Behavior

- An object opts in by defining an active BOOLEAN field named exactly `isLockedForUiEdit`, from Settings or an app. Twenty does not create it.
- A record with the value `true` is read-only in the UI for every user: table, board and calendar cells, card and table row drag, the record page fields, title and body, and the Field, Fields and Fields group from relation widgets, including expanded relation cards of a locked record.
- Dragging a selection leaves its locked records where they are. Lookup columns fetch the linked record's lock, so a locked linked record is read-only there too.
- UI only. The API, workflows, logic functions, imports and permissions ignore the field. Delete, restore, bulk update, linking from another record, notes, tasks, attachments and the command menu are unchanged.
- Views always fetch the field, so a hidden column still locks. A missing value, or a role that cannot read the field, means unlocked.
- Changing the value (for example from a workflow run in the command menu) updates the open page live; no refresh is needed.
- No lock indicator.

## Verify after an upgrade

Check that `useIsRecordReadOnly` is still the per-record gate and that `RecordTableTr` still repeats it, that `RecordTableDraggableTr` still feeds `isDragDisabled` to the sortable, that `startRecordDrag` is still the one place a drag picks up the selection, and that `useRelevantRecordsGqlFields` still builds the view queries and lookup selections. Run the `@custom` spec and the `object-record/read-only` tests. Live-check one locked and one unlocked record in a table with the column hidden, on a board and a calendar (edit, drag, and drag of a selection mixing both), in a lookup column on another object, and on the record page widgets; then lock and unlock from a workflow and confirm the page follows without a refresh, and that an API update on a locked record still works.

## Source map

<details>
<summary>Upstream edits and new files, one file per row</summary>

| File | Change | Reason |
|---|---|---|
| [packages/twenty-front/src/modules/object-record/read-only/hooks/useIsRecordReadOnly.ts](../../packages/twenty-front/src/modules/object-record/read-only/hooks/useIsRecordReadOnly.ts) | upstream edit | Adds the lock as a third per-record term. |
| [packages/twenty-front/src/modules/object-record/record-table/record-table-row/components/RecordTableTr.tsx](../../packages/twenty-front/src/modules/object-record/record-table/record-table-row/components/RecordTableTr.tsx) | upstream edit | The table row repeats the per-record gate instead of calling the hook. |
| [packages/twenty-front/src/modules/object-record/record-field/hooks/useRelevantRecordsGqlFields.ts](../../packages/twenty-front/src/modules/object-record/record-field/hooks/useRelevantRecordsGqlFields.ts) | upstream edit | Always fetches the lock field in views, like `deletedAt`, and for lookup targets. |
| [packages/twenty-front/src/modules/object-record/record-table/record-table-row/components/RecordTableDraggableTr.tsx](../../packages/twenty-front/src/modules/object-record/record-table/record-table-row/components/RecordTableDraggableTr.tsx) | upstream edit | Disables row drag for a locked record. |
| [packages/twenty-front/src/modules/object-record/record-drag/hooks/useStartRecordDrag.ts](../../packages/twenty-front/src/modules/object-record/record-drag/hooks/useStartRecordDrag.ts) | upstream edit | Leaves locked records out of a multi-record drag. |
| [packages/twenty-front/src/modules/object-record/record-ui-edit-lock/constants/RecordUiEditLockFieldName.ts](../../packages/twenty-front/src/modules/object-record/record-ui-edit-lock/constants/RecordUiEditLockFieldName.ts) | new file | The field name. |
| [packages/twenty-front/src/modules/object-record/record-ui-edit-lock/hooks/useIsRecordLockedForUiEdit.ts](../../packages/twenty-front/src/modules/object-record/record-ui-edit-lock/hooks/useIsRecordLockedForUiEdit.ts) | new file | Reads the lock from the record store. |
| [packages/twenty-front/src/modules/object-record/record-ui-edit-lock/utils/hasRecordUiEditLockField.ts](../../packages/twenty-front/src/modules/object-record/record-ui-edit-lock/utils/hasRecordUiEditLockField.ts) | new file | Whether the object has a readable, active BOOLEAN lock field. |
| [packages/twenty-front/src/modules/object-record/record-ui-edit-lock/utils/getRecordUiEditLockGqlFields.ts](../../packages/twenty-front/src/modules/object-record/record-ui-edit-lock/utils/getRecordUiEditLockGqlFields.ts) | new file | Adds the field to view queries when the object has it. |
| [packages/twenty-front/src/modules/object-record/record-ui-edit-lock/utils/getRecordUiEditLockLookupTargets.ts](../../packages/twenty-front/src/modules/object-record/record-ui-edit-lock/utils/getRecordUiEditLockLookupTargets.ts) | new file | Adds the field to lookup target selections when their object has it. |
| [packages/twenty-front/src/modules/object-record/record-ui-edit-lock/__tests__/useIsRecordReadOnly.test.tsx](../../packages/twenty-front/src/modules/object-record/record-ui-edit-lock/__tests__/useIsRecordReadOnly.test.tsx) | new file | `@custom` coverage for locked, unlocked and missing values. |
| [packages/twenty-front/src/modules/object-record/record-ui-edit-lock/__tests__/useStartRecordDrag.test.tsx](../../packages/twenty-front/src/modules/object-record/record-ui-edit-lock/__tests__/useStartRecordDrag.test.tsx) | new file | `@custom` coverage for the multi-record drag filter. |
| [packages/twenty-front/src/modules/object-record/record-ui-edit-lock/__tests__/getRecordUiEditLockLookupTargets.test.ts](../../packages/twenty-front/src/modules/object-record/record-ui-edit-lock/__tests__/getRecordUiEditLockLookupTargets.test.ts) | new file | `@custom` coverage for the lookup selection. |

</details>

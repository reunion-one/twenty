# Temporary record IDs

**Status:** implemented on `upgrade/2.66`; checked live on the local production build, not deployed. Read [PLAN.md](PLAN.md) for the decisions and rollout.

## Native behavior

Fields have two computed defaults, `uuid` and `now`. A text field can only have a fixed default, and a unique field cannot have one at all. A record created without its ID shows as "Untitled".

## Behavior

- A TEXT field can have the computed default `tempId`: `TEMP-` plus 8 random digits, left-padded with zeros. PostgreSQL generates it for each row.
- On create, a missing, null, empty or spaces-only value gets a temporary ID, from the form, API, imports and workflows. A real value is kept.
- The create form shows "Leave empty to get a temporary ID" in such a field.
- `tempId` is allowed on a unique field; fixed defaults there are still rejected. On other field types `tempId` is rejected.
- Clearing the ID of an existing record leaves it blank. Adding the default does not fill existing blanks; making the field required does.
- Apps set `defaultValue: 'tempId'`. From the next SDK release they can import `fieldMetadataDefaultValueFunctionName` and `TEMPORARY_ID_PREFIX` from `twenty-sdk/define`. SDK 2.66.0 prints an "unquoted default" warning for it, which is harmless.
- Code that treats a blank ID as "no real ID yet" must also check for the prefix. `default-web3-app` and `fund-accounting` do this before calling Orbis.

## Verify after an upgrade

Check that `buildInsertRows` in `workspace-repository.ts` is still the one place inserts are built, that `isFunctionDefaultValue` still reads `fieldMetadataDefaultValueFunctionName`, and that the unique-index validator still has the `tempId` exception. Run the `@custom` specs, then create a record with the ID typed and cleared again, and one with a real ID.

## Source map

| File | Change | Reason |
|---|---|---|
| `packages/twenty-shared/src/types/FieldMetadataDefaultValue.ts` | upstream edit | Adds `TEMP_ID: 'tempId'`. |
| `packages/twenty-shared/src/constants/TemporaryIdPrefix.ts` | new file | The `TEMP-` prefix. |
| `packages/twenty-sdk/src/sdk/define/index.ts` | upstream edit | Exports the default names, the prefix and the UI edit lock field name. |
| `packages/twenty-sdk/src/sdk/define/fields/get-field-default-value-warnings.ts` | upstream edit | Names `tempId` in the warning text. |
| `packages/twenty-server/src/engine/metadata-modules/field-metadata/utils/serialize-function-default-value.util.ts` | upstream edit | The SQL expression. |
| `packages/twenty-server/src/engine/metadata-modules/flat-field-metadata/services/flat-field-metadata-type-validator.service.ts` | upstream edit | Text fields only. |
| `packages/twenty-server/src/engine/workspace-manager/workspace-migration/workspace-migration-builder/validators/services/flat-index-metadata-validator.service.ts` | upstream edit | Allows `tempId` on unique fields. |
| `packages/twenty-server/src/engine/twenty-orm/repository/workspace-repository.ts` | upstream edit | Uses the default for blank values on insert. |
| `packages/twenty-front/src/modules/object-record/record-form/components/RecordFormFieldInputs.tsx` | upstream edit | The create-form hint. |
| `packages/twenty-server/test/integration/metadata/suites/field-metadata/temp-id-default-value.integration-spec.ts` | new file | `@custom` coverage; the unit cases sit in the existing specs next to the code. |

# Temporary IDs for records created before their real ID exists

**Status:** implemented 2026-12-22, not deployed
**Source reviewed:** `upgrade/2.66` at `990e0732bca`, and `TWENTY_TEMP_ACCOUNT_IDS.patch` from the production developer handoff (`git apply --check` passes).

## Problem
PMS, Demat and Bank Accounts are often created before their real number exists. That number is also the record's title, so the record shows as "Untitled". The handoff patch fills it in on the server, but nothing in the interface says so.

## Behavior
1. A text field can have the computed default `tempId`, next to today's `uuid` and `now`.
2. **On create**, a missing, empty or spaces-only value becomes `TEMP-` plus 8 random digits, left-padded with zeros. This covers the form, API, imports and workflows. A real ID is kept as entered.
3. **In the create form**, the empty field says "Leave empty to get a temporary ID".
4. **Later**, the user types the real ID over the temporary one. The existing filter "contains TEMP-" lists the records still waiting.

## Implementation
- **Server and shared: take the handoff patch as the base.** It adds the default's name, the SQL, the text-only check, the blank-value handling in `workspace-repository.ts` and a unit test. PostgreSQL generates the value, so bulk creates get a different ID per row.
- **Unique fields (gap in the handoff patch, found during the build):** `flat-index-metadata-validator.service.ts` rejects any default on a unique field when its index is created, so a fresh install would fail. `tempId` is now allowed there; other defaults are still rejected.
- **Create form, `RecordFormFieldInputs.tsx`:** use the new hint as the placeholder when the field's default is `tempId`. Inputs already accept a placeholder.
- **`default-web3-app` (fin-services repo):** set `defaultValue: 'tempId'` on `pmsAccount.accountId`, `dematAccount.dematId` and `bankAccount.accountNo`. All three are already unique.
- **SDK exports (requested during the build):** `twenty-sdk/define` exports `fieldMetadataDefaultValueFunctionName` (`TEMP_ID`), `TEMPORARY_ID_PREFIX` and `RECORD_UI_EDIT_LOCK_FIELD_NAME`, so apps import these strings instead of typing them. The last two move to `twenty-shared/constants`.
- **Orbis callers (found during the build):** the report launcher, the "Download reports" selection and the nightly NAV report treated a blank Account ID as "no Orbis number". They now treat a temporary ID the same way, so it is never sent to Orbis.
- No new table, field type, GraphQL field or upgrade command.

## Decisions
- **Confirmed: 8 random digits, left-padded with zeros**, instead of the handoff's 12. 4213 becomes `TEMP-00004213`, so every ID has the same length. The patch already pads; only the length changes. With 1,000 temporary IDs in use, about 1 create in 100,000 would clash; the unique index rejects it and the user tries again.
- **To confirm: keep the three fields optional**, as the handoff defers that choice. Existing blank records stay blank for now. If a field is made required later, Twenty's own migration fills its blanks from this default.

## Not covered
- Clearing an ID on an existing record leaves it blank, as today. Regenerating it would also mean changing the update and event code.
- No switch in Settings: an app turns this on with `defaultValue`.
- No "temporary" badge: the `TEMP-` prefix already shows it. No custom prefix or running number.
- If a validation rule requires the field, typing and then clearing it in the form can still show that rule's error.
- The SDK release the apps use prints an "unquoted default" warning for `tempId`, and lacks the new exports, until a new SDK is published. Until then the apps keep the literal strings.

## Tests (names end with `@custom`)
- **Server unit:** the patch's insert test, plus `tempId` rejected on a non-text field.
- **Server integration:** create with the ID missing, blank and real; a bulk create gives distinct IDs; a temporary ID can be replaced.
- **Front unit:** the hint shows only for `tempId` fields.
- Then `oxfmt`, `oxlint` and `tsgo` for the changed packages.

## Live check on `local`
Rebuild `prod-stack` and apply `default-web3-app`. Create a Bank Account with the number empty, check the title, replace it with a real number, then run Lock and Unlock.

## Conflict surface
Six upstream server and shared files, one front file, and their tests. Medium risk in `workspace-repository.ts`, which upstream changes often; low elsewhere.

## Rollout (each step needs the owner's go-ahead)
1. Deploy the new server and front build. The current server rejects `tempId`, so this must come first.
2. Apply the three field changes. On `control`, the full `default-web3-app` apply is still blocked by the `accountNo` clash.

## As built
- Front jest 190 passed, server unit 50 passed, integration 12 passed on throwaway databases (new spec plus the existing unique-field spec). `tsgo` clean for shared, SDK, front and server.
- Live on the local production build: applying `default-web3-app` changed only the three defaults. A Bank Account whose number was typed and cleared became `TEMP-46604872`, took a real number, and Lock and Unlock ran.
- Through the API, all three fields generated IDs for missing, null, empty and spaces-only values, kept a real ID and rejected a duplicate one. The "contains TEMP-" filter found the waiting records.
- Not run: the Orbis guards against real Orbis (type-checked only; fund-accounting is not installed on `local`), and a fresh install of `default-web3-app`.

# Lakh and crore number format

**Status:** implemented 2026-12-07 and checked live on the dev stack. Revised 2026-12-08: uppercase `K`, and the currency input groups the Indian way while typing (Decisions 2 and 6). Read [FEATURE.md](FEATURE.md) for the summary and the live checks.

**Source reviewed:** `upgrade/2.66` at `122c009d61d`.

Add an Indian numbering option to the Experience > Number format preference. Full numbers group as `12,34,567.89`; short numbers use `K`, `L` and `Cr` instead of `k`, `m` and `b`. Display only, for the member who picks it.

## How it works today

- The preference is the standard SELECT field `workspaceMember.numberFormat` (Postgres enum `workspaceMember_numberFormat_enum`): `SYSTEM`, `COMMAS_AND_DOT`, `SPACES_AND_COMMA`, `DOTS_AND_COMMA`, `APOSTROPHE_AND_DOT`.
- Front: `localization/constants/NumberFormat.ts` mirrors it. `getNumberFormatFromWorkspaceMember` resolves `SYSTEM` through `detectNumberFormat` (browser separators only), so the state always holds a concrete format.
- Full numbers: `formatNumber` maps the format to an Intl locale (`FORMAT_LOCALE_MAP`). `en-IN` already gives `12,34,567.89` and `1,23,45,678`.
- Short numbers ignore the preference:
  - `formatToShortNumber` (twenty-shared): `1.2k`, `3.4m`, `5b`, one trimmed decimal. Front callers: `CurrencyDisplay` (short is the default), `NumberFieldDisplay` (`shortNumber`), `transformAggregateRawValueIntoAggregateDisplayValue` (footers and aggregate charts; already receives `numberFormat`), `graphFormatters` (`shortNumber` display type). Server: chart dimension labels.
  - `formatNumber({ abbreviate: true })`: `k/M/B` with Lingui suffixes, used by settings, billing and AI usage screens.
- Inputs: `CurrencyInput` masks with `getSeparatorsForNumberFormat` (one separator, groups of three).
- Intl `en-IN` compact notation is not used: it rounds `99,999` to `1L` by significant digits and prints `1.2KCr` above 1,000 crore.

## Behavior

1. **New option** `LAKH_AND_CRORE`, label **"Lakh and crore"**, dropdown example `12,34,567.89` (format `1234567.89`). Other options keep their `1234.56` examples.
2. **Full numbers:** Intl `en-IN`, with the existing decimals settings.
3. **Short numbers:** one trimmed decimal, like `formatToShortNumber`. Tiers are picked after rounding:
   - below 1,000: unchanged (`999`, `12.5`);
   - below 1,00,000: `K` (`1.5K`, `99.9K`);
   - below 1,00,00,000: `L` (`1L` for 99,999, `12.3L`);
   - otherwise `Cr`, with Indian grouping above 1,000 crore (`1.2Cr`, `1,234.5Cr`);
   - negatives keep the sign in front.

   `K`, `L` and `Cr` are fixed in every UI language.
4. **`formatNumber({ abbreviate: true })`** with this format uses the same tiers and suffixes, with its `decimals` option.
5. **Every front-end short path follows the preference:** Currency and Number field short display, aggregate footers and aggregate charts, chart axes and labels. Western formats keep their exact current output.
6. **System settings:** if the browser groups `1234567` as `12,34,567` (comma and dot), detection picks `LAKH_AND_CRORE`.
7. **Currency input while typing:** Indian grouping (`3,80,00,00,00,000`), `.` decimal. imask always groups in threes, so the input uses a `MaskedNumber` subclass for this format.
8. **Any currency:** `$12.3L` for a USD amount. It is a number preference.

## Not changed

- Server chart dimension labels stay western (`1.2m`). They would need the viewer's preference passed into chart-data.
- API, CSV export, imports, workflow outputs and AI tools.
- Chart widget "Short / Full" setting and its labels.

## Implementation

### Server and metadata

- `WorkspaceMemberNumberFormatEnum`: add `LAKH_AND_CRORE`.
- `compute-workspace-member-standard-flat-field-metadata.util.ts`: add the option (new fixed id, label `Lakh and crore`, position 5) to `numberFormat`.
- **Upgrade command** in `2-66`: a workspace command, like `2-61 restore-not-started-workflow-run-status`, that appends the option to the standard field when missing, through `validateBuildAndRunLegacyWorkspaceMigration` and `computeFieldMetadataOptionOperationsForFieldMetadatas`. Real epoch-ms timestamp greater than every timestamp in `2-66`, registered in the 2-66 module. Helpers and constants stay in the version folder. Without it, existing workspaces reject the new value.
- Regenerate the metadata GraphQL types and the client SDK.

### Front

- New fork-owned folder `localization/lakh-crore/` (or the nearest existing convention):
  - the short formatter: `(value, numberFormat) => string`. It delegates to `formatToShortNumber` for every format except `LAKH_AND_CRORE`.
  - The Indian `abbreviate` branch lives here if it does not fit in one line of `formatNumber`.
- Upstream registration edits:
  - `NumberFormat.ts`: add the value.
  - `formatNumber.ts`: `en-IN` in `FORMAT_LOCALE_MAP`; Indian suffixes when `abbreviate` and the format is `LAKH_AND_CRORE`.
  - `detectNumberFormat.ts`: the grouping check.
  - `getNumberFormatFromWorkspaceMember.ts`, `getWorkspaceNumberFormatFromNumberFormat.ts`: map the value.
  - `NumberFormatSelect.tsx`: the option.
  - The four `formatToShortNumber` callers: call the new formatter with the current format. `CurrencyDisplay` and `NumberFieldDisplay` read it from `useNumberFormat`; the aggregate util already has it; `graphFormatters` gets it through its options from the existing callers.
- `getSeparatorsForNumberFormat` needs no change: its default branch is comma and dot.
- `CurrencyInput`: `LakhAndCroreMaskedNumber` (in `localization/lakh-crore/`) overrides imask's `_insertThousandsSeparators` for this format.
- Do not commit the Lingui catalogs.

## Tests

- One `@custom` formatter spec:
  - full form: `12,34,567.89`, `1,23,45,678`;
  - short form: `999`, `1.5K`, `1L` (99,999), `12.3L`, `1.2Cr`, `1,234.5Cr`, a negative;
  - another format's output unchanged.
- One case in `detectNumberFormat.test.ts` for an `en-IN` browser.
- Upgrade command: checked live, not with a spec.

## Acceptance on the dev stack

1. Run the upgrade command on the existing workspace: the option appears in the enum and the metadata; a second run changes nothing.
2. Experience: pick "Lakh and crore". The dropdown shows `12,34,567.89`.
3. Opportunity amounts: short (`$6.7L`, `$1.2Cr`) and full (`6,70,000`) display; editing types `670,000` and shows `6,70,000` after save.
4. Table footer aggregates and a dashboard chart (axes, labels) use L/Cr.
5. Switch back to Commas and dot: everything shows exactly as before.
6. An API read of the amount is unchanged.

## Decisions

1. One new option, not a separate short-number switch. Label "Lakh and crore", value `LAKH_AND_CRORE`.
2. Short tiers K, L, Cr with one trimmed decimal (uppercase K to match L and Cr); above 1,000 crore stays in Cr with Indian grouping.
3. Every front-end short display follows the preference.
4. Server chart dimension labels stay western in v1.
5. System settings detects Indian grouping.
6. The currency input groups the Indian way while typing (revised; it first kept Commas and dot grouping).
7. Applies to every currency.
8. API, exports, imports, workflows and AI tools are unchanged.
9. Only the new option shows the bigger dropdown example.
10. `K`, `L`, `Cr` are not translated.
11. Tests: one `@custom` formatter spec plus one detection case; the upgrade command is checked live.

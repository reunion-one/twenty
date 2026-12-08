# Lakh and crore number format

**Status:** implemented on `upgrade/2.66`; checked live on the dev stack. Read [PLAN.md](PLAN.md) for the decisions and the implementation detail.

**Evidence:** the `upgrade/2.66` source, compared with `twenty/v2.66.3`. Deployment state is not inferred from code.

## Native behavior

Experience > Number format offers System settings, Commas and dot, Spaces and comma, Dots and comma, and Apostrophe and dot. All group digits in threes. Short numbers (`1.2k`, `3.4m`, `5b`) ignore the preference.

## Behavior

- New option **Lakh and crore** (`LAKH_AND_CRORE`), shown as `12,34,567.89` in the dropdown. Full numbers use the `en-IN` grouping (`1,23,45,678`).
- Short numbers use `K`, `L` and `Cr` with one trimmed decimal: `1.5K`, `1L` (for 99,999), `12.3L`, `1.2Cr`, `1,234.5Cr`. The suffixes are not translated.
- Applies to Currency and Number field short display, aggregate footers and board totals, aggregate charts, and chart axes, labels and tooltips, for every currency (`$12.3L`). `formatNumber({ abbreviate })` uses the same tiers.
- Short and abbreviated values round through `Intl`, like the western `formatNumber` path (`115000` shows `1.2L`).
- System settings picks it when the browser groups numbers the Indian way, whatever digits it renders (`en-IN`, `mr-IN`, `bn-IN`).
- The currency input groups the Indian way while typing (`3,80,00,00,00,000`).
- Unchanged: other formats' output, server-built chart dimension labels (still `1.2m`), API, exports, imports, workflows and AI tools.

## Upgrade path

The option is a value of the standard `workspaceMember.numberFormat` SELECT field. New workspaces get it from the standard field definition. Existing workspaces get it from `upgrade:2-66:add-lakh-and-crore-number-format-option`, which appends the option where it is missing (Postgres enum and field metadata). Without it, saving the new value fails there. No front fence: the Ansible deploy is single-instance and runs `upgrade` before the server serves the new UI.

## Verify after an upgrade

Check that `formatToShortNumber` still has the four front callers listed below and no new ones, and that `formatNumber`, `detectNumberFormat` and the two format-preference mappers keep their shape. Run the `@custom` spec and `localization/` tests. Live-check: run the upgrade command twice (second run is a no-op), pick Lakh and crore, check card amounts, board totals and a dashboard chart, then switch back and confirm the western output is unchanged.

## Source map

<details>
<summary>Upstream edits and new files, one file per row</summary>

| File | Change | Reason |
|---|---|---|
| [packages/twenty-server/src/modules/workspace-member/standard-objects/workspace-member.workspace-entity.ts](../../packages/twenty-server/src/modules/workspace-member/standard-objects/workspace-member.workspace-entity.ts) | upstream edit | Adds the enum value. |
| [packages/twenty-server/src/engine/workspace-manager/twenty-standard-application/utils/field-metadata/compute-workspace-member-standard-flat-field-metadata.util.ts](../../packages/twenty-server/src/engine/workspace-manager/twenty-standard-application/utils/field-metadata/compute-workspace-member-standard-flat-field-metadata.util.ts) | upstream edit | Adds the option to the standard field for new workspaces. |
| [packages/twenty-server/src/database/commands/upgrade-version-command/2-66/2-66-upgrade-version-command.module.ts](../../packages/twenty-server/src/database/commands/upgrade-version-command/2-66/2-66-upgrade-version-command.module.ts) | upstream edit | Registers the upgrade command. |
| [packages/twenty-server/src/database/commands/upgrade-version-command/2-66/2-66-workspace-command-1796648886617-add-lakh-and-crore-number-format-option.command.ts](../../packages/twenty-server/src/database/commands/upgrade-version-command/2-66/2-66-workspace-command-1796648886617-add-lakh-and-crore-number-format-option.command.ts) | new file | Adds the option to existing workspaces. |
| [packages/twenty-server/src/database/commands/upgrade-version-command/2-66/constants/lakh-and-crore-number-format-option.constant.ts](../../packages/twenty-server/src/database/commands/upgrade-version-command/2-66/constants/lakh-and-crore-number-format-option.constant.ts) | new file | The option the command appends. |
| [packages/twenty-front/src/modules/localization/lakh-crore/formatToShortNumberWithFormat.ts](../../packages/twenty-front/src/modules/localization/lakh-crore/formatToShortNumberWithFormat.ts) | new file | K/L/Cr tiers; other formats fall back to formatToShortNumber. |
| [packages/twenty-front/src/modules/localization/lakh-crore/LakhAndCroreMaskedNumber.ts](../../packages/twenty-front/src/modules/localization/lakh-crore/LakhAndCroreMaskedNumber.ts) | new file | imask number mask with Indian grouping. |
| [packages/twenty-front/src/modules/localization/lakh-crore/__tests__/formatToShortNumberWithFormat.test.ts](../../packages/twenty-front/src/modules/localization/lakh-crore/__tests__/formatToShortNumberWithFormat.test.ts) | new file | @custom coverage of full, short and abbreviated forms and the input mask. |
| [packages/twenty-front/src/modules/localization/constants/NumberFormat.ts](../../packages/twenty-front/src/modules/localization/constants/NumberFormat.ts) | upstream edit | Adds the format. |
| [packages/twenty-front/src/modules/localization/utils/formatNumber.ts](../../packages/twenty-front/src/modules/localization/utils/formatNumber.ts) | upstream edit | en-IN locale and the abbreviate branch. |
| [packages/twenty-front/src/modules/localization/utils/detection/detectNumberFormat.ts](../../packages/twenty-front/src/modules/localization/utils/detection/detectNumberFormat.ts) | upstream edit | Detects Indian grouping for System settings. |
| [packages/twenty-front/src/modules/localization/utils/detection/__tests__/detectNumberFormat.test.ts](../../packages/twenty-front/src/modules/localization/utils/detection/__tests__/detectNumberFormat.test.ts) | upstream edit | Indian grouping detection cases (Latin and non-Latin digits). |
| [packages/twenty-front/src/modules/localization/utils/format-preferences/getNumberFormatFromWorkspaceMember.ts](../../packages/twenty-front/src/modules/localization/utils/format-preferences/getNumberFormatFromWorkspaceMember.ts) | upstream edit | Reads the stored value. |
| [packages/twenty-front/src/modules/localization/utils/format-preferences/getWorkspaceNumberFormatFromNumberFormat.ts](../../packages/twenty-front/src/modules/localization/utils/format-preferences/getWorkspaceNumberFormatFromNumberFormat.ts) | upstream edit | Writes the stored value. |
| [packages/twenty-front/src/modules/settings/experience/components/NumberFormatSelect.tsx](../../packages/twenty-front/src/modules/settings/experience/components/NumberFormatSelect.tsx) | upstream edit | The dropdown option. |
| [packages/twenty-front/src/modules/ui/field/input/components/CurrencyInput.tsx](../../packages/twenty-front/src/modules/ui/field/input/components/CurrencyInput.tsx) | upstream edit | Uses the Indian mask for this format. |
| [packages/twenty-front/src/modules/ui/field/display/components/CurrencyDisplay.tsx](../../packages/twenty-front/src/modules/ui/field/display/components/CurrencyDisplay.tsx) | upstream edit | Short currency display follows the format. |
| [packages/twenty-front/src/modules/object-record/record-field/ui/meta-types/display/components/NumberFieldDisplay.tsx](../../packages/twenty-front/src/modules/object-record/record-field/ui/meta-types/display/components/NumberFieldDisplay.tsx) | upstream edit | Short number display follows the format. |
| [packages/twenty-front/src/modules/object-record/record-aggregate/utils/transformAggregateRawValueIntoAggregateDisplayValue.ts](../../packages/twenty-front/src/modules/object-record/record-aggregate/utils/transformAggregateRawValueIntoAggregateDisplayValue.ts) | upstream edit | Short aggregates follow the format. |
| [packages/twenty-front/src/modules/page-layout/widgets/graph/utils/graphFormatters.ts](../../packages/twenty-front/src/modules/page-layout/widgets/graph/utils/graphFormatters.ts) | upstream edit | shortNumber chart values follow the format. |
| [packages/twenty-front/src/modules/page-layout/widgets/graph/graph-widget-bar-chart/components/GraphWidgetBarChart.tsx](../../packages/twenty-front/src/modules/page-layout/widgets/graph/graph-widget-bar-chart/components/GraphWidgetBarChart.tsx) | upstream edit | Passes the format to chart formatting. |
| [packages/twenty-front/src/modules/page-layout/widgets/graph/graph-widget-line-chart/components/GraphWidgetLineChart.tsx](../../packages/twenty-front/src/modules/page-layout/widgets/graph/graph-widget-line-chart/components/GraphWidgetLineChart.tsx) | upstream edit | Passes the format to chart formatting. |
| [packages/twenty-front/src/modules/page-layout/widgets/graph/graph-widget-pie-chart/components/GraphWidgetPieChart.tsx](../../packages/twenty-front/src/modules/page-layout/widgets/graph/graph-widget-pie-chart/components/GraphWidgetPieChart.tsx) | upstream edit | Passes the format to chart formatting. |

</details>

Generated files (`twenty-front/src/generated-metadata`, `twenty-client-sdk/src/metadata/generated`) are regenerated, not edited.

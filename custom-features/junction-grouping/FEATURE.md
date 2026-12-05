# Junction widget grouping

**Status:** implemented in the current source. Read [PLAN.md](PLAN.md) for implementation details and preserved decisions.

**Evidence:** current branch source and the commits below. Native-baseline summaries are inferred from the source comparison with `twenty/v2.66.3`; deployment state is not inferred from code.

## Native behavior and desired behavior

Native Field relation tables can list a junction's far-side records, but their settings can select fields from the junction object instead. A TABLE_WIDGET view can also lose SELECT groups while retaining its group-by field.

This fork makes the table and its settings agree on the object they list. Non-morph junction tables normally use the far-side object; a saved one-box view on the junction object keeps that object. A broken or unrelated view resolves to no table. Missing SELECT groups are restored on save even when the group-by field is unchanged: the front saves restored draft groups and the server regenerates groups for an empty TABLE_WIDGET group set.

This repair does not change application ownership of generated groups. The root-cause analysis, decisions and upstream PR notes remain in PLAN.md. New relation tables now use the runtime scope described in relation-path; existing persisted filters stay intact.

## Commits on upgrade/2.66

`0c7cbda2dd5`.

## Verify after an upgrade

Run table-object resolution, settings, layout callbacks, group-repair save and server view side-effect specs, with upstream view-update/save regressions. Live-check far-side columns and grouping; an existing junction-object view; reselecting the same missing group-by; and save/reload. Check non-widget views, non-SELECT grouping and already populated groups remain unchanged. Investigate app synchronization separately if it deletes field-owned groups again.

## Source map

Paths are relative to the repository root. Status compares the current source with `twenty/v2.66.3`; overlapping integration files can appear in more than one feature. Reasons describe the file's role in this feature. The concise behavior above is source-backed; any inference is explicitly labeled.

<details>
<summary>Upstream edits and new files, one file per row</summary>

| File | Change | Reason |
|---|---|---|
| [packages/twenty-front/src/modules/page-layout/hooks/__tests__/useSaveRecordTableWidgetViewsGroupRepair.test.tsx](../../packages/twenty-front/src/modules/page-layout/hooks/__tests__/useSaveRecordTableWidgetViewsGroupRepair.test.tsx) | new file | Regression coverage for use Save Record Table Widget Views Group Repair. |
| [packages/twenty-front/src/modules/page-layout/hooks/useSaveRecordTableWidgetViews.ts](../../packages/twenty-front/src/modules/page-layout/hooks/useSaveRecordTableWidgetViews.ts) | upstream edit | Persists restored draft groups even when the group-by field is unchanged. |
| [packages/twenty-front/src/modules/page-layout/widgets/field/components/FieldWidgetRelationTable.tsx](../../packages/twenty-front/src/modules/page-layout/widgets/field/components/FieldWidgetRelationTable.tsx) | upstream edit | Connects the native Field renderer to the resolved object, runtime scope and creation behavior. |
| [packages/twenty-front/src/modules/page-layout/widgets/field/utils/__tests__/resolveFieldWidgetRelationTableObjectMetadataId.test.ts](../../packages/twenty-front/src/modules/page-layout/widgets/field/utils/__tests__/resolveFieldWidgetRelationTableObjectMetadataId.test.ts) | new file | Regression coverage for resolve Field Widget Relation Table Object Metadata Id. |
| [packages/twenty-front/src/modules/page-layout/widgets/field/utils/resolveFieldWidgetRelationTableObjectMetadataId.ts](../../packages/twenty-front/src/modules/page-layout/widgets/field/utils/resolveFieldWidgetRelationTableObjectMetadataId.ts) | new file | Shares far-side and saved junction-object selection between renderer and settings. |
| [packages/twenty-front/src/modules/page-layout/widgets/record-table/hooks/__tests__/useRecordTableWidgetLayoutCallbacks.test.tsx](../../packages/twenty-front/src/modules/page-layout/widgets/record-table/hooks/__tests__/useRecordTableWidgetLayoutCallbacks.test.tsx) | new file | Regression coverage for use Record Table Widget Layout Callbacks. |
| [packages/twenty-front/src/modules/side-panel/pages/page-layout/components/record-page/SidePanelRecordPageFieldSettings.tsx](../../packages/twenty-front/src/modules/side-panel/pages/page-layout/components/record-page/SidePanelRecordPageFieldSettings.tsx) | upstream edit | Uses the same terminal table object for columns and grouping settings. |
| [packages/twenty-front/src/modules/side-panel/pages/page-layout/components/record-page/__tests__/SidePanelRecordPageFieldSettings.test.tsx](../../packages/twenty-front/src/modules/side-panel/pages/page-layout/components/record-page/__tests__/SidePanelRecordPageFieldSettings.test.tsx) | new file | Regression coverage for Side Panel Record Page Field Settings. |
| [packages/twenty-server/src/engine/metadata-modules/flat-view/utils/__tests__/handle-flat-view-update-side-effect-restore-groups.util.spec.ts](../../packages/twenty-server/src/engine/metadata-modules/flat-view/utils/__tests__/handle-flat-view-update-side-effect-restore-groups.util.spec.ts) | new file | Regression coverage for handle flat view update side effect restore groups.util. |
| [packages/twenty-server/src/engine/metadata-modules/flat-view/utils/handle-flat-view-update-side-effect.util.ts](../../packages/twenty-server/src/engine/metadata-modules/flat-view/utils/handle-flat-view-update-side-effect.util.ts) | upstream edit | Rebuilds empty SELECT groups only for TABLE_WIDGET views. |

</details>

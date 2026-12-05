# Native Field widget relation paths

As built on Twenty v2.66.3. Supersedes T3c.

## Behavior and configuration

The native Field widget retains two settings: `fieldMetadataId` and optional `nestedRelationFieldMetadataId`. Each box accepts a plain many-to-one, plain one-to-many or non-morph junction relation. A junction is a one-to-many relation with a configured plain many-to-one target field on the junction object; runtime resolution also honors upstream `resolveJunctionConfig` reverse-side semantics. The second box selects a field on the first box's far-side object. All nine two-box combinations are supported, including junction → many-to-one, junction → one-to-many and junction → junction.

Every selected field and expanded forward hop must be an active plain `RELATION`; morph selections and morph junctions are rejected. An active inverse may be `RELATION` or `MORPH_RELATION`, including in box two (for example, Report → Attachments or Timeline activities). The resolver selects the reciprocal concrete morph relation, computes its per-target name with upstream `computeMorphRelationGqlFieldName`, and resolves its join column with `computeRelationGqlFieldJoinColumnName` (for example, `targetDemoReportId`). One-hop native Related records behavior, including Attachments scope and creation defaults, remains available. Nested widgets require TABLE display. Two logical boxes expand to at most four physical relations. Settings, DTOs, universal converters and generated metadata types retain their existing format.

The table shows the terminal object's records once each. Inline editing remains available according to ordinary permissions and the widget's editable setting. Unlink and “see all” remain hidden by the existing native Field widget behavior. An unresolved field, inverse, junction or target object renders no table; it never falls back to an unscoped table.

One-box junction views retain upstream behavior: a saved view on the junction object lists that object; otherwise the table lists the far-side object. Existing view filters remain intact. New relation-table views have no seeded current-record scope filter.

## Path and filter construction

`twenty-front/.../page-layout/widgets/field/relation-path/resolveFieldWidgetRelationPath.ts` expands configured fields using `resolveFieldWidgetJunctionConfig` / upstream `resolveJunctionConfig`, then records each physical hop's source/target object, forward/inverse field, inverse relation type and join column. It records the last logical field, its junction create-through configuration and whether the first box fans out.

`twenty-shared/src/utils/filter/relation-path/buildRelationPathFilter.ts` constructs a table-rooted filter by wrapping the source record predicate with the inverse of each forward hop. For the first inverse, a many-to-one uses its join column directly; a one-to-many wraps `{ id: { eq: currentRecordId } }`. Further inverses always nest a relation key. The existing barrel generator exports this pure helper and hop type through `twenty-shared/utils`.

Examples (B is the current Batch id):

```graphql
# Batch ⇄ reports (demoBatchReport) → fund; table demoFund
{ reports: { batchReports: { batchId: { eq: B } } } }
# Batch ⇄ reports → comments; table demoComment
{ report: { batchReports: { batchId: { eq: B } } } }
# Report → attachments; table attachment, per-target innermost inverse
{ targetDemoReportId: { eq: R4 } }
# Comment → report → attachments; table attachment
{ targetDemoReport: { comments: { id: { eq: C4 } } } }
# Batch ⇄ reports → attachments; table attachment
{ targetDemoReport: { batchReports: { batchId: { eq: B1 } } } }
```

Scope is runtime state, outside user filter groups. It is ANDed with user filters, group restrictions, search and view presets. It is never placed in `RecordFilterValueDependencies`, a persisted view filter or an extra view-filter column. That context still carries the original page record for upstream persisted filters. Existing seeded one-hop filters continue through the ordinary filter conversion path; none are migrated or removed.

## Server filter engine

Paths below are relative to `packages/twenty-server/src/engine/`.

| File | Change and constraint |
|---|---|
| `api/common/common-args-processors/filter-arg-processor/constants/max-relation-filter-depth.constant.ts` | Shared depth limit of four physical relations |
| `api/common/common-args-processors/filter-arg-processor/filter-arg-processor.service.ts` | Uses that limit during argument validation; error states the limit |
| `api/common/common-query-parsers/common-query-filter/common-query-filter-field.parser.ts` | Uses correlated EXISTS for to-many, any non-root to-one, and a root to-one whose sub-filter contains another relation |
| `api/common/common-query-parsers/common-query-filter/utils/contains-relation-filter.util.ts` | Detects target-object relation keys, including inside `and`, `or` and `not`; scalar/composite keys are not mistaken for relations |
| `twenty-orm/query-builder/workspace-select-query-builder.ts` | Short unique alias when the composed alias exceeds 50 characters; avoids PostgreSQL's 63-byte truncation making an EXISTS correlate with itself |
| `metadata-modules/page-layout-widget/utils/validate-field-configuration-nested-relation.util.ts` | Calls the relation target resolver; validates far-side ownership, TABLE display and physical length |
| `metadata-modules/page-layout-widget/utils/resolve-field-widget-relation-target.util.ts` | Resolves plain and active non-morph junction targets, including the configured owning side of reverse junctions |

EXISTS prevents duplicates when a hop fans out and ensures nested to-one conditions attach to the correct subquery. A root to-one with no nested relation retains upstream's LEFT JOIN, preserving its NOT and IS NULL behavior. Metadata/read restrictions and per-builder row-level restrictions remain in the existing parser/query-builder flow.

Upstream `relation-field-metadata-gql-type.generator.ts` still omits ONE_TO_MANY filter fields from generated GraphQL input types, although direct execution accepts relation subfilters. No generator change is part of this feature. Verify the deployed GraphQL input contract when porting or live-checking.

## Runtime scope and upstream hook points

Front paths below are relative to `packages/twenty-front/src/modules/`. Feature implementation lives in `page-layout/widgets/field/relation-path/`; upstream files contain integration calls.

| Upstream file | Call's purpose |
|---|---|
| `page-layout/widgets/field/components/FieldWidgetRelationTable.tsx` | `useFieldWidgetRelationPath`: terminal object, scope, creation defaults and Add New visibility; broken path renders null |
| `page-layout/widgets/record-table/components/RecordTableWidgetRendererContent.tsx` | Pass scope/path objects/creation defaults through to the instance provider |
| `object-record/record-table-widget/contexts/RecordTableWidgetContext.ts` | Optional runtime scope, path object ids and direct creation defaults; ordinary tables default to none |
| `object-record/record-table-widget/components/RecordTableWidgetProvider.tsx` | Supply immediate instance context and mount path subscriptions |
| `object-record/record-table-widget/components/RecordTableWidgetContextStoreInitEffect.tsx` | Mirror scope to the context-store instance for actions rendered outside the table tree |
| `object-record/record-index/hooks/useFindManyRecordIndexTableParamsWithoutViewPresetFilter.ts` | Scope row queries and their total counts |
| `object-record/record-index/hooks/useRecordIndexGroupCommonQueryVariables.ts` | Scope grouped rows and grouped SSE query signatures |
| `object-record/record-index/hooks/useRecordIndexGroupsAggregatesGroupBy.ts` | Scope group aggregates; refresh on path operations |
| `object-record/record-table/record-table-footer/hooks/useAggregateRecordsForRecordTableColumnFooter.tsx` | Scope footer aggregates; existing junction listener also refreshes paths |
| `views/hooks/internal/useGetRecordIndexTotalCount.ts` | Scope total-count aggregates and refresh on path operations |
| `object-record/record-index/export/hooks/useRecordIndexExportParameters.ts` | Scope explicit selection/export as well as ordinary row export |
| `object-record/record-index/export/hooks/useRecordIndexLazyFetchRecords.ts` | Scope lazy selected-record fetches |
| `context-store/hooks/useFindManyRecordsSelectedInContextStore.ts` | Scope selected-record previews, including explicit context-store instances |
| `object-record/record-update-multiple/hooks/useUpdateMultipleRecordsActions.ts` | Scope bulk update filters using the originating context-store instance |
| `object-record/record-index/components/RecordIndexContainerContextStoreNumberOfSelectedRecordsEffect.tsx` | Scope Select all's selected-record count |
| `context-store/utils/computeContextStoreGraphqlFilterFromStore.ts` | Scope store-based action filters, including exclusion/select-all and explicit selection |
| `object-record/record-table/virtualization/components/RecordTableVirtualizedSSESubscribeEffect.tsx` | Include scope in the ungrouped table subscription signature |
| `object-record/record-table/components/RecordTableEmptyHasNewRecordEffect.tsx` | Include scope in the empty-table subscription signature |
| `object-record/record-table-widget/hooks/useListenToJunctionRecordOperation.ts` | Attach path refresh independently of junction create-through |
| `object-record/record-table/record-table-body/components/RecordTableRecordGroupSSEReconnectEffect.tsx` | Refetch each grouped row query on path operations |
| `object-record/record-table/hooks/useBuildRecordInputFromFilters.ts` | Add the final inverse's single-parent creation default, preserving field edit restrictions |
| `page-layout/widgets/record-table/hooks/useAddDraftViewForFieldRelationTableWidget.ts` | Allocate an ordinary view snapshot with no seeded scope filter |
| `page-layout/widgets/record-table/hooks/useResolveFieldWidgetRelationTableViewIdChange.ts` | Resolve the path's terminal object before allocating/replacing a view |
| `page-layout/widgets/field/utils/getFieldWidgetRelationTraversal.ts` | Expose terminal object/inverse for existing callers; no nested traversal-filter seeding |
| `page-layout/widgets/field/utils/isFieldWidgetEligibleNestedField.ts` | Admit active plain relation directions; resolved paths validate junctions |
| `page-layout/widgets/field/utils/getFieldWidgetEligibleNestedFields.ts` | Exclude candidates whose complete path cannot resolve |
| `page-layout/widgets/field/utils/resolveFieldWidgetNestedRelation.ts` | Resolve box two on box one's far side and expose its terminal object |
| `side-panel/pages/page-layout/components/dropdown-content/FieldWidgetFieldDropdownContent.tsx` | Populate the submenu from the resolved far-side object |
| `side-panel/pages/page-layout/components/dropdown-content/FieldWidgetLayoutDropdownContent.tsx` | Pass the source field to far-side nested resolution |
| `side-panel/pages/page-layout/components/record-page/SidePanelRecordPageFieldSettings.tsx` | Use the same resolved nested terminal object for field/grouping settings |
| `page-layout/utils/isPageLayoutWidgetReadable.ts` | Call feature-owned readability traversal |

`useRecordTableScopeFilter` is the shared front consumer helper. Upstream query-builder statements stay intact: a separate scoped-filter assignment feeds their consumers. SSE signatures receive a separate memoized scoped signature. Both picker call sites import `isFieldWidgetEligibleNestedField` directly. It uses immediate widget context for rendering and the context-store instance for detached actions, leaving ordinary tables without a scope. `recordTableScopeFilterComponentState` is runtime-only and is not saved in view settings.

## Add New, readability and refresh

| Chain ending | Add New |
|---|---|
| Many-to-one | Hidden; cells remain editable |
| Second box after a one-to-many or junction first box | Hidden because there can be multiple parents |
| Two-box chain ending in a polymorphic inverse, even with one parent | Hidden |
| One-to-many with a single parent and a plain inverse | Shown with the last inverse join column prefilled |
| One-hop Attachments | Native behavior with the concrete inverse join column prefilled |
| Junction with a single parent | Uses upstream junction create-through with that parent |
| Missing single-parent id or an uneditable direct inverse field | Hidden |

For a many-to-one first box, the record store's join id is read only to identify the creation parent. The scope always starts at the original page record; there is no intermediate-record-as-current-record filtering or read request.

Readability walks every physical hop and checks every object, including junctions, and both forward and inverse fields. A polymorphic inverse requires read access to its morph field and the target object; its terminal object also participates in path subscriptions. Existing checks also protect the configured source field for non-relation widgets. Inline/card display still checks the junction's far-side objects. Server query permissions remain authoritative, including row-level restrictions.

`FieldWidgetRelationPathSubscriptions` subscribes to every distinct path object using a per-table query id. SSE operations become ordinary object-operation browser events. `useListenToRelationPathRecordOperation` debounces create/update/delete/restore operations on those objects and feeds existing row/aggregate refresh callbacks. This works when Add New is hidden and when there is no junction create-through. Grouped rows, group aggregates, total counts and footer aggregates participate.

## Tests

Custom descriptions use `@custom`; existing specs are extended except for the new pure resolver/filter builder specs. Coverage includes all logical hop combinations, the two verified demo filter shapes, invalid/morph-forward/inactive paths, polymorphic inverse names and join columns, picker eligibility, denied morph-field/target access, hidden chained morph creation, attachment refresh membership, legacy junction-object views, far-side view creation with no seed, readable objects/fields, Add New visibility and runtime action scope. Parser specs cover nested to-one under to-many, to-many beneath root to-one through boolean groups, four physical relations, the fifth-hop rejection and unchanged root JOIN/null semantics. Query-builder specs cover four long aliases without ancestor collisions.

Path tables build scope through the path filter builder. Ordinary record-filter conversion and the generic nested create-through helper use upstream behavior. Saved filters are never rewritten; reselecting a nested chain allocates a new unseeded view if its existing current-record filter describes a different parent.

## Porting checklist

1. Keep the two existing widget fields and TABLE validation. Do not add DTO/converter/generated config changes or persist scope.
2. Port the shared builder and regenerate its utils barrel; build shared directly before dependent checks.
3. Port the generic server depth, nested EXISTS and alias changes together. Preserve root-level JOIN/null semantics and permission/RLS handling. Recheck to-many GraphQL input generation in the destination version.
4. Port the feature folder. Reuse the destination's junction resolver semantics and guards rather than copying its junction implementation.
5. Reconnect every hook in the runtime-scope table above. Audit new query/count/export/action/empty/SSE consumers added by upstream; user filter OR groups must never absorb the scope.
6. Keep new views unseeded; preserve existing saved filters and one-box junction-object compatibility. Verify view object selection agrees between renderer and settings.
7. Keep fan-out and many-to-one Add New hidden; preserve inline cell editing and field/object creation permissions. Check both grouped and ungrouped creation defaults, including one-hop Attachments with its concrete morph column. Keep chained morph-inverse Add New hidden even with a single parent.
8. Preserve every object/field read check, including the morph inverse field and target object, intermediate-object subscriptions, debouncing and aggregate/group refresh callbacks. A forward hop must remain plain; only the reverse filter may traverse a per-target morph relation.
9. Run direct shared build, uncached package tsgo checks, affected and adjacent upstream specs, oxlint/oxfmt, and `git diff --check`.
10. Live-check both demo chains, both junctions, first-hop many-to-one with a junction last hop, duplicate paths, grouping/count/footer/export/Select all, permission denial at every object/field, and create/update/delete/restore/relink in a second session. Exercise saved one-hop views, save/reload and a null first relation. Check representative EXPLAIN plans at realistic junction cardinality.

## Live evidence

The reviewer reports passing live GraphQL checks on the demo junction objects and all three attachment filter shapes above. Browser checks also pass for C4 Report → Batches (via links) = B2 with Add New, and B1 Reports (via links) → Fund = F1,F2 without Add New (2026-12-05). This is reviewer-provided evidence; the agent has not independently repeated those live calls. Chained Attachments/Timeline activities UI, permissions, grouping, export and multi-session refresh remain in the checklist above.

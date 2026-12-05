# PORT PLAN 05: junction FIELD-widget grouping + missing group repair → upstream twenty v2.59.3

- **Status:** temporary planning note, untracked, do not commit.
- **Base:** `twenty/v2.59.3` (per user, not upstream/main). No worktree.
- **Source:** 22b511f (page-layout and side-panel parts only) and c9b0dc8 (`useSaveRecordTableWidgetViews` and `handle-flat-view-update-side-effect` only).
- **References:** `port-plans/reference/05-junction-grouping/` (`fork-src.diff`, `fork-tests.diff`, `upstream-delta.diff`).

**Verdict:** **both fixes NOT FIXED upstream** (v2.59.3, and upstream/main as of 2026-11-18). Port both as small seams. Fork-only; no upstream PRs (§9).

---

## 1. Status per fix

### Fix A: far-side table object for junction FIELD widgets (22b511f): **NOT FIXED**

| Check | Evidence |
|---|---|
| `FieldWidgetRelationTable.tsx` | **unchanged** v2.55 → v2.59.3. It still resolves the table object inline (`:89-127`): `junctionTargetObjectMetadataId`, `isPersistedViewOnJunctionObject`, `directTableObjectMetadataId`, `isPersistedViewOnAnotherObject`, `getTableObjectMetadataId()` |
| `SidePanelRecordPageFieldSettings.tsx` | **unchanged** v2.55 → v2.59.3. **`:105` `targetObjectMetadataId = nested ? nestedTarget : currentFieldMetadataItem?.relation?.targetObjectMetadata.id`** is the junction object, not the far side the table renders. This is the bug |
| `resolveFieldWidgetRelationTableObjectMetadataId` | absent (`page-layout/widgets/field/utils/` at v2.59.3 has `resolveFieldWidgetJunctionConfig`, `resolveFieldWidgetNestedRelation`, … only) |
| upstream/main after v2.59.3 | #30435 "Add filter and sort settings to record page relation tables" (2026-11-17) refactors the settings panel's view loading (`useRecordTableWidgetInEditModeView`) but **not** the `targetObjectMetadataId` resolution. #30517 adds new field utils, unrelated |
| PRs/issues | `gh search` for "group by junction", "many-to-many group by widget", "record page relation table group by": nothing relevant |

**Repro A on v2.59.3, still fails:**
1. On a record page, add a FIELD widget on a many-to-many junction relation with TABLE display. The table lists **far-side** records.
2. Open the widget settings and choose group by. The group-by and field options list the **junction** object's fields, so a SELECT on the far object can't be chosen. Settings and the rendered table disagree, and grouping does not survive save and reload.

### Fix B: repair missing group rows (c9b0dc8): **NOT FIXED**

| Check | Evidence |
|---|---|
| Server `handle-flat-view-update-side-effect.util.ts` | Changed only by #30312 (passes `flatFieldMetadataOptionMaps` into `computeFlatViewGroupsOnViewCreate`). **Still `if (!hasMainGroupByFieldMetadataIdChanged) return sideEffectResult;` (`:41-43`)**, so groups are never regenerated when the group-by field is unchanged |
| Front `useSaveRecordTableWidgetViews.ts` | Changed only by #30485 (filter and filter-group fields `?? undefined` → `?? null`). **`hasViewSettingsChanges` (`:112-117`) is still a pure deep-equal**, so re-selecting the same group field sends no `view` settings, and the server side effect never runs. `:161` says "The server regenerates view groups from mainGroupByFieldMetadataId", which upstream relies on |
| PRs/issues | "view groups missing", "table widget group": only #22966 (2026-07, the original feature) |

**Repro B on v2.59.3, still fails:** a TABLE_WIDGET view whose `viewGroups` rows are gone but whose `mainGroupByFieldMetadataId` is a SELECT. Re-selecting the same group field shows preview groups (client draft). On save the front skips view settings (equal), and the server skips regeneration (unchanged), so the groups disappear again on reload.

---

## 2. Gap table

| Our piece | Upstream v2.59.3 | Action |
|---|---|---|
| NEW `resolveFieldWidgetRelationTableObjectMetadataId.ts` (41 lines) | absent | **port as new file**, with one tweak: use the existing `isUsableJunctionConfig` (`object-record/record-field/ui/utils/junction/isUsableJunctionConfig.ts`) instead of `!junctionConfig.isValid` (house rule: reuse helpers; same semantics) |
| `FieldWidgetRelationTable.tsx` inline logic → util (fork: −38/+20, also rewrote `isJunctionTable`) | inline | **adapt, smaller seam**: replace only the `tableObjectMetadataId` computation (`:108-127`: `directTableObjectMetadataId`, `isPersistedViewOnAnotherObject`, `getTableObjectMetadataId`) with the util call. **Keep** upstream's `junctionTargetObjectMetadataId`, `isPersistedViewOnJunctionObject`, `junctionTableObjectMetadataId`, `isJunctionTable` lines untouched (the fork rewrote `isJunctionTable` only because it deleted those locals) |
| `SidePanelRecordPageFieldSettings.tsx`: util + `resolveFieldWidgetJunctionConfig` + `useViewById` | not present | **port** (+3 imports, replace `:105-108` with about 18 lines) |
| `useSaveRecordTableWidgetViews.ts` `shouldRestoreMissingGroups` (+7) | absent | **port** as-is (+1 import entry `ViewType`, +6) |
| Server `shouldRestoreMissingWidgetGroups` (+17) | absent | **port**, re-anchored around #30312's `flatFieldMetadataOptionMaps` arg (no logic change) |
| Fork appended `@custom` to an **upstream** test title (`useSaveRecordTableWidgetViews.test.tsx` "should include relationTargetFieldMetadataId…") | upstream test exists | **drop**. Don't rename upstream tests |
| Fork appended 137 lines to upstream `useSaveRecordTableWidgetViews.test.tsx` and 31 lines to upstream `from-update-view-input-to-flat-view-to-update-or-throw.util.spec.ts` | upstream files | **move into NEW test files** (zero edits to upstream specs) |
| New test files (`resolveFieldWidgetRelationTableObjectMetadataId.test.ts`, `SidePanelRecordPageFieldSettings.test.tsx`, `useRecordTableWidgetLayoutCallbacks.test.tsx`) | absent | **port** (`useRecordTableWidgetLayoutCallbacks`, `useViewById`, `useRecordTableWidgetViewFieldItems` all exist at v2.59.3) |
| Test expectations affected by #30485 | filters now send `null`, not `undefined` | **adapt** expected upsert inputs in ported tests (`viewFilterGroupId`, `subFieldName`, `relationTargetFieldMetadataId`, … `?? null`) |

---

## 3. Ordered steps (paths under `packages/`)

**Fix A**
1. NEW `twenty-front/src/modules/page-layout/widgets/field/utils/resolveFieldWidgetRelationTableObjectMetadataId.ts` (about 41 lines, from 22b511f). Use `isUsableJunctionConfig` for the invalid-junction rule.
2. EDIT `twenty-front/src/modules/page-layout/widgets/field/components/FieldWidgetRelationTable.tsx` (about +11/−20):
   - +1 import.
   - Replace `:108-127` (`directTableObjectMetadataId` … `const tableObjectMetadataId = getTableObjectMetadataId();`) with `const tableObjectMetadataId = resolveFieldWidgetRelationTableObjectMetadataId({ relationObjectMetadataId, junctionConfig, viewObjectMetadataId: persistedView?.objectMetadataId, nestedRelationFieldMetadataId, nestedRelationTargetObjectMetadataId: resolvedNestedRelation?.nestedRelationTargetObjectMetadataItem.id });`.
   - Lines `:89-106` stay as upstream.
3. EDIT `twenty-front/src/modules/side-panel/pages/page-layout/components/record-page/SidePanelRecordPageFieldSettings.tsx` (about +20/−4):
   - +3 imports (`resolveFieldWidgetJunctionConfig`, the new util, `useViewById`).
   - Replace the `:104-108` comment and `targetObjectMetadataId` with `useViewById(currentViewId ?? null)`, `resolveFieldWidgetJunctionConfig(...)` and the util call (fork hunk verbatim).

**Fix B**

4. EDIT `twenty-front/src/modules/page-layout/hooks/useSaveRecordTableWidgetViews.ts` (+7):
   - `ViewType` in the existing `~/generated-metadata/graphql` import (+1).
   - `shouldRestoreMissingGroups` const (+5) before `hasViewSettingsChanges` (`:112`).
   - `|| shouldRestoreMissingGroups` (+1).
5. EDIT `twenty-server/src/engine/metadata-modules/flat-view/utils/handle-flat-view-update-side-effect.util.ts` (about +16/−2):
   - Import `FieldMetadataType`, `ViewType` from `twenty-shared/types` (modify line 1).
   - +1 import `findFlatEntityByIdInFlatEntityMaps` (exists at v2.59.3).
   - `shouldRestoreMissingWidgetGroups` (TABLE_WIDGET, `fromFlatView.viewGroupIds.length === 0`, group-by field type SELECT) and widen the early return (`:41`).
   - Keep #30312's `flatFieldMetadataOptionMaps` arg untouched.

**Tests** (step 6): see §5.

---

## 4. Migrations / upgrade commands

None. Front-end logic plus a server side-effect rule only. Existing broken widgets heal on their next save (Repro B). No backfill command; see Q3.

---

## 5. Tests and validation

New `@custom` test files only:

| New file | Content (from fork) |
|---|---|
| `twenty-front/.../page-layout/widgets/field/utils/__tests__/resolveFieldWidgetRelationTableObjectMetadataId.test.ts` | 8 cases: far side for a junction view; far side before persist; keep a junction-object view; reject an unrelated view; reject an invalid junction; direct relation; nested precedence; broken nested gets no fallback |
| `twenty-front/.../side-panel/pages/page-layout/components/record-page/__tests__/SidePanelRecordPageFieldSettings.test.tsx` | far-side field and group-by options for a junction FIELD widget; reselecting a readable far-side field restores preview groups |
| `twenty-front/.../page-layout/widgets/record-table/hooks/__tests__/useRecordTableWidgetLayoutCallbacks.test.tsx` | replace and clear native draft groups without changing junction traversal filters |
| NEW `twenty-front/.../page-layout/hooks/__tests__/useSaveRecordTableWidgetViewsGroupRepair.test.tsx` (moved out of the upstream test file) | repair missing groups, then reload FIELD-widget grouping with its junction filter (`relationTargetFieldMetadataId`). Expectations updated to #30485's `null`s |
| NEW `twenty-server/.../flat-view/utils/__tests__/handle-flat-view-update-side-effect-restore-groups.util.spec.ts` (moved out of the upstream `from-update-view-input…spec.ts`) | regenerates SELECT groups for a groupless TABLE_WIDGET with an unchanged group-by. Negative cases: non-TABLE_WIDGET, non-SELECT, existing groups → no side effect |

Commands (implementation checkout on v2.59.3, after `yarn install`):

```bash
NODE_OPTIONS=--max-old-space-size=6144 npx nx build twenty-shared --skip-nx-cache --parallel=1
(cd packages/twenty-front && NODE_OPTIONS=--max-old-space-size=6144 npx tsgo -p tsconfig.json --noEmit)
(cd packages/twenty-server && NODE_OPTIONS=--max-old-space-size=6144 npx tsgo -p tsconfig.json --noEmit)

npx jest packages/twenty-front/src/modules/page-layout/widgets/field/utils/__tests__/resolveFieldWidgetRelationTableObjectMetadataId.test.ts --config=packages/twenty-front/jest.config.mjs
npx jest packages/twenty-front/src/modules/side-panel/pages/page-layout/components/record-page/__tests__/SidePanelRecordPageFieldSettings.test.tsx --config=packages/twenty-front/jest.config.mjs
npx jest packages/twenty-front/src/modules/page-layout/widgets/record-table/hooks/__tests__/useRecordTableWidgetLayoutCallbacks.test.tsx --config=packages/twenty-front/jest.config.mjs
npx jest packages/twenty-front/src/modules/page-layout/hooks/__tests__/useSaveRecordTableWidgetViewsGroupRepair.test.tsx --config=packages/twenty-front/jest.config.mjs
npx jest packages/twenty-server/src/engine/metadata-modules/flat-view/utils/__tests__/handle-flat-view-update-side-effect-restore-groups.util.spec.ts --config=packages/twenty-server/jest.config.mjs

# regression guards: upstream's own specs on the touched code
npx jest packages/twenty-front/src/modules/page-layout/hooks/__tests__/useSaveRecordTableWidgetViews.test.tsx --config=packages/twenty-front/jest.config.mjs
npx jest packages/twenty-server/src/engine/metadata-modules/flat-view/utils/__tests__/from-update-view-input-to-flat-view-to-update-or-throw.util.spec.ts --config=packages/twenty-server/jest.config.mjs
npx jest packages/twenty-front/src/modules/page-layout/widgets/field --config=packages/twenty-front/jest.config.mjs

# lint/format on changed + new files vs the tag (lint:diff-with-main needs a local main branch, which does not exist here)
for P in twenty-front twenty-server; do (cd packages/$P && FILES=$( { git diff --name-only --relative --diff-filter=d twenty/v2.59.3 -- src/; git ls-files --others --exclude-standard -- src/; } | grep -E '\.(ts|tsx)$' | sort -u); [ -z "$FILES" ] || { npx oxlint -c .oxlintrc.json $FILES && npx oxfmt --check $FILES; }); done
```

Manual: run Repro A (preview, save, reload; grouping and the current-record junction filter persist) and Repro B (re-select the same group field; groups reappear and persist after reload).

**Regression trace (default Twenty):**
- **FieldWidgetRelationTable rendering is unchanged.** The util's table-object result equals upstream's inline logic for every input the component gets. The "invalid junction" rule never fires there, because `FieldWidget.tsx:145-148` returns `null` for unusable junction configs before rendering the table.
- **Settings panel.** Only junction FIELD widgets change: they now show far-side fields, matching the table. Direct and nested relations resolve exactly as before. Unusable junctions hide the settings, matching the widget, which renders nothing.
- **Front save (Fix B).** It adds one view-settings upsert, only when the persisted widget view has 0 groups and the draft has groups. That is an idempotent server call.
- **Server (Fix B).** Scoped to `TABLE_WIDGET` views with 0 groups and a SELECT group-by. Index views (`TABLE`, `KANBAN`, …) are untouched. Other updates to such a widget view (e.g. filters) also regenerate its missing groups, which is the intended repair.

---

## 6. Conflict surface

| Upstream file | Lines | Why unavoidable / risk |
|---|---|---|
| `FieldWidgetRelationTable.tsx` | about +11/−20 | Single source of truth for rendering and settings. Unchanged upstream v2.55 → main so far |
| `SidePanelRecordPageFieldSettings.tsx` | about +20/−4 | the actual bug. **Risk:** upstream/main #30435 already rewrote the hook block right above `:105`, so expect an adjacent-hunk conflict at the next upgrade (trivial) |
| `useSaveRecordTableWidgetViews.ts` | +7 | front half of the repair; hot file (#30485) |
| `handle-flat-view-update-side-effect.util.ts` (server) | about +16/−2 | server half of the repair; moderately hot (#30312) |

Zero edits to upstream test files (fork had +138 and +31; moved to new files).

---

## 7. Upstream PRs

**Decided: no upstream PRs** (Q4). Fork-only port.

---

## 8. Root cause of missing groups (Q2; static read of v2.59.3, not yet confirmed at runtime)

**Most likely cause: view groups inherit the group-by field's app ownership, and an app sync deletes them.**

1. `metadata-modules/flat-view-group/utils/compute-flat-view-groups-on-view-create.util.ts:58-59,79-80` sets each generated group's `applicationUniversalIdentifier = mainGroupByFieldMetadata.applicationUniversalIdentifier`. That is the **field's** app, not the view's.
2. When the SELECT field belongs to an installed app, its widget view groups therefore count as that app's entities. Nothing in the app's manifest declares them.
3. `application-manifest-apply.service.ts:34` defaults `inferDeletionFromMissingEntities = true`. `build-all-flat-entity-operation-record-by-metadata-name-from-from-to.util.ts:64-91` deletes every app-owned entity missing from the manifest. Its two exemptions don't cover these groups:
   - `isSystemSideEffectFlatEntity`: false, because groups from view create/update carry `isSystemSideEffect: false`.
   - `canManifestExpressFlatEntity`: true for `viewGroup`.
4. Result: the next deploy/sync of that app deletes the groups. The view keeps `mainGroupByFieldMetadataId`, which is exactly Repro B.
5. Standard-app-owned SELECT fields: the standard full sync (`synchronizeTwentyStandardApplicationOrThrow`, also deletion-inferring) runs only at workspace creation and dev seed, so this is unlikely outside dev reseeds.
6. Ruled out: `upsertViewWidget` cannot drop groups on its own (read in `reference/05-junction-grouping/view-widget-upsert.service.v2.59.3.ts`).

**Verify at runtime (DB was down during planning):**
```sql
-- widget views that lost their groups, and who owns the group-by field
select v.id, v.name, f.name as group_field, fa."universalIdentifier" as field_app
from core.view v
join core."fieldMetadata" f on f.id = v."mainGroupByFieldMetadataId"
left join core.application fa on fa.id = f."applicationId"
where v.type = 'TABLE_WIDGET' and v."deletedAt" is null
  and not exists (select 1 from core."viewGroup" g where g."viewId" = v.id and g."deletedAt" is null);
```
Then, in a dev workspace: group a widget by an app-owned SELECT, check that `viewGroup.applicationId` equals the app's id, run `app deploy`/sync for that app, and confirm the rows are gone. Column names are from memory; check them against the schema before running.

**Prevention (not in scope; recorded only).** Stamping groups with the **view's** `applicationUniversalIdentifier` in `compute-flat-view-groups-on-view-create.util.ts` would stop the deletion. It is a change to upstream ownership semantics with wider blast radius, so it is out of scope while we only port the repair (Fix B).

---

## 9. Decisions

- **Q1 → replace only the `tableObjectMetadataId` computation** in `FieldWidgetRelationTable` (smaller seam; see step 2).
- **Q2 → investigated** (§8). The port remains repair-on-save; prevention is not in scope.
- **Q3 → no repair script.** Broken widgets heal on their next save.
- **Q4 → no upstream PRs.**


## As built on 2.66

As built on Twenty v2.66.3. Native Field widget relation paths are specified in [relation-path](../relation-path/PLAN.md).

### Behavior

A non-morph junction Field table lists the junction's far-side target object. Its field and group-by settings use that same object. An existing one-box view saved on the junction object keeps listing the junction object. Broken junction configuration or an unrelated saved view produces no table. Group-by choices and preview groups follow the selected table object.

New native Field relation-table views are unscoped views: the widget supplies its current-record relation scope at runtime. Existing views keep their persisted filters, including upstream's `relationTargetFieldMetadataId` junction filter. Saving grouping preserves those filters; no migration or filter deletion is involved.

A `TABLE_WIDGET` view with a SELECT group-by can repair missing groups on save, even when the selected field has not changed. The front saves the view when its persisted groups are empty but its draft has groups. The server regenerates missing groups for a SELECT group-by on a `TABLE_WIDGET` view. Index views, other group-by types and views with existing groups keep their ordinary behavior.

### Hook points

| File | Responsibility |
|---|---|
| `packages/twenty-front/src/modules/page-layout/widgets/field/utils/resolveFieldWidgetRelationTableObjectMetadataId.ts` | Shared table-object selection for settings and legacy one-box views |
| `packages/twenty-front/src/modules/side-panel/pages/page-layout/components/record-page/SidePanelRecordPageFieldSettings.tsx` | Far-side column and grouping settings; resolved nested paths use their terminal object |
| `packages/twenty-front/src/modules/page-layout/widgets/field/components/FieldWidgetRelationTable.tsx` | Calls the relation-path hook for the table object, runtime scope and creation behavior |
| `packages/twenty-front/src/modules/page-layout/widgets/field/relation-path/` | Path expansion and legacy one-box junction-object compatibility |
| `packages/twenty-front/src/modules/page-layout/hooks/useSaveRecordTableWidgetViews.ts` | Save when missing persisted groups have been restored in the draft |
| `packages/twenty-server/src/engine/metadata-modules/flat-view/utils/handle-flat-view-update-side-effect.util.ts` | Regenerate missing SELECT groups on a TABLE_WIDGET view |

No schema change, backfill or repair script is required. Affected grouping is repaired on the next save. App synchronization can still delete groups owned by the group-by field's application when those groups are absent from its manifest; changing group ownership is outside this feature.

### Tests and porting

Keep the specs for `resolveFieldWidgetRelationTableObjectMetadataId`, `SidePanelRecordPageFieldSettings`, `useRecordTableWidgetLayoutCallbacks`, `useSaveRecordTableWidgetViewsGroupRepair`, and `handle-flat-view-update-side-effect-restore-groups`, plus upstream view save/update specs.

Port the two save/side-effect conditions into the destination's view update flow, preserving its metadata option arguments and null handling. Port object selection through the relation-path mechanism, keeping legacy junction-object views supported. Live-check far-side columns/grouping, reselecting a missing group-by, save/reload, and an existing seeded junction view. Verify separately whether app synchronization still deletes field-owned groups; the repair does not change application ownership semantics.

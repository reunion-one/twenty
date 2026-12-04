# PORT PLAN 04: "Fields from relation" widget (fork: related record fields) → upstream twenty v2.59.3

- **Status:** temporary planning note, untracked, do not commit.
- **Base:** `twenty/v2.59.3` (94d33cb). No worktree; implementation location to be decided at approval.
- **Source:** 10df3ba5e33 (feature, 75 files) + 6efad58 (settings crash fix) on `origin/feat/linked-record-fields-group`.
- **References:** `port-plans/reference/04-related-record-fields/` (`10df3ba.diff`, `10df3ba.msg-stat.txt`, `6efad58.diff`).

**Verdict:** **NOT LANDED upstream.** Port as a renamed widget type, **`FIELDS_FROM_RELATION`**, with the UI label **"Fields from relation"**. The fork's 75-file patch applies mechanically to v2.59.3 except for 3 files: `getWidgetTitle`, `SidePanelPagesConfig` and `instance-commands.constant`.

---

## 0. Rename (decided)

Upstream already uses both names the fork used, for other things:

| Fork word | Upstream meaning at v2.59.3 / main |
|---|---|
| related record | `RelatedRecordPath` (record-access permissions, settings UI `SettingsObjectRelatedRecordPath*`), `SidePanelCreateRelatedRecordPage`, `WidgetActionRelatedRecord`; main #30517 adds a **"Related records"** group to the widget picker |
| linked record | timeline activity `linkedRecordId` / `linkedRecordCachedName` |
| lookup | main #30439 "Lookup columns" (`isLookupColumnsEnabled`) |

"fields from relation", `fieldsFromRelation` and `FIELDS_FROM_RELATION` have **0 hits** on upstream/main.

| Fork | Port |
|---|---|
| `WidgetType.RELATED_RECORD_FIELDS`, `configurationType: 'RELATED_RECORD_FIELDS'` | `FIELDS_FROM_RELATION` |
| `RelatedRecordFieldsConfiguration` (TS + GraphQL `__typename`) | `FieldsFromRelationConfiguration` |
| DTO `related-record-fields-configuration.dto.ts` | `fields-from-relation-configuration.dto.ts` |
| validator `validate-related-record-fields-flat-page-layout-widget-for-creation.util.ts` | `validate-fields-from-relation-flat-page-layout-widget.util.ts` (used for create **and** update, so drop "for-creation") |
| folder `page-layout/widgets/related-record-fields/`, components `RelatedRecordFields*` | `page-layout/widgets/fields-from-relation/`, `FieldsFromRelation*` |
| `SidePanelPages.RelatedRecordFieldsSettings = 'related-record-fields-settings'` | `FieldsFromRelationSettings = 'fields-from-relation-settings'` |
| `getRelatedRecordFieldsWidgetRecordSources`, `RecordSourceSelect` | `getFieldsFromRelationSources`, `FieldsFromRelationSourceSelect` |
| `linkedRecordId` local in the widget | `pointedRecordId` (avoids the timeline word) |
| integration spec `linked-record-fields-widget.integration-spec.ts` | `fields-from-relation-widget.integration-spec.ts` |
| UI: "Related record fields" / "Group fields from a linked record" | **"Fields from relation"** / "Fields of the record this one points to, e.g. a person's company" |
| UI: "Record source", "Search relations", "No related record sources found" | "Record source" (kept, decided), "Search relations", "No record sources found" |
| Toast: `Pick a source for "<title>" before saving` | unchanged (matches "Record source") |
| Server msgs `Invalid related record fields setting`, … | `Invalid fields from relation setting`, … |

**No data migration** (decided): nothing is live; dev DBs that ran the fork's 2-55 command get reset.

---

## 1. Upstream status (Phase 1)

**NOT LANDED.** Evidence:

| Check | Result |
|---|---|
| `twenty-shared/src/types/page-layout/WidgetType.ts` | identical v2.55 → v2.59.3 (26 types, none related or linked) |
| server `widget-configuration-type.type.ts` | identical v2.55 → v2.59.3 |
| `FieldsConfiguration` (shared `PageLayoutWidgetConfiguration.ts:115`) | still `{configurationType, viewId, newFieldDefaultVisibility, shouldAllowUserToSeeHiddenFields}`: no record source or relation option |
| FIELDS widget dir log v2.55..v2.59.3 | only #29402 (hide No-Access fields), casts, lingui, rename commits. No relation traversal |
| `gh search` "related record fields", "linked record fields", "fields from relation", "relation fields widget", "related record widget" | nothing matching. #30164 (closed issue) asks for related-record fields as **table columns** |

**Closest upstream capabilities, point by point:**

| Need | FIELD widget on a many-to-one relation | Lookup columns (#30472 server in v2.59.3; front #30439 on main only) | Ours |
|---|---|---|---|
| Where | record page | table views | record page |
| Shows | the linked record as a card/chip | **one** field of the linked record per column | a grouped, editable **list** of the linked record's fields |
| Edit linked record's fields inline | no | per cell (main) | yes, with the related object's permissions |
| Groups, hidden fields, "More (n)" | no | n/a | yes (reuses the FIELDS widget hooks) |
| Morph relation sources | relation picker | no | yes, one entry per morph target, labelled "Field · Object" |
| Read-only toggle | `isUIEditable` | n/a | `isReadOnly` |
| `nestedRelationFieldMetadataId` | only one-to-many, two hops away, tables | n/a | n/a |

**Recommendation:** keep our separate widget type. Extending upstream's FIELDS config with a `relationFieldMetadataId` would make every FIELDS code path aware of a second record, which is a much bigger seam into hot upstream files. Our extras (read-only toggle, morph sources, save guard, Cancel restoring the baseline) stay inside our type. Nothing to propose upstream (no upstream PRs, per the plan 05 decision).

**Future conflict to expect (main, after v2.59.3):** #30517 replaces the inline add-widget chooser with a single "Add widget" row and splits the side-panel picker into "This record" and "Related records". Both picker files we register into change there.

---

## 2. Gap table

| Fork piece | v2.59.3 | Action |
|---|---|---|
| shared `WidgetType` (+1), `PageLayoutWidgetConfiguration` (+10), `SidePanelPages` (+1), `types/index.ts` (+1), `getPageLayoutWidgetHeightBehavior` (+1) | unchanged since fork base (index.ts: export-list churn only) | **port renamed** |
| server enum, DTO, config-type validator map, `validate-widget-configuration-input`, `flat-page-layout-widget-type-validator.service`, universal⇄flat conversions | unchanged since fork base | **port renamed**, new files keep our names |
| `all-metadata-required-metadata-for-validation` (+`pageLayout`, `view` on `pageLayoutWidget`) | 6 upstream commits; `pageLayoutWidget` entry at `:109` still lacks both | **port** (+2) |
| `page-layout-reset.service`, `fields-widget-upsert.service` "treat like FIELDS" | unchanged / 2 commits, applies cleanly | **port renamed** |
| `page-layout-update.service` view deletion on `viewId` change | #30312 touched the file, hunk applies | **port, scoped to our type** (§6) |
| instance command 2-55 `…1794974870221` | n/a | **do not copy**; regenerate in `2-59/` |
| generated `generated-metadata/*`, client-sdk `metadata/generated/*` | 41–64 upstream commits | **regenerate**, never copy |
| front registrations (renderer, prerender list, typename map, fragment, `buildTabWidgetLayouts`, `isWidgetConfigurationOfType`, side-panel page config/types/utils, header info, `useOpenWidgetSettingsInSidePanel`) | unchanged except `SidePanelPagesConfig` (import-order shift) | **port renamed**; re-anchor `SidePanelPagesConfig` |
| `getWidgetTitle` case | #29916 narrowed it to titled chart/iframe/rich-text types; FIELD/FIELDS cases removed | **drop** our hunk (nothing calls it with our type) |
| inline chooser `RecordPageAddWidgetSection` (+17, test +13) | unchanged in v2.59.3; **deleted/rewritten by #30517 on main** | **port** (decided: both menus). Known throw-away at the next upgrade |
| side-panel picker `SidePanelPageLayoutRecordPageWidgetTypeSelect` (+57) | 2 commits, applies | **port**, but move the 35-line create handler into our folder (§3 step 12) |
| save guard in `useSaveLayoutCustomization` (+34/−3) | unchanged | **port as a new util** + about 8-line call site |
| shared FIELDS-widget hooks 1–5 | unchanged since fork base | see §6: keep 1, 2, 5 as is (justified); keep 3+4 as is (justified, coupled) |
| 6efad58 (`useObjectMetadataItemById('')` → optional find) | `SidePanelFieldsLayoutSubPage` unchanged | **port** (applies to our settings + the shared sub-page) |
| new widget folder (13 files) + 7 test files | absent | **port renamed** |
| integration spec | dir exists | **port renamed** |

---

## 3. Ordered steps (paths under `packages/`; sizes from the fork diff)

**Shared types**
1. EDIT `twenty-shared/src/types/page-layout/WidgetType.ts` (+1), `…/PageLayoutWidgetConfiguration.ts` (+10, `FieldsFromRelationConfiguration` + union entry), `types/SidePanelPages.ts` (+1), `types/index.ts` (+1 export), `utils/pageLayout/getPageLayoutWidgetHeightBehavior.ts` (+1) and its test (+1).
2. `npx nx build twenty-shared --skip-nx-cache`.

**Server**
3. EDIT `page-layout-widget/enums/widget-configuration-type.type.ts` (+1).
4. NEW `page-layout-widget/dtos/fields-from-relation-configuration.dto.ts` (about 47). EDIT `…/constants/all-widget-configuration-type-validator-by-widget-configuration-type.constant.ts` (+2), `…/utils/validate-widget-configuration-input.util.ts` (+7).
5. NEW `flat-page-layout-widget/validators/utils/validate-fields-from-relation-flat-page-layout-widget.util.ts` (about 164; rules unchanged: active RELATION/MORPH_RELATION MANY_TO_ONE on the layout's object, targets the widget object, RECORD_PAGE layout, view on widget object, booleans, UUID). EDIT `…/services/flat-page-layout-widget-type-validator.service.ts` (+5), `flat-entity/constant/all-metadata-required-metadata-for-validation.constant.ts` (+2).
6. EDIT conversions: `flat-page-layout-widget/utils/from-page-layout-widget-configuration-to-universal-configuration.util.ts` (+37) + spec (+22), `workspace-migration-runner/…/from-universal-configuration-to-flat-page-layout-widget-configuration.util.ts` (+38).
7. EDIT services: `page-layout-reset.service.ts` (+2), `fields-widget-upsert.service.ts` (+6), `page-layout-update.service.ts` (+22, scoped; §6).

**Migration**
8. `npx nx run twenty-server:database:migrate:generate --name add-fields-from-relation-widget-type --type fast`. It writes a new `2-59/2-59-instance-command-fast-<epoch>-…ts` against v2.59.3's current enum and registers it in `instance-commands.constant.ts`. Check the timestamp is greater than `1794606690417`.

**GraphQL generation**
9. Start the server, then `npx nx run twenty-front:graphql:generate --configuration=metadata` and `npx nx run twenty-client-sdk:generate-metadata-client`.

**Front-end registrations** (each +1 to +12, renamed from the fork)
10. `page-layout/constants/PrerenderablePageLayoutWidgetTypes.ts`, `…/WidgetConfigurationTypenameByConfigurationType.ts`, `page-layout/graphql/fragments/pageLayoutWidgetFragment.ts` (+8), `page-layout/utils/buildTabWidgetLayouts.ts`, `page-layout/widgets/components/WidgetContentRenderer.tsx` (+4), `side-panel/pages/page-layout/utils/isWidgetConfigurationOfType.ts` (+7), `…/types/PageLayoutSidePanelPage.ts`, `…/utils/getPageLayoutIcon.ts`, `…/getPageLayoutPageTitle.ts`, `…/isPageLayoutSidePanelPage.ts`, `side-panel/components/hooks/usePageLayoutHeaderInfo.ts`, `side-panel/hooks/useOpenWidgetSettingsInSidePanel.ts` (+12), `side-panel/constants/SidePanelPagesConfig.tsx` (+5, re-anchored). **Skip** `getWidgetTitle.ts`.

**New widget folder** `twenty-front/src/modules/page-layout/widgets/fields-from-relation/`
11. Components `FieldsFromRelationWidget`, `…Record`, `…FieldList`, `…FieldItem`, `…InlineCellAnchoredPortal`, `…CellHoveredPortal`, `…CellEditModePortal`, `…Settings`, `…SourceSelect`; hook `useCreateFieldsFromRelationWidget`; utils `createDefaultFieldsFromRelationWidget`, `getFieldsFromRelationSources`. Fork content renamed; include 6efad58's `useObjectMetadataItems().find` fix in `…Settings`.
12. NEW `hooks/useCreateFieldsFromRelationWidgetFromPicker.ts`, holding the fork's 35-line `handleCreateRelatedRecordFieldsWidget` callback. EDIT `SidePanelPageLayoutRecordPageWidgetTypeSelect.tsx` to about +15 (import, hook call, `ListItemButton` with `IconRelationManyToOne`). There is no canonical icon for this concept in `icon-dictionary.md`; `IconRelationManyToOne` is the upstream many-to-one relation icon.
13. EDIT `page-layout/widgets/components/RecordPageAddWidgetSection.tsx` (+17) and its test (+13) (decided: both menus).

**Settings (shared FIELDS editor)**
14. EDIT `widgets/fields/components/FieldsConfigurationEditor.tsx` (+12/−?) and `FieldsWidgetGroupsDraftInitializationEffect.tsx` (+10) for the optional `objectNameSingular` prop, plus `side-panel/pages/page-layout/components/SidePanelFieldsLayoutSubPage.tsx` (fork +17, incl. 6efad58). These are optional props, and FIELDS callers don't pass them.

**Shared hooks** (§6): `useCreatePendingFieldsWidgetViews` (+13), `useDuplicateFieldsWidgetForPageLayout` (+8), `useRefreshPageLayoutAfterReset` (+21), `useSetIsPageLayoutInEditMode` (+21), `useInitializeFieldsWidgetGroupsDraft` (+30/−?), `useGetNewFieldDefaultVisibility` (+5).

**Save guard**
15. NEW `fields-from-relation/utils/findUnconfiguredFieldsFromRelationWidget.ts` (about 20; draft → first widget missing relation or view). EDIT `layout-customization/hooks/useSaveLayoutCustomization.ts` to about +8/−3 (loop over active layouts, call util, toast, return).

**Tests**: step 16, see §5.

---

## 4. Upgrade / migration plan

- One **fast instance command**, generated in `2-59/` (step 8). It recreates `core.pageLayoutWidget_type_enum` with v2.59.3's values plus `FIELDS_FROM_RELATION`. Generated `down` restores the enum.
- No workspace command, no data conversion (decided: nothing live). Dev DBs that ran the fork's 2-55 command (enum contains `RELATED_RECORD_FIELDS`): `npx nx database:reset twenty-server`.
- Regenerated: front `generated-metadata/{graphql,schema}.ts`, client-sdk `src/metadata/generated/{schema.graphql,schema.ts,types.ts}`.
- New `t`/`msg` strings: do **not** run lingui extract/compile or commit catalogs.

---

## 5. Tests and validation

All new tests keep `@custom` in the `describe` name. The fork's front tests move from upstream test files into our folder where possible:

| Fork test | Port |
|---|---|
| 5 folder tests + `…SettingsLifecycle.test.tsx` (6efad58) + sources util test | port renamed into `fields-from-relation/**/__tests__/` |
| `useSaveLayoutCustomization.test.tsx` (+187, upstream file) | move to NEW `fields-from-relation/utils/__tests__/findUnconfiguredFieldsFromRelationWidget.test.ts` + keep one toast case in a NEW `layout-customization/hooks/__tests__/useSaveLayoutCustomizationFieldsFromRelation.test.tsx` |
| `useRefreshPageLayoutAfterReset.test.tsx` (+88), `useSetIsPageLayoutInEditMode.test.tsx` (+36), `useInitializeFieldsWidgetGroupsDraft.test.tsx` (+67): upstream files | move into NEW sibling files `*.fieldsFromRelation.test.tsx` (zero edits to upstream specs) |
| `RecordPageAddWidgetSection.test.tsx` (+13, no `@custom`) | port into the upstream file (it changes with step 13 anyway) |
| server conversion spec (+22) | port into the upstream spec (it is the util's own spec) |
| integration spec (save+reload, morph target, reject unconfigured, reject collection, replace deletes abandoned view) | port renamed. Add one case: **a FIELDS widget update with a changed `viewId` keeps the old view** (proves the §6 scoping) |

```bash
cd /home/sudipta/twenty-development   # (or the approved implementation location)
export NODE_OPTIONS=--max-old-space-size=6144
npx nx build twenty-shared --skip-nx-cache
npx jest packages/twenty-shared/src/utils/pageLayout/__tests__/getPageLayoutWidgetHeightBehavior.test.ts --config=packages/twenty-shared/jest.config.mjs
# front, one file at a time
for f in $(git ls-files -o -m 'packages/twenty-front/src/**/*.test.ts*' | grep -i -E 'fieldsFromRelation|fields-from-relation|RecordPageAddWidgetSection'); do npx jest $f --config=packages/twenty-front/jest.config.mjs; done
# regression guards: upstream specs of every shared file we touch
npx jest packages/twenty-front/src/modules/page-layout/hooks/__tests__/useRefreshPageLayoutAfterReset.test.tsx packages/twenty-front/src/modules/page-layout/hooks/__tests__/useSetIsPageLayoutInEditMode.test.tsx packages/twenty-front/src/modules/page-layout/widgets/fields/hooks/__tests__/useInitializeFieldsWidgetGroupsDraft.test.tsx packages/twenty-front/src/modules/layout-customization/hooks/__tests__/useSaveLayoutCustomization.test.tsx --config=packages/twenty-front/jest.config.mjs
npx jest packages/twenty-server/src/engine/metadata-modules/flat-page-layout-widget/utils/__tests__/from-page-layout-widget-configuration-to-universal-configuration.util.spec.ts --config=packages/twenty-server/jest.config.mjs
npx nx run twenty-server:test:integration:with-db-reset --testPathPattern='page-layout/(fields-from-relation-widget|failing-page-layout)' --parallel=1
# typecheck (direct, avoids stale Nx cache)
(cd packages/twenty-front && npx tsgo -p tsconfig.json --noEmit); (cd packages/twenty-server && npx tsgo -p tsconfig.json --noEmit)
npx nx fmt twenty-front && npx nx fmt twenty-server
```

**Manual QA (seed workspace):** Person page → Add widget → "Fields from relation" → pick Company → the Company fields render and edit. Then check:
- morph source (e.g. a Note/Task target);
- read-only toggle blocks hover/edit;
- restricted relation hides the widget;
- change source then Cancel restores;
- save without a source shows the toast;
- **regression:** add, duplicate, reset and cancel a normal "Fields group" widget.

---

## 6. Conflict surface and shared-behavior changes

**Shared FIELDS-widget behavior.** Each change below is justified or scoped:

| # | Change | Affects FIELDS ("Fields group")? | Decision |
|---|---|---|---|
| 1 | `useCreatePendingFieldsWidgetViews`: pending = view id not persisted (was widget id) | Equivalent for FIELDS. A persisted FIELDS widget keeps its viewId; new/duplicated widgets get new ids for both. Only difference: a persisted widget whose draft gains a **new** viewId now gets its view created, which is the correct outcome. Needed because our source change gives the **same** widget a fresh viewId | **keep** (+13) |
| 2 | `useDuplicateFieldsWidgetForPageLayout`: `sourceWidget.objectMetadataId ?? page` | No: FIELDS widgets are created with `objectMetadataId` = page object (`useCreateRecordPageFieldsWidget.ts:51`). Mirrors upstream's own `useCreatePendingFieldsWidgetViews.ts:56-57` | **keep** (+8) |
| 3 | `useRefreshPageLayoutAfterReset`, `useSetIsPageLayoutInEditMode` also clear the **persisted** group/ungrouped/editor-mode states | Neutral: both already clear `hasInitialized…`, so init rebuilds the persisted baseline from server data right after. Upstream's location-change task (`useExecuteTasksOnAnyLocationChange.ts:83-111`) already does the same clearing. Required by #4 | **keep** (+21, +21) |
| 4 | `useInitializeFieldsWidgetGroupsDraft` no longer overwrites an existing persisted baseline | Neutral for FIELDS: every upstream path that re-runs init (reset, edit-mode entry, navigation) now clears persisted first (#3), and save writes persisted directly (`useSaveFieldsWidgetGroups.ts:112-130`). Only our source change re-runs init with a baseline present, which keeps Cancel working | **keep** (+30) |
| 5 | `useGetNewFieldDefaultVisibility` accepts both config types | additive | **keep** (+5) |
| 6 | server `page-layout-update.service`: old view deleted when a widget's `viewId` changes | Fork applied it to FIELDS too. It runs inside upstream's orphan cleanup (`collectOrphanedViewIdsFromRemovedWidgets`), which keeps any view still used by another active widget. Still a behavior change for API clients that swap a FIELDS widget's view | **scope** the new loop to `FIELDS_FROM_RELATION` (+1 condition). Keep `updatedWidgetById.get(widget.id) ?? widget` (needed so the "still used" pass sees the new viewId) |

**Upstream files touched** (about 45; all registration-sized except those below):

| File | Lines | Risk |
|---|---|---|
| `RecordPageAddWidgetSection.tsx` + test | +17, +13 | **certain conflict**: main #30517 rewrites it. Resolution at next upgrade: drop our entry |
| `SidePanelPageLayoutRecordPageWidgetTypeSelect.tsx` | about +15 (handler moved to our hook) | **conflict**: main #30517 regroups the picker. Our item belongs in its new "Related records" group |
| `useSaveLayoutCustomization.ts` | about +8/−3 | low |
| `useInitializeFieldsWidgetGroupsDraft.ts`, `useRefreshPageLayoutAfterReset.ts`, `useSetIsPageLayoutInEditMode.ts` | +30, +21, +21 | low (0 upstream commits since v2.55) |
| `page-layout-update.service.ts` | about +22 | moderate (#30312 touched it) |
| `FieldsConfigurationEditor`, `FieldsWidgetGroupsDraftInitializationEffect`, `SidePanelFieldsLayoutSubPage` | +12, +10, +17 | low |
| `instance-commands.constant.ts` | +2 (generated) | hot file, append-only |
| generated GraphQL + client-sdk | regenerated | always regenerate on conflict |

---

## 7. Decisions and open questions

**Decided**
- Name: **Fields from relation** / `FIELDS_FROM_RELATION` (§0).
- Keep a separate widget type; don't extend FIELDS. No upstream PRs.
- Nothing live: no data migration; reset dev DBs.
- Both add-widget menus, like the fork (accepting the #30517 conflict).
- Shared changes 1–5 kept with justification; 6 scoped to our type.
- `getWidgetTitle` hunk dropped; save guard and picker handler moved into our folder.
- Settings copy keeps "Record source" (Q2).
- Implementation location: decided after all plans are done (Q1).

**Open**: none.

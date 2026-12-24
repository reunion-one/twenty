# Conditional tab order on record pages

**Status:** implemented on `upgrade/2.66`; checked live on the local production build, not deployed. Read [PLAN.md](PLAN.md) for the decisions, the layout editor table and the rollout.

## Native behavior

A record page tab has one fixed `position`. A condition can hide its widgets, but nothing can move the tab.

## Behavior

- `position` in `definePageLayoutTab` and in the tabs of `definePageLayout` is a number, a formula or a `ruleExpression` that returns a number. Example: `if(status == 'CLOSED', 5, 50)`.
- The formula runs once, when the page has loaded the record. Tabs don't move while the page is open. Reloading or opening the page again runs it again.
- **Normal position:** the formula's value on an empty record, worked out at sync. The layout editor uses it. The page uses it when the formula gives no number or reads a field that is hidden from the user or not loaded. Write the usual place as the last value.
- Sync refuses a branch that is not a number, an unknown name, `previous`, and layouts other than record pages.
- A formula also reads `now`, `currentDevice` and `currentRole`.
- Moving or pinning the tab in the layout editor stops its formula until the tab or the layout is reset. Other edits keep it. On such a layout, a move changes only the moved tab's number.
- The API has one field, as in the SDK: `position` is a number or the formula's text in GraphQL, REST and live events, for reads and writes. A write runs the same checks as sync.
- A number or formula that a user sets on another app's tab is an override, like any other tab property. It survives app updates and goes away on reset.
- On such a layout the tabs appear only when the record has loaded, so the right tab opens first. Other layouts are unchanged.

## Verify after an upgrade

- Check whether upstream added conditional tab positions, or a condition on the tab itself.
- `usePageLayoutRenderableTabs` must stay the only place that orders the tabs of a record page.
- `position` and `positionFormula` must always be overridden together, and `positionFormula` must never leave the server: the tab DTO, the live metadata event and the manifest export all turn the pair into one `position`.
- The metadata store keeps the raw API value. `transformPageLayout` must stay the only place that splits it into a number and a formula.
- Run the `@custom` specs named below.

## Source map

| File | Change | Reason |
|---|---|---|
| `packages/twenty-shared/src/application/pageLayoutManifestType.ts`, `pageLayoutTabPositionFields.ts` | edit, new file | Formula in the manifest; the two extra names. |
| `packages/twenty-sdk/src/sdk/define/page-layouts/` | upstream edit, new resolver | Accepts a formula and stores its text. |
| `packages/twenty-server/src/engine/core-modules/application/application-manifest/utils/resolve-page-layout-tab-position-or-throw.util.ts` | new file | Compiles, type-checks and runs the formula on an empty record. |
| `.../application-manifest/converters/from-*-page-layout-tab*`, `.../utils/reconstruct-page-layouts-manifest.util.ts` | upstream edit | Writes the formula back on export. |
| `packages/twenty-server/src/engine/metadata-modules/page-layout-tab/`, `flat-page-layout-tab/`, `page-layout/services/` | upstream edit | `positionFormula` column (storage only), the `PageLayoutTabPosition` scalar, override pairs; moves, updates and copies. |
| `packages/twenty-server/src/engine/subscriptions/metadata-event/utils/resolve-metadata-event-record.util.ts` | upstream edit | Live updates send the single `position`. |
| `packages/twenty-server/src/database/commands/upgrade-version-command/2-66/*1798089595522*`, `*1798089595525*` | new files | Add the column, also on databases that already finished 2.66. |
| `packages/twenty-front/src/modules/page-layout/utils/computePageLayoutTabPositions.ts`, `components/PageLayoutTabPositionsEffect.tsx`, `states/pageLayoutTabPositionsComponentState.ts` | new files | Compute the positions once per page opening. |
| `.../page-layout/utils/splitPageLayoutTabPosition.ts`, `transformPageLayout.ts`, `convertPageLayoutDraftToUpdateInput.ts`, `states/pageLayoutsWithRelationsSelector.ts` | new file, upstream edits | Split the API value on load; send the formula back on save. |
| `packages/twenty-front/codegen-metadata.cjs`, `packages/twenty-client-sdk/src/generate/generate-metadata-client.ts` | upstream edit | Type the scalar as `number \| string`. |
| `.../page-layout/components/PageLayoutRendererContent.tsx`, `hooks/usePageLayoutRenderableTabs.ts` | upstream edit | Wait for the record; order the tabs. |
| `.../page-layout/utils/reorderTabInDraft.ts`, `hooks/useMovePageLayoutTab.ts`, `useSetAsPinnedTab.ts`, `useDuplicatePageLayoutTab.ts` | upstream edit | A move changes one tab on a layout with a formula and stops its formula. |
| `packages/twenty-front/src/pages/settings/layout/SettingsLayoutPageLayoutDetail.tsx` | upstream edit | Lists tabs with a formula last. |
| `packages/twenty-docs/developers/extend/apps/layout/page-layouts.mdx` | upstream edit | Docs, English only. |

Main specs: `resolve-page-layout-tab-position-or-throw.util.spec.ts`, `page-layout-tab-position.scalar.spec.ts`, `transformPageLayout.test.ts`, `computePageLayoutTabPositions.test.ts`, `PageLayoutRendererContent.test.tsx` and `successful-manifest-update-page-layout-tab.integration-spec.ts`.

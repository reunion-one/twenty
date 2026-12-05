# Configurable fields on Field widget cards

**Status:** planned 2026-12-05, not implemented.

**Source reviewed:** `upgrade/2.66` at `172e2a8dc82` (Twenty `v2.66.3` plus the fork's custom commits). The card path below is identical to `twenty/v2.66.3`.

When a relation Field widget uses the Card layout, each related record can be expanded to show its fields. Today that list is fixed in code. This feature lets a layout editor choose, per related object, which fields an expanded card shows, in what order and in which groups. It uses the same editor as the Fields and Fields group from relation widgets.

## Decisions

1. **One card view per target object.** A view belongs to one object, and a morph relation can point at several objects, so the widget stores a list of card views (`cardViewIds`), one per object. A plain relation or a junction is the one-object case of the same design.
2. **Default until configured.** An object without a card view keeps today's list. Existing widgets look the same until someone configures them.
3. **Side panel:** a **Fields** row appears under **Layout** when the layout is Card, like the existing Table layout row.
   - One target object: the row opens the fields editor directly.
   - Several target objects (morph): the row first lists the target objects, each marked **Default** or **Custom**. Picking one opens the editor for that object.
4. **The editor** is the existing fields editor: show or hide fields, order, groups. Expanded cards render groups the way the Fields group from relation widget does; group headers appear only when there is more than one group.
5. **Reset to default** in each object's editor removes that object's view from `cardViewIds`. Its cards return to today's list; other objects keep their setups. The view record itself is left in place, hidden, like a replaced Fields view; no deletion code.
6. **New target objects** added to a morph relation later appear in the list as Default.
7. **Switches, set once per widget** (revised 2026-12-05 after the first live check): the Field widget gets the same three optional settings as Fields widgets, `shouldAllowUserToSeeHiddenFields` ("Display More fields button"), `isLabelWidthAutoFit` ("Fit labels to content") and `newFieldDefaultVisibility` ("Set fields created in the future as visible"). They apply to every configured card view of the widget; objects on the default list keep today's rendering. The title field stays out of card views, because the card row's chip already shows it. Editing in an expanded card follows the related object's normal permissions, as today.
8. **Side panel layout, copied from the Fields group settings:**
   - Fields row under Layout: Card, with the widget's total visible field count on the right ("N visible fields"; an object on the default list counts its default fields).
   - Fields page:
     - **one target object:** a "Layout" row with "N visible fields" opening the editor, then the three switches, then **Reset to default at the very end**, shown only when the object has a card view;
     - **morph:** one row per target object with its own "N visible fields", then the three switches. Selecting an object opens its editor, with Reset to default at the very end of that page, shown only when the object has a card view.
   - Reset is placed last so its appearing and disappearing never shifts the field list. It uses the same item styling as the widget settings' Reset to default (no selected-state background).

## How the card works today

```
FieldWidget (Layout: Card)
  ├─ FieldWidgetRelationCard          plain relation
  ├─ FieldWidgetMorphRelationCard     morph relation
  └─ FieldWidgetJunctionRelationCard  junction (read-only rows)
        ▼
  FieldWidgetRelationRecordsCard      relationRecords[] = { record, objectNameSingular, fieldMetadataId }
        ▼
  RecordDetailRelationRecordsListItem (only rendered inside these widget cards)
        └─ expanded: RecordFieldList  every readable non-relation field except the title, createdAt
                                      and deletedAt, sorted by API name (useFieldListFieldMetadataItems)
```

The fields editor and its save path are tied to one view per widget:
- **Front end:** draft states (`fieldsWidgetGroupsDraftComponentState`, ungrouped fields, editor mode, persisted copies) are maps keyed by widget id. `FieldsConfigurationEditor`, `FieldsWidgetGroupsDraftInitializationEffect` and `useFieldsWidgetGroupsForDisplay` take that key as `widgetId`.
- **Saving:** `useSaveFieldsWidgetGroups` sends `upsertFieldsWidget({ widgetId, groups | fields })` for each key. On the server, `FieldsWidgetUpsertService.upsertFieldsWidget` accepts FIELDS and FIELDS_GROUP_FROM_RELATION widgets and writes to `widget.configuration.viewId`.
- **View creation:** `useCreatePendingFieldsWidgetViews` creates a `FIELDS_WIDGET` view for each new Fields widget view id before the layout is saved. It is called from `useSaveLayoutCustomization` and `useSavePageLayout`.

## Placement: least merge conflict

The fork's rule (from the earlier port plans):
- new behaviour lives in fork-owned files;
- upstream files get registration-point edits only: a type or DTO field, an enum or config entry, one call site;
- shared upstream behaviour changes only where the new keys or widget type reach it.

- **Front end:** all new code goes in a new folder, `packages/twenty-front/src/modules/page-layout/widgets/field/card-fields/`, next to the fork's `relation-path/` folder.
- **Server:** new logic goes in new util files beside the code it extends.
- **Fork-owned files may change freely:** the fields-group-from-relation folder, `FieldsWidgetLabelWidthProvider` and the other files listed in that feature's source map.

## Implementation

### 1. Configuration: `cardViewIds` (upstream, registration points)

- `twenty-shared/src/types/page-layout/PageLayoutWidgetConfiguration.ts`: add `cardViewIds?: string[] | null` to `FieldConfiguration`.
- `field-configuration.dto.ts`: add it as a nullable `[String]` GraphQL field with `@IsOptional()` and `@IsUUID('all', { each: true })`.
- Universal identifier conversion, both directions, in the FIELD cases of:
  - `from-page-layout-widget-configuration-to-universal-configuration.util.ts`
  - `from-universal-configuration-to-flat-page-layout-widget-configuration.util.ts`

  Map each id the way the FIELD case maps `viewId`. Put the mapping in one new util per direction if it is more than a line, and call it from the case.
- No new widget-configuration validator. The write path in step 2 is the boundary that matters, and the conversion above already throws for a view that doesn't exist.
- The existing `viewId` stays for the Table layout. Card views never use it.

### 2. Saving fields for a card view: `upsertFieldsWidget`

- `UpsertFieldsWidgetInput` (upstream): add an optional `viewId` (UUID).
- New util `resolve-fields-widget-upsert-target.util.ts`, next to the service. Given the widget and the input `viewId`, it returns `{ viewId, shouldIncludeLabelIdentifierField }` or throws the existing `FIELDS_WIDGET_NOT_FOUND` / `VIEW_NOT_FOUND` exceptions:
  - FIELDS or FIELDS_GROUP_FROM_RELATION widget: today's behaviour. A given `viewId` must equal `configuration.viewId`.
  - FIELD widget: `viewId` is required, must be in `configuration.cardViewIds`, and must be a `FIELDS_WIDGET` view. The type check stops a widget from listing an ordinary table view and rewriting its fields.
  - `shouldIncludeLabelIdentifierField` is false for card views (decision 7).
- `FieldsWidgetUpsertService.upsertFieldsWidget` (upstream): replace the widget-type check and the `viewId` lookup with one call to the util. The rest of the method stays as it is. The lookup keeps going through the widget, so a caller can only write views attached to a widget they can edit.

### 3. Draft key for a card view

- Use the **card view id** as the draft key. It is a UUID, so it cannot collide with a widget id, and every editor hook that takes `widgetId` as a key works unchanged.
- New util `card-fields/resolveFieldsWidgetDraftTarget.ts`: given a draft key and the draft layout, return `{ widgetId, viewId? }`.
  - A widget id returns itself.
  - Otherwise, find the FIELD widget whose `cardViewIds` contain the key, and return that widget with `viewId: key`.
  - Otherwise (the view was reset), return nothing.
- `useSaveFieldsWidgetGroups` (upstream): call the util per key, skip keys with no target, and spread `viewId` into the mutation input. This is the only upstream front-end edit in the save path.
- Check the other readers of the draft maps; they work on whole maps and should need no change:
  - `useHasFieldsWidgetChanges`;
  - `useIsLayoutCustomizationDirty`, `useCancelLayoutCustomization`;
  - `useResetDraftPageLayoutToPersistedPageLayout`, `useRefreshPageLayoutAfterReset`;
  - `useSetIsPageLayoutInEditMode`.

  Edit one only if a check proves it necessary, and say why in the report.
- `useGetNewFieldDefaultVisibility` already returns `false` when no widget matches the key, which is decision 7. Confirm it; don't edit it.

### 4. Creating card views

- New hook `card-fields/useCreatePendingCardFieldsViews.ts`. It creates a `FIELDS_WIDGET` view, named "`<Object label>` card fields", for every card view id in the draft layout that the persisted layout doesn't have. It uses `performViewApiCreate`, like `useCreatePendingFieldsWidgetViews`.
- Call it right after `createPendingFieldsWidgetViews` in `useSaveLayoutCustomization` and `useSavePageLayout` (upstream, one call site each). It must run before the layout save, because the configuration conversion needs the view to exist.
- First edit for an object (the editor opens for an object without a card view):
  - generate a view id;
  - add it to the draft widget's `cardViewIds`;
  - start the draft from today's default list: the fields `RecordFieldList` shows, in its order, all visible, title left out.

  Reuse `useInitializeFieldsWidgetGroupsDraft` if it can be given that starting list; otherwise seed the ungrouped draft directly.
- Duplicating a FIELD widget clears `cardViewIds` on the copy, in the existing FIELD duplicate path, so two widgets never share and edit the same view.

### 5. Side panel

- `SidePanelRecordPageFieldSettings.tsx` (upstream): add a **Fields** row when the layout is Card and the field has card targets. Copy the Table row (`isTableDisplayMode`, `handleNavigateToFields`, line ~283).
- `SidePanelSubPages` and `SidePanelSubPagesConfig.tsx` (upstream): register two sub-pages.
- New in `card-fields/`:
  - `getFieldWidgetCardTargetObjects`: the target objects for a field.
    - plain relation: `relationObjectMetadataNameSingular`;
    - morph relation: `morphRelations[].targetObjectMetadata`;
    - junction: the object the junction card shows.

    The side panel and the card both use it.
  - **Target list sub-page** (morph only): one item per target object, with **Default** or **Custom** on the right.
  - **Card fields editor sub-page**: renders `FieldsWidgetGroupsDraftInitializationEffect` and `FieldsConfigurationEditor` with the card view id as the key, the target object, and `shouldIncludeLabelIdentifierField={false}`, the way `SidePanelFieldsLayoutSubPage` does. Add a **Reset to default** item for a Custom object.

    Don't reuse `SidePanelFieldsLayoutSubPage` itself; leave that upstream page alone. If the widget-level switches (new-field visibility, Fit labels, "More") are inside `FieldsConfigurationEditor`, add one optional prop to hide them. If they're on the settings page instead, there's nothing to do.
- With one target object, the Fields row opens the editor directly.

### 6. Rendering an expanded card

- New component `card-fields/FieldWidgetCardExpandedFields.tsx`, with the props `RecordFieldList` takes (`instanceId`, `objectNameSingular`, `objectRecordId`):
  - Read the current widget (`useCurrentWidget`) and find the card view whose object matches `objectNameSingular`. In edit mode, use the draft so changes show live, as Fields widgets do.
  - No card view: render `RecordFieldList` as today.
  - Card view: render the configured list. Wrap it in `FieldsGroupFromRelationWidgetRecord`, with read-only `false`, autofit off and no "More" group (decision 7), and the given instance id so portals don't clash between rows.
- `RecordDetailRelationRecordsListItem` (upstream): render `FieldWidgetCardExpandedFields` in place of `RecordFieldList`. That is a one-line swap plus the import. Its only callers are the widget cards, so a current widget is always present. `FieldWidgetRelationRecordsCard` doesn't change.
- Extract `FieldsGroupFromRelationWidgetContent` (fork-owned) into a component that takes its inputs as props (draft key, view id, object, read-only, label autofit, hidden-fields switch) rather than reading them from the widget. The relation widget passes its configuration, so its behaviour stays identical.

### 7. Documentation

- `custom-features/card-fields-configuration/FEATURE.md`: status, commits and source map when implemented.
- `custom-features/README.md`: index row, in the final chore commit with the generated output.

## Conflict surface

| Upstream file | Edit |
|---|---|
| `twenty-shared/.../PageLayoutWidgetConfiguration.ts` | one optional property |
| `page-layout-widget/dtos/field-configuration.dto.ts` | one optional field |
| `from-page-layout-widget-configuration-to-universal-configuration.util.ts`, `from-universal-configuration-to-flat-page-layout-widget-configuration.util.ts` | `cardViewIds` in the FIELD case |
| `view-field-group/dtos/inputs/upsert-fields-widget.input.ts` | one optional field |
| `view-field-group/services/fields-widget-upsert.service.ts` | type check and view lookup replaced by one util call |
| `page-layout/hooks/useSaveFieldsWidgetGroups.ts` | resolve each key's target, pass `viewId` |
| `layout-customization/hooks/useSaveLayoutCustomization.ts`, `page-layout/hooks/useSavePageLayout.ts` | one call each |
| `side-panel/.../SidePanelRecordPageFieldSettings.tsx` | one Fields row |
| `side-panel/types/SidePanelSubPages.ts`, `side-panel/constants/SidePanelSubPagesConfig.tsx` | two entries each |
| `record-detail-section/relation/components/RecordDetailRelationRecordsListItem.tsx` | one component swap |
| `page-layout/widgets/hooks/useWidgetRendererState.ts` | `handleClick` skips reopening settings for the widget already being edited, so expanding a card keeps the sub-page |
| FIELD widget duplicate path | clear `cardViewIds` on the copy |
| `FieldsConfigurationEditor.tsx` (already fork-edited) | at most one optional prop |
| generated metadata GraphQL types and client SDK | regenerated, in the chore commit |

Everything else is new files or fork-owned files. Report any upstream edit beyond this table, with its reason.

## Tests

The test budget allows a new case only for a contract that would break silently. This change has one, at the write boundary:

| Contract | Spec |
|---|---|
| `upsertFieldsWidget` with a `viewId` writes to a card view listed in that FIELD widget's `cardViewIds`, and refuses an unlisted view and a non-`FIELDS_WIDGET` view | one case in `test/integration/metadata/suites/view-field-group/upsert-fields-widget.integration-spec.ts` |

UI, side-panel navigation and rendering ship without new tests. Update existing front-end tests broken by the content extraction or changed signatures.

Also run:
- server and front typechecks, oxlint and oxfmt on the changed files;
- the `twenty-shared` build, run directly in the package, not through nx;
- the existing specs of every changed hook;
- the fields-group-from-relation and upsert-fields-widget integration suites;
- regenerate the metadata GraphQL types and the client SDK.

## Acceptance on the dev stack

1. A Demo Comment with a Report relation, layout Card: the expanded card shows today's list.
2. Fields → configure Report: hide two fields, reorder, add a group. Save, then reload: expanded cards show exactly that, with group headers.
3. Cancel after an edit: the card returns to the saved setup.
4. Reset to default, then save: the card shows today's list again.
5. Morph relation with at least two targets: the Fields row lists both objects as Default; configure one. Only that object's cards change, and the list shows it as Custom.
6. Junction relation: configure the junction's target object; the expanded cards follow it and the rows stay read-only.
7. Duplicate a configured widget: the copy shows the default list, and editing it doesn't affect the original.

## Shortcuts

- **Left-behind views.** Reset and a changed relation field leave the old card view in place, hidden. They are `FIELDS_WIDGET` views with no effect on records. Add cleanup if they ever show up somewhere, such as a view list.
- **No check that a card view's object is a relation target.** A stale view is simply never matched. Add a check if one ever causes confusion.

## Risks

- **Upstream changes the Card layout.** If upstream replaces `RecordFieldList` in cards or adds its own card configuration, drop or rebase this patch instead of keeping two systems.
- **Draft key overloading.** An upstream change that adds a reader of the draft maps keyed by widget id may assume every key is a widget. Check that on each upgrade, starting with `useSaveFieldsWidgetGroups`.

## As built (2026-12-05)

- Decisions 7 and 8 were revised after the first live check: the three switches live on the Field widget and show at the widget settings root, next to "Fields · N visible fields". There is no intermediate Fields page; the morph object list has no switches.
- Reset to default is the last item of each object's editor. It shows when the view is in the persisted `cardViewIds`, or when the draft differs from its seed (compared inside `card-fields/`, not in the upstream `useHasFieldsWidgetChanges`).
- `useWidgetRendererState.handleClick` returns early when the widget being edited is clicked while its settings sub-page is open, so expanding a card keeps the side panel.
- The expanded card drops fields outside the object's `readableFields`, so the edit-mode "More (N)" matches the saved view.
- `useGetNewFieldDefaultVisibility` resolves card view draft keys to their FIELD widget, the one upstream edit beyond the original Conflict surface table, besides the click guard.

# Configurable fields on Field widget cards

**Status:** implemented on `upgrade/2.66`; checked live on the dev stack (plain, morph and junction cards). Read [PLAN.md](PLAN.md) for the decisions, implementation steps and tests.

**Evidence:** the `upgrade/2.66` source at `172e2a8dc82`, compared with `twenty/v2.66.3`. Deployment state is not inferred from code.

## Native behavior

A relation Field widget with the Card layout lists the related records as chips. Expanding a card shows the related record's fields. That list is fixed in code (`RecordFieldList` with `useFieldListFieldMetadataItems`):
- every readable field except relations, the title field, `createdAt` and `deletedAt`;
- sorted by field API name;
- no setting to hide, reorder or group fields.

The Fields and Fields group from relation widgets store their field setup in a view. The Card layout stores no view for its cards.

## Behavior

- **Settings on the widget root.** When the layout is Card, the Field widget settings show, under **Data and display**: **Fields · N visible fields** (the total across target objects), then three switches: Display "More fields" button, Fit labels to content, and Set fields created in the future as "visible". The switches apply to every configured card of the widget.
- **Fields row:** with one target object, it opens the usual fields editor (show or hide, order, groups). With a morph relation, it lists the target objects, each with its own visible count, and opens the chosen one.
- **Junction relations** configure the object the card shows.
- **Default until configured:** an object without a setup keeps the native list, so existing widgets look the same.
- **Reset to default** is the last item of an object's editor. It appears only after a change or once a setup is saved, and removes that object's setup; the others stay.
- **Cards** render groups like the Fields group from relation widget, with headers only when there is more than one group. Fields the user cannot read are left out in edit mode and after saving. The title stays in the card's chip.
- **Editing:** expanding a card while its widget's settings are open keeps the side panel where it is.
- **Duplicates:** a duplicated widget or tab drops the card setups; its cards return to the default lists.
- **Unchanged:** the Field, Table and Editor layouts, the Fields and Fields group from relation widgets, and editing permissions on the related record.

## Verify after an upgrade

Check that cards still go through `FieldWidgetRelationRecordsCard` and `RecordDetailRelationRecordsListItem`, and that upstream added no card configuration of its own. Re-run the upsert-fields-widget and fields-group-from-relation integration suites, and live-check a plain, a morph and a junction card: configure, cancel, reset, duplicate, reload.

## Source map

- **Shared type:** `twenty-shared/src/types/page-layout/PageLayoutWidgetConfiguration.ts` — `FieldConfiguration` gets `cardViewIds` and the three switches.
- **Server:**
  - `page-layout-widget/dtos/field-configuration.dto.ts` gets the same fields;
  - the two universal-identifier conversions map them, with helpers `from-card-view-ids-to-universal-identifiers.util.ts` and `from-card-view-universal-identifiers-to-ids.util.ts`;
  - `upsert-fields-widget.input.ts` gets an optional `viewId`;
  - `resolve-fields-widget-upsert-target.util.ts` (new) decides which view an upsert writes to, used by `fields-widget-upsert.service.ts`.
- **Front, fork-owned:** `page-layout/widgets/field/card-fields/` — draft-key resolution, card view creation, side-panel pages, the switches, Reset, the visible counts, and the expanded card renderer (`FieldsGroupFromRelationWidgetContent`, shared with Fields group from relation).
- **Front, upstream hook-in edits:**
  - `useSaveFieldsWidgetGroups`, `useSavePageLayout` and `useSaveLayoutCustomization` save card views;
  - `useDuplicatePageLayoutWidget` and `useDuplicatePageLayoutTab` clear `cardViewIds`;
  - `RecordDetailRelationRecordsListItem` renders the configured card;
  - `SidePanelRecordPageFieldSettings` shows the Fields row and switches, and the side-panel sub-page registrations add the new pages;
  - `useGetNewFieldDefaultVisibility` reads FIELD widgets;
  - `useWidgetRendererState` skips reopening the settings of the widget already being edited;
  - `pageLayoutWidgetFragment` selects the new fields.
- **Test:** `upsert-fields-widget.integration-spec.ts`, case "writes only to listed FIELDS_WIDGET card views @custom".

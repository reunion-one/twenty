# Conditional tab order on record pages

**Status:** implemented on `upgrade/2.66`, planned 2026-12-24. Not deployed. See [FEATURE.md](FEATURE.md).
**Source reviewed:** `upgrade/2.66` at `9dcab0f0326`. Facts come from reading the code. The formula results and the command menu behavior were also run against the built `twenty-shared`.

## Problem
A record page tab has one fixed `position`. An app can hide a tab by giving its widgets a condition, but it can't move the tab. The only way around it is to define the tab twice, at two positions with opposite conditions, which duplicates every widget and shows both copies in the layout editor.

## Behavior
1. **`position` is a number or a formula that returns a number**, in the language of validation rules, formula fields and agent record conditions.
2. **Runs once per page opening**, when the record has loaded. Tabs don't move while the page is open. Reloading or opening the page again runs it again.
3. **Normal position:** a plain number, used by the layout editor and whenever the formula gives no number. Sync gets it by running the formula on an empty record, and refuses a formula that gives no number there.
   - Write the usual place as the last value. `if(status != 'OPEN', 5, 50)` has a normal position of 5, because an empty status is also not OPEN. A separate `defaultPosition` was considered and left out; it can be added later without breaking apps.
   - **Every branch must be a number.** Sync also checks the types without running the formula, with the check formula fields use, so `if(status == 'CLOSED', 'first', 50)` is refused.
   - **While the page runs,** a result that is not a finite number, such as an empty number field or a division by zero, gives the normal position.
4. **Missing values:** if the formula reads a field that is not on the page, it is skipped and the normal position is used. This covers fields the user's role can't read, and fields of a related record that the page doesn't load.
5. **Tabs rearranged by a user:** see "Layout editor" below. Moving the formula tab itself stops its formula until that tab or the layout is reset. Moving other tabs doesn't.
6. **Pinned left tab:** it follows the order too. To leave it alone, return a number after it.
7. **First tab:** on a layout with a formula, the tab list waits for the record, so the right tab opens first.

## How positions work today
- **Absolute numbers that are only compared.** Tabs are sorted from low to high, so gaps don't matter and 5 doesn't mean "fifth". Standard tabs use 10 (Home), 20 (Timeline), 30 (Tasks) and so on. Decimals are allowed.
- **Same number:** the sort keeps the order in which the server sent the tabs, and the server loads them without a defined order. The result can differ between reloads of the metadata, so it can't be relied on.
- **Saving the editor** stores a user value only for a property that differs from the app's value. Adding, editing or moving widgets, or renaming the tab, doesn't touch its position.
- **Dragging one tab renumbers every active tab** to 0, 1, 2 and so on, so nearly every tab gets a user value. "Move left" and "Move right" swap the numbers of two tabs. "Set as pinned" changes only that tab. A new tab gets the highest number plus one.

## Layout editor
On a layout with a formula, for a tab whose app position is 50 with a formula:

| The user | Formula |
|---|---|
| Adds, edits, moves or deletes a widget on the tab | keeps working |
| Changes the tab's title or icon | keeps working |
| Drags another tab, or uses Move left or right on it | keeps working |
| Adds or duplicates another tab | keeps working |
| Moves this tab, or sets it as pinned | stops, the user's place wins |
| Resets this tab or the layout | works again |

- To allow this, **a move on a layout with a formula changes only the moved tab**, which gets a number halfway between its new neighbors. If the neighbors have the same number, all tabs are renumbered as today. Layouts without a formula keep today's behavior.
- **Same number on such a layout:** the tab with the lower normal position goes first, then the lower identifier. A formula that returns 20 therefore puts Closure after the tab at 20.
- **Limit:** if a user had already dragged tabs before the app added the formula, the numbers are 0, 1, 2 and formula numbers don't fit until the layout is reset.

## SDK

```ts
import { definePageLayoutTab, ruleExpression } from 'twenty-sdk/define';

export default definePageLayoutTab({
  universalIdentifier: '3f0c1f5e-6f0b-4a53-9d0e-2b8f6f1f7a10',
  pageLayoutUniversalIdentifier: '9a4d2c77-1c3e-4b8a-8f25-5d6e0b7c9e21',
  title: 'Closure',
  icon: 'IconLock',
  position:
    "if(status == 'CLOSED', 5, if(status == 'PENDING' and isUrgent, 10, 50))",
  widgets: [],
});
```

The `ruleExpression` builder works too, as in `defineValidationRule`:

```ts
const { and, eq, field } = ruleExpression;

position: ruleExpression.if(
  eq(field('status'), 'CLOSED'),
  5,
  ruleExpression.if(
    and(eq(field('status'), 'PENDING'), field('isUrgent')),
    10,
    50,
  ),
),
```

It works in `definePageLayoutTab` and for tabs inside `definePageLayout`.

With other tabs at 1, 20 and 30:

| Record | Position | Place |
|---|---|---|
| Closed | 5 | second |
| Pending and urgent | 10 | second |
| Pending, not urgent | 50 | last |
| Status hidden from the user | 50 | last |

### What a formula can read

| Name | Value |
|---|---|
| `status`, `amount.amountMicros` | The open record's own fields, and parts of composite fields |
| `company.name` | A related record's title field. Other fields of a related record are not loaded on the page |
| `now` | When the formula runs, in UTC |
| `currentDevice` | `MOBILE` or `DESKTOP`. The side panel counts as `MOBILE`, as for widgets |
| `currentRole` | Universal identifier of the user's role |

`previous` is refused, because a page has no earlier value. Unknown names are refused at sync. If the object has a field named `currentDevice` or `currentRole`, the field wins.

## Fields the user can't read: what other features do
- **Agent and logic function conditions** never read a hidden field as empty. The event is skipped and a warning is logged (`filter-events-matching-database-event-trigger.util.ts`: "must not read as empty"). Behavior 4 follows this.
- **Command menu items** do read it as empty. An item shown when status is CLOSED stays hidden, but one shown when status is *not* CLOSED appears even on a closed record. Widget conditions read the same record data.
- **Limit:** a field hidden only on some records by a row-level rule may arrive as an empty value, which the page can't tell from a real one.

## Implementation
1. **Shared and SDK:** `position: number | string` in `PageLayoutTabManifest`. The SDK also takes a `RuleExpression` and stores its text.
2. **Server:** one nullable JSON column `positionFormula` on `core.pageLayoutTab`, holding the parsed tree so a renamed field keeps working, with a 2.66 upgrade command. `position` stays a number and holds the normal position. Sync compiles the formula against the object's fields plus the two extra names, and type-checks it with `compileFormulaFieldToSql` for a NUMBER field. The SQL is thrown away. Export writes the text back.
3. **API:** one field, as in the SDK. `position` is a `PageLayoutTabPosition` scalar, a number or the formula's text, in GraphQL and REST, for reads, mutations and live events. `positionFormula` is storage only and never leaves the server. A mutation runs the same checks as sync. A formula whose field was deleted reads as the normal position.
4. **User values:** the same as for any other property. A number or a formula set on another app's tab is stored on top of the app's value, survives app updates and goes away on reset. `position` and `positionFormula` are always stored together, so an app update can't mix with a user's value. An older user value with only a number means "no formula".
5. **Moving tabs:** `reorderTabInDraft` and `useMovePageLayoutTab` give only the moved tab a new number when the layout has a formula. `calculateNewPosition` already computes the halfway number.
6. **Front:** the API value is split once, when a layout is loaded, into the normal position (a number, from running the formula on an empty record) and the formula's text, so all existing sorting and moving code still works on numbers. Saving sends the formula back unless the tab was moved. When the full record has loaded, compute the positions once with `createExpressionEvaluator` and keep them for that page opening. `usePageLayoutRenderableTabs` sorts with them outside edit mode. The record from a table may be partial, so it must not be used.

About 25 to 30 source files, mostly one-line additions for the new column, plus tests and generated API types. `currentDevice` and `currentRole` are about 30 of those lines.

## Not covered
- Order of widgets inside a tab, or of fields.
- Formulas in the assistant's `add_page_layout_tab` tool, which still takes a number.
- A page that is open while a field is renamed keeps the old formula text and uses the normal position until it is reloaded.
- A settings UI.
- Dashboards and standalone pages.
- Loading more fields of related records for a formula.

## Tests (names include `@custom`)
- Each branch, the normal position, and a formula that gives no number.
- A hidden field and an unloaded related field give the normal position, also with `!=`.
- An invalid formula, a branch that is not a number, an unknown name and `previous` are refused at sync.
- Sync then export gives the same definition; a renamed field keeps working.
- Changing the record doesn't move tabs; opening the page again does.
- Each row of the layout editor table, and equal numbers.
- A direct link opens the right first tab.
- One browser check on `local`.

## Rollout (each step needs the owner's go-ahead)
1. Deploy the server and front build with the upgrade command.
2. Publish a new SDK release, which apps need for the type.

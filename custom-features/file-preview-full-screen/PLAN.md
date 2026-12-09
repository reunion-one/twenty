# File preview full screen

**Status:** implemented 2026-12-09 as planned and checked live; one addition: the viewer remounts on toggle because the PDF renderer blanks on resize (see FEATURE.md).

**Source reviewed:** `upgrade/2.66` at `9f0310fba9b`. Upstream `main` has not changed `FilePreviewDialog.tsx` since #30127.

Add a full screen toggle to the file preview dialog, between Download and Close. Display only; no server, schema or upgrade change.

## How it works today

- `FilePreviewDialog.tsx` (`ui/field/display/components`) renders `<Dialog.Popup size="lg">`. Header actions, in order: gallery navigation (when there is more than one file), Download (only when `onDownload` is set, which depends on the download permission), Close.
- Callers: `GlobalFilePreviewModal` (file fields) and `AttachmentList` (record attachments).
- `twenty-ui` `DialogSize` already has `'fullscreen'`: it fills the browser window (`100dvh / --t-zoom`), with no radius, shadow or backdrop padding.
- `DocumentViewer.tsx` (`activities/files/components`) fixes its container height at `calc(100vh / --t-zoom - 200px)`, minimum 500px. The same component is rendered inline by `FieldWidgetFilesPreview` on record pages.
- The viewer is keyed by `documentUrl` only, so changing the dialog size does not remount it.
- Existing pattern: `FormAdvancedTextFieldInput` uses `IconMaximize` with the label "Expand to full screen".

## Behavior

1. A small icon button between Download and Close. Normal size: `IconMaximize`, label "Full screen". Full screen: `IconMinimize`, label "Exit full screen". `aria-pressed` reflects the state. Shown whether or not the user can download.
2. Clicking it switches the dialog between `lg` and `fullscreen`. The open file, gallery position and scroll stay as they are.
3. In full screen the document fills the window below the header.
4. The dialog opens at normal size every time; the state is not remembered.
5. Escape closes the dialog in both sizes, as today. The arrow keys still move through the gallery.
6. Both callers get the button. The inline record-page file widget is unchanged.

## Not changed

- No browser Fullscreen API: the browser's tabs and toolbar stay visible.
- No change to `twenty-ui` dialog styles or sizes.
- No remembered preference and no keyboard shortcut for the toggle.

## Implementation

- `FilePreviewDialog.tsx`:
  - `isFullScreen` local state;
  - `size={isFullScreen ? 'fullscreen' : 'lg'}`;
  - the toggle `IconButton` (`size="sm"`, like its neighbours), labels through Lingui;
  - in full screen, the layout and scroll area take the remaining height, and the dialog sets a CSS variable for the viewer height.
- `DocumentViewer.tsx`: the container height reads that variable, falling back to today's `calc(100vh / var(--t-zoom, 1) - 200px)`. Without the variable (the record-page widget, the normal-size dialog) nothing changes.
- Run `lingui extract` only to check the new strings; do not commit the catalogs.

## Decisions

1. **Reuse the dialog's `fullscreen` size** rather than a new modal or the Fullscreen API. Smallest change, and it matches the app's other full-size dialogs.
2. **Escape always closes.** A first Escape that only restores the size was considered and dropped: it needs Escape interception in the popup, and it fails while focus is inside a PDF or Office iframe, where Escape never reaches the dialog.
3. **Viewer height through a CSS variable** set by the dialog, so the record-page widget keeps its height without a new prop.

## Tests

- `FilePreviewDialog.stories.tsx`:
  - one play test: open, enter full screen (label changes, `aria-pressed` true), exit, close;
  - `WithoutDownloadAction`: the full screen button is still present.
- The new story's `name` ends with `@custom` (for example `Full screen toggle @custom`), the fork tag for its own tests (twenty-front has no `test:custom` script yet).

## Live checks (dev stack)

- PDF, image, video, CSV, plain text and an Office file: each fills the space in full screen and scrolls; the Office preview does not reload on toggle (or note it if it does).
- Gallery arrows and position label work in both sizes.
- Download hidden for a role without the download permission; the toggle still shows.
- Record-page file widget height unchanged.
- App zoom other than 100% (`--t-zoom`): no gap or overflow in full screen.

## Conflict surface

| Upstream file | Edit |
|---|---|
| `twenty-front/src/modules/ui/field/display/components/FilePreviewDialog.tsx` | state, toggle button, size switch, viewer-height property |
| `twenty-front/src/modules/activities/files/components/DocumentViewer.tsx` | container height reads the property, old value as fallback |
| `twenty-front/src/modules/ui/field/display/components/__stories__/FilePreviewDialog.stories.tsx` | one `@custom` story, one assertion in `WithoutDownloadAction` |

## Upgrade notes

- Touches two upstream files (`FilePreviewDialog.tsx`, `DocumentViewer.tsx`) and one story file. Re-check them when upstream changes the preview dialog or `DialogSize`.

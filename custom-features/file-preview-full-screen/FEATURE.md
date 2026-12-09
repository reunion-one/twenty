# File preview full screen

**Status:** implemented 2026-12-09 and checked live. Read [PLAN.md](PLAN.md) for the design and decisions.

**Evidence:** the `upgrade/2.66` source. Deployment state is not inferred from code.

## Native behavior

The file preview dialog (`FilePreviewDialog`, used for file fields and record attachments) opens at the `lg` dialog size. Its header has gallery navigation, Download (with the download permission) and Close. There is no way to enlarge it, and the document viewer is capped at the window height minus 200px.

## Behavior

- A toggle between Download and Close: "Full screen" (`IconMaximize`) switches the dialog to the full window, "Exit full screen" (`IconMinimize`) switches back. Shown with or without the download permission.
- In full screen the document fills the window below the header. The open file and gallery position are kept.
- The dialog opens at normal size every time. Escape closes it in both sizes; the gallery arrow keys keep working.
- Images scale up to fill the window in full screen (the viewer's own `#image-img` only caps them at natural size).
- The inline record-page file widget is unchanged.
- The PDF renderer drops its pages when its container resizes, so the viewer is remounted on each toggle (keyed by URL and mode). The document reloads; the scroll position resets.

## Upgrade path

No schema change and no upgrade command. Front only.

## Verify after an upgrade

- `FilePreviewDialog` still renders `Dialog.Popup` and `twenty-ui` `DialogSize` still has `'fullscreen'`.
- `DocumentViewer`'s container height and min-height still read `--file-preview-viewer-height` with the old values as fallback.
- `FilePreviewDialog` still keys `DocumentViewer` by `documentUrl` and `isFullScreen`; without it the PDF goes blank after a toggle.
- The `Full screen toggle @custom` story passes.
- On the dev stack: a PDF preview fills the window in full screen and returns to normal size.

## Source map

| File | Change |
|---|---|
| `twenty-front/src/modules/ui/field/display/components/FilePreviewDialog.tsx` | `isFullScreen` state reset on close, toggle button, `lg`/`fullscreen` size, `--file-preview-viewer-height` set to 100% in full screen, viewer key includes the mode, `#image-img` fills the space in full screen |
| `twenty-front/src/modules/activities/files/components/DocumentViewer.tsx` | height and min-height read `--file-preview-viewer-height`, old values as fallback |
| `twenty-front/src/modules/ui/field/display/components/__stories__/FilePreviewDialog.stories.tsx` | `Full screen toggle @custom` story; toggle present without download |

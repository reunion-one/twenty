# Keep front components working after a partial app sync

**Status:** implemented 2026-12-22, not deployed
**Source reviewed:** `upgrade/2.66` at `8884f0a6bbe`. Upstream `main` still has both bugs.

## Problem
- **404:** a partial sync (`--no-prune`, the default for the Custom app) that leaves out the shared bundle clears its path and checksum. Every kept component that imports the bundle then fails. Markets has 53 components in its Custom app.
- **`$applicationId` error:** when only the bundle checksum changes, the server sends a two-field update. The browser store replaces the whole record with it, and a reload does not repair it.

## Behavior after the fix
1. A partial sync that leaves the bundle out keeps the current path and checksum, always as a pair.
2. A sync that includes a bundle replaces it, and `--prune` without one clears it. Both as today.
3. `logo`, `billing` and `allowedOutboundHosts` follow the same rule; the same update resets them today.
4. A metadata update merges into the stored record. Browsers that are already damaged repair themselves on the next load.
5. App authors change nothing: no new flag, setting or build rule.

## Implementation
- **Server, `application-sync.service.ts`:** pass `inferDeletionFromMissingEntities` into the private `syncApplication`. Write the four settings only when declared or pruning, the pattern `syncApplicationReferencesFromManifest` already uses. The pre-install sync counts as partial. Send the checksum update only if the saved value really changed.
- **Browser, `MetadataStoreSSEEffect.tsx`:** for a record the store already has, call the existing `updateInDraft` (it merges) instead of `addToDraft`. Unknown records keep today's add-and-refetch path.
- **Repair, `useLoadMinimalMetadata.ts`:** add `frontComponents` to the existing check that refetches cached records with no `universalIdentifier`. Damaged records have none.
- No database, GraphQL, SDK or CLI change, and no upgrade command.

## Decisions
- **Merge every metadata type, not only front components.** Other store updates already merge. Trade-off: a key the server omits keeps its old value. I found no frontend code reading `overrides`, the one key the server always strips.
- **Include the three other settings.** Same cause, same lines.

## Not covered
- A partial sync that sends a **different** bundle still replaces the one kept components were built with. Until bundles are stored per checksum, sync each Custom app from one project.

## Tests (names end with `@custom`)
- **Server integration**, in `successful-sync-application-additive-mode`: partial sync keeps the bundle pair and the three settings; a declared bundle replaces; prune clears.
- **Front unit**, in `MetadataStoreSSEEffect.test.tsx`: a two-field update keeps `applicationId` and `isHeadless`. New test for the hook: a damaged cached component is refetched although the hash matches.
- Then lint, format and `tsgo` typecheck for both packages, and the existing tests around these files.

## Live check on `local`
- Rebuild server and front, then rerun the earlier reproduction: a one-field sync must leave the bundle at 200, not 404.
- With a tab open, change only the bundle: Lock still works, before and after a reload.

## Conflict surface
- Three upstream files (above) and two upstream test files. Low risk; drop our edits if upstream fixes either bug.

## Rollout (each step needs the owner's go-ahead)
1. Deploy the new server and front build to production.
2. Restore control's lost bundle path. The fix stops new losses but does not bring it back, and the full `default-web3-app` apply is blocked by the `accountNo` clash. Proposed: one `--no-prune` sync with only the Lock components, commands and bundle, planned as a dry run first.

## As built

- Front jest for metadata-store and front-components: 150 passed. Server integration (additive mode and shared-dependencies endpoint specs): 7 passed, on throwaway databases. tsgo clean for both packages; oxlint and oxfmt clean on the changed files; the nx lint wrapper stalled and was not completed.
- Live on the local production build, before the fix: a one-field partial sync turned the bundle from 200 to 404; cached Lock components held 2 keys and Lock opened an empty side panel.
- After: the same sync keeps 200; two bundle-checksum changes with a tab open leave all 16 keys; Lock and Unlock ran headless; a cache cut to 2 keys with a matching hash was whole again after one load.
- Not checked live: logo, billing and allowedOutboundHosts (covered by the integration spec only).
- Also live: a cached empty checksum with a matching hash (tab closed during the change) still ran Lock and Unlock; a real `apply:base` with a tab open picked up three changed components.
- Not checked live: visible record-page widgets; `local` only has the three headless Lock components.

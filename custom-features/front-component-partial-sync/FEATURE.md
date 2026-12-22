# Keep front components working after a partial app sync

**Status:** implemented on `upgrade/2.66`, not deployed. See [PLAN.md](PLAN.md) for verification results and rollout steps.

## Native behavior

- A partial sync (`--no-prune`, the default for the Custom app) clears the stored bundle path and checksum if the manifest omits the shared bundle. The bundle request returns HTTP 404, breaking components that import it.
- A checksum-only update sends just the component ID and the new checksum. The browser replaces the whole cached record with those two fields, losing fields such as `applicationId` and `isHeadless`. A reload can reuse the incomplete cache when its hash matches.

## Behavior

- A partial sync keeps the shared bundle path and checksum together when the manifest omits the bundle. A declared bundle replaces the pair, and a pruning sync clears the pair if the bundle is omitted. Logo, billing and `allowedOutboundHosts` follow the same keep, replace and reset rules.
- The server sends a checksum update when the stored checksum changes. The browser merges updates into existing metadata records, preserving fields absent from the update.
- On load, the browser refetches cached front components missing a `universalIdentifier`, even when the collection hash matches.
- No app author changes, schema migration or upgrade command are required. If an earlier sync cleared the stored bundle path, restore it by syncing the bundle.

## Known limits

A partial sync that includes a different bundle still replaces the bundle that kept components were built with. Until bundles are stored per checksum, sync each Custom app from one project.

A partial sync still replaces, as in upstream:

- the app registration's stored manifest, and the logo and gallery taken from it, with the partial version;
- the app's `package.json` and `yarn.lock` checksums with those of the project that sent the sync.

A tab that was closed during a bundle change keeps the old checksum in its cache. Components still load, because they fetch their record before rendering.

## Verify after an upgrade

- Run the additive-mode and shared-dependencies endpoint integration specs and the metadata-store tests below.
- On the dev stack, sync a one-field change with `--no-prune` and omit the bundle. Confirm the bundle still returns HTTP 200.
- Keep a tab open across two bundle checksum changes. Confirm the cached front component keeps all its fields and Lock and Unlock run headless.
- On the dev stack, reduce a cached front component to its ID and checksum while leaving the collection hash intact. Reload once and confirm the full record is restored.

## Source map

| File | Role |
|---|---|
| [application-sync.service.ts](../../packages/twenty-server/src/engine/core-modules/application/application-manifest/application-sync.service.ts) | Keeps omitted settings during partial syncs and broadcasts checksum changes. |
| [MetadataStoreSSEEffect.tsx](../../packages/twenty-front/src/modules/metadata-store/effect-components/MetadataStoreSSEEffect.tsx) | Merges partial updates into existing metadata records. |
| [useLoadMinimalMetadata.ts](../../packages/twenty-front/src/modules/metadata-store/hooks/useLoadMinimalMetadata.ts) | Refetches incomplete cached front components. |
| [Additive-mode integration spec](../../packages/twenty-server/test/integration/metadata/suites/application/successful-sync-application-additive-mode.integration-spec.ts) | Covers preservation, bundle replacement and pruning. |
| [MetadataStoreSSEEffect.test.tsx](../../packages/twenty-front/src/modules/metadata-store/effect-components/__tests__/MetadataStoreSSEEffect.test.tsx), [useLoadMinimalMetadata.test.tsx](../../packages/twenty-front/src/modules/metadata-store/hooks/__tests__/useLoadMinimalMetadata.test.tsx) | Cover partial updates and repair when the cache hash matches. |

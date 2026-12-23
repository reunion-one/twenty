# Field-level permissions in application roles

**Status:** implemented on `upgrade/2.66`; checked live on the local production build, not deployed. Read [PLAN.md](PLAN.md) for the decisions and rollout.

## Native behavior

A role can hide or lock single fields, but Twenty refuses this on the roles of every app except the workspace's Custom app. It keeps app upgrades simple to approve while Twenty builds admin-managed app roles ([design](https://github.com/twentyhq/core-team-issues/issues/3139), rule 8).

## Behavior

- An app role, or the role of one of its agents, accepts `unreadableFields` and `uneditableFields` on each object, with the same syntax as a normal role. The deprecated `fieldPermissions` works too.
- Twenty copies the limits to the role the app runs with and enforces them on reads and writes. A refused save names the field.
- An app update changes the limits as soon as it is applied, with no approval. Taking a field off a list gives the app that field, so check for it in code review.
- A field added to the object later is open to the app until it is listed.
- An app still cannot declare row-level rules, or change another app's role.
- Settings > Roles shows the limits read-only. When two or more fields are blocked it shows only a count, and the list cannot be opened on an app role.
- The CLI has the same rule, so `plan` and `apply` need a CLI built from this source. SDK 2.66.0 already accepts both properties.

## Verify after an upgrade

Check whether upstream allows field limits on app roles or changed how the grant role is built. `buildApplicationGrantRoleFromToFlatEntityMaps` must still copy field permissions. Run the `@custom` specs and the `application-grant-role` suite.

## Source map

| File | Change | Reason |
|---|---|---|
| `packages/twenty-server/src/engine/workspace-manager/workspace-migration/workspace-migration-builder/validators/services/flat-field-permission-validator.service.ts` | upstream edit | No longer refuses field permissions from apps. |
| `.../validators/utils/is-field-permission-restriction-added.util.ts` and its spec | deleted | Only served that check. |
| `.../validators/utils/get-marketplace-application-role-restriction-errors.util.ts`, `packages/twenty-server/src/engine/permissions/permissions.exception.ts` | upstream edit | Messages name only row-level rules. |
| `packages/twenty-shared/src/application/utils/getApplicationManifestRoleViolations.ts` | upstream edit | The CLI no longer reports field permissions. |
| `packages/twenty-cli/src/app/deployment/assert-app-roles-allowed.ts` | upstream edit | Hint wording. |
| `packages/twenty-docs/developers/extend/apps/config/roles.mdx` | upstream edit | Docs, English only. |
| `packages/twenty-server/test/integration/metadata/suites/application-grant-role/application-role-field-permissions.integration-spec.ts` | new file | `@custom` coverage; existing upstream specs and snapshots were adjusted. |

# Field-level permissions in application roles

**Status:** implemented 2026-12-22, not deployed
**Source reviewed:** `upgrade/2.66` at `f16ee97ceb0`, and `pending/TWENTY_APP_FIELD_PERMISSIONS.md` from the production developer handoff.

## Problem
A normal role can hide or lock single fields. An application's role cannot: Twenty refuses it for every app except the workspace's Custom app. An app that must update three fields on PMS Account therefore gets write access to all of them.

## Behavior
1. An app role accepts the same two properties as a normal role, on each object: `unreadableFields` (can't see or change) and `uneditableFields` (can see, can't change). SDK 2.66.0 already has both.
2. The limits apply wherever the app's role is used: logic functions, workflows, its agents, and front components.
3. When an app acts for a user, both the user's role and the app's role must allow the field, as today.
4. **An app update takes effect as soon as it is applied, with no approval.** Taking a field off a list gives the app that field; adding one removes it. Whole-object access already works this way.
5. Row-level rules stay refused for apps.

## Implementation
- **Server, `flat-field-permission-validator.service.ts`:** remove the marketplace check on create and update. Delete `is-field-permission-restriction-added.util.ts` and its spec, which nothing else uses.
- **CLI and shared, `getApplicationManifestRoleViolations.ts`:** stop reporting field permissions, so `plan`, `apply`, `dev` and `publish` accept them.
- **Wording:** the server error, the CLI hint and the English roles docs page say only row-level rules are refused.
- **No change needed:** copying the limits to the role the app runs with, enforcing them, and the per-field list in Settings > Roles, which is read-only for app roles.
- No new table, API, SDK property or upgrade command.

## Decisions
- **Same syntax as a normal role**, listing what is blocked. A field added later is open to the app until it is listed.
- **No approval step.** This differs from the handoff, which asks for admin approval and for new fields to start blocked. Both can be added later.

## Not covered
- Editing an app's field access in Settings; change it in the app's code.
- Changing the PMS Operations app: its source is not in this repository.

## Tests (names end with `@custom`)
- **Shared and CLI unit:** field permissions are no longer reported; row-level rules still are.
- **Server integration:** an app with both lists syncs, its limits reach the role it runs with, it can update an open field, and it is refused on a locked field and on reading a hidden one. A second sync that removes a field from the list opens it.
- Update the existing upstream tests and snapshots that expect the refusal; the row-level cases stay.
- Then `oxfmt`, `oxlint` and `tsgo` for the changed packages.

## Live check on `local`
Rebuild `prod-stack`, then apply a small throwaway app with one locked and one hidden field on PMS Account. Check the refusals and the list in Settings > Roles, then uninstall it.

## Conflict surface
One server validator, one shared utility, wording and upstream tests. Medium risk: Twenty is still building admin-managed app roles and plans to allow no field limits on them at first. Recheck this on every upgrade.

## Rollout (each step needs the owner's go-ahead)
1. Deploy the new server build.
2. Publish a new CLI release; the installed one still refuses these roles.
3. Add the lists to each app's role and apply it.

## As built
- Unit: shared 11 and CLI 185 passed; the changed server spec passed. Integration: 68 passed in 11 suites on throwaway databases (new spec, the grant role and field permission suites, and the two adjusted specs). `tsgo` clean for shared, server and CLI.
- Live on the local production build, with a throwaway app using its own token on PMS Account: an open field saved, a locked field was refused by name, a hidden field could not be read. After a second sync that swapped the locked field, the limits swapped at once.
- Settings > Roles showed the hidden field by name and "48 of 50 fields" for editing.
- Not checked live: `plan` and `apply` from a rebuilt CLI (unit tests only), and an app acting for a signed-in user.

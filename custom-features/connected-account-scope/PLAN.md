# Share a connected account with the workspace

**Status:** implemented 2026-12-08 as planned and checked live on the dev stack. Card icons use the Options card icon style (`StyledSettingsCardIcon` + `SettingsOptionIconCustomizer`) with `IconUser` and `IconUsers`. Read [FEATURE.md](FEATURE.md) for the summary.

**Source reviewed:** `upgrade/2.66` at `9837abd019b`.

The owner of a Google, Microsoft or IMAP/SMTP/CalDAV account can switch its scope between User ("Only me") and Workspace from `/settings/app-preferences/accounts/:connectedAccountId`. Today the scope exists but nothing can change it, so these accounts are always User.

## What already exists

`core.connectedAccount.scope` is `'USER' | 'WORKSPACE'` (added in 2.49). It is exposed on `ConnectedAccountDTO` and on the front `ConnectedAccount` type. Gmail, Microsoft and IMAP connections are created as `USER`. Workspace email channels under Settings → Communication are `EMAIL_GROUP` accounts created as `WORKSPACE`.

What `WORKSPACE` does today, unchanged by this feature:

- **Usable by every member:** `isConnectedAccountUsableByCaller` / `buildConnectedAccountUsableByCallerWhere`. This covers the send-email and create-calendar-event resolvers, channel sync, the AI email tools, the workflow step sender picker (`myConnectedAccounts`), and the message channels returned by `findByUserWorkspaceId`.
- **Mailboxes for callers without a user:** `findMailboxesUsableByCaller` with no `userWorkspaceId` returns only `WORKSPACE` accounts.
- **App manifest sync:** a mailbox handle in an app's workflow resolves only to a `WORKSPACE` account (`find-workflow-step-connected-account.util.ts`).
- **Administrable by the owner, or by members with the `WORKSPACE` permission flag:** `isAdministrableByCaller`.

What scope does **not** affect:

- **Who can read synced emails:** channel visibility rules key off the owner (`connectedAccount.userWorkspaceId`), not scope. A scope change needs no visibility rule resync.
- **Saved workflow steps:** they store a fixed `connectedAccountId`, and the executor (`email-workflow-action.base.ts`, `email-composer.service.ts`) loads it by id without checking scope. They keep sending after an unshare.
- **The app-preferences list:** `useMyPersonalConnectedAccounts` shows only the caller's own accounts. Other members never see a shared account in their list, and `useMyAccountGroups` builds on it, so a non-owner opening the detail URL gets no group.

## Behaviour

1. Only the owner (`connectedAccount.userWorkspaceId === caller`) can change the scope, in both directions. No permission flag is required to share; it works like the email visibility setting, where the owner decides.
2. Allowed providers: `GOOGLE`, `MICROSOFT`, `IMAP_SMTP_CALDAV`. `APP` is rejected because its scope must match its connection provider; the 2-51 cleanup deletes mismatches. `EMAIL_GROUP` is rejected because Communication channels are always `WORKSPACE`.
3. New connections stay `USER`. The connect flow does not change.
4. User → Workspace saves immediately.
5. Workspace → User asks for confirmation first, following the Communication delete-channel modal pattern. There is no workflow dependency check and no blocking, which matches Communication. The modal says that other members, AI agents and new workflow steps lose the account, and that existing workflows keep sending from it.
6. Send permissions for the members who use a shared account still apply as today.
7. `isAdministrableByCaller` is unchanged. Workspace admins already administer every `WORKSPACE` account through the API, and tightening it would change Communication channels too.
8. `/settings/app-preferences` list filtering is unchanged.

## Implementation

### Server

- **`connected-account-metadata.service.ts`:** add `updateScope({ id, scope, userWorkspaceId, workspaceId })`.
  - `findByIdOrThrow`.
  - Throw `CONNECTED_ACCOUNT_OWNERSHIP_VIOLATION` unless `connectedAccount.userWorkspaceId === userWorkspaceId`.
  - Throw `INVALID_CONNECTED_ACCOUNT_INPUT` unless the provider is in the allowed set.
  - `repository.update({ id, workspaceId }, { scope })`, then return the updated entity.
- **`resolvers/connected-account.resolver.ts`:** add mutation `updateConnectedAccountScope(id: UUID, scope: ConnectedAccountScope): ConnectedAccountPublicDTO`.
  - Guards: `AccessPolicyGuard(CONNECTED_ACCOUNT_ACCESS_POLICY)` and `CustomPermissionGuard`, the same as `deleteConnectedAccount`.
  - Returns `buildPublicConnectedAccount(updated)`.
- No entity change, no instance or workspace upgrade command, and no visibility-rule resync.

### Front

- **`settings/accounts/graphql/mutations/updateConnectedAccountScope.ts`:** the mutation document.
- **`settings/accounts/hooks/useUpdateConnectedAccountScope.ts`:** runs the mutation and refetches the connected accounts query so `scope` is fresh.
- **`settings/accounts/components/SettingsAccountsScopeCard.tsx`:** wraps `SettingsRadioSettingsCard` with name `connected-account-scope`. It has two options, each with the canonical user / workspace icon from `icon-dictionary.md`:
  - **"Only me":** "Only you can send from this account."
  - **"Workspace":** "Every member, workflow and AI agent can send from this account."
- **Confirm modal:** picking "Only me" while the account is `WORKSPACE` opens a `ConfirmationModal` (same pattern as `SettingsWorkspaceCommunicationGroupChannelDetail`). The mutation runs on confirm. Failures show the usual snackbar.
- **`pages/settings/accounts/SettingsAccountDetail.tsx`:** add an "Access" section after the tab content on the Emails and Calendar tabs, not on application settings tabs. It renders only when `group.builtInAccount` is defined, is owned by the current `userWorkspaceId`, and has an allowed provider.
  - Owner check: the page already only resolves the caller's own accounts, so this is a cheap guard.
  - Provider check: needed, because an `EMAIL_GROUP` creator sees that account in their own list.
- Lingui strings via `t` / `msg`. Do not commit catalogs.

### Generated types

- `npx nx run twenty-front:graphql:generate --configuration=metadata`.
- Commit the regenerated metadata types with the feature.

### Test

- One integration spec: `test/integration/metadata/suites/connected-account/update-connected-account-scope.integration-spec.ts`.
- The `describe` name contains `@custom`.
- Cases:
  - The owner switches `USER` → `WORKSPACE` → `USER`, and the column is updated.
  - A non-owner gets an ownership violation.
  - An `APP` or `EMAIL_GROUP` account is rejected.

### Docs

- Add `FEATURE.md` in this folder after implementation, with the summary, a source map and the live checks.

## Live checks

On the dev stack:

- As the owner, flip a Gmail or IMAP account to Workspace.
- As a second member, confirm the account shows in the workflow send-email sender picker and that sending from it works.
- Confirm it still does not appear in the second member's app-preferences list.
- Flip it back through the modal, confirm it disappears from the second member's picker, and confirm that an existing workflow step using it still sends.

## Out of scope

- A scope picker in the connect flow.
- Admin management of other members' shared accounts in the UI.
- Changes to `isAdministrableByCaller`, Communication channels, the workflow executor, or app-preferences list filtering.

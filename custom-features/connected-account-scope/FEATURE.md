# Share a connected account with the workspace

**Status:** implemented on `upgrade/2.66`; checked live on the dev stack. Read [PLAN.md](PLAN.md) for the decisions and the trace of the existing scope behaviour.

**Evidence:** the `upgrade/2.66` source, compared with `twenty/v2.66.3`. Deployment state is not inferred from code.

## Native behavior

`core.connectedAccount.scope` (`USER` or `WORKSPACE`) exists since 2.49. Gmail, Microsoft and IMAP/SMTP/CalDAV accounts are always created as `USER` and nothing can change it. Communication email channels (`EMAIL_GROUP`) are created as `WORKSPACE`.

## Behavior

- The account detail page (`/settings/app-preferences/accounts/:connectedAccountId`) has an **Access** card on the Emails and Calendar tabs with "Only me" (`USER`) and "Workspace" (`WORKSPACE`).
- Only the owner sees the card and can change the scope. Only `GOOGLE`, `MICROSOFT` and `IMAP_SMTP_CALDAV` accounts accept it; `APP` and `EMAIL_GROUP` are rejected.
- Sharing saves immediately. Unsharing asks for confirmation first. There is no workflow dependency check, matching Communication: saved workflow steps keep sending because the executor does not check scope.
- `WORKSPACE` keeps its existing meaning: every member, workflow and AI agent can send from the account, and members with the `WORKSPACE` permission can administer it through the API. It does not change who can read synced emails; channel visibility rules key off the owner.
- Unchanged: new connections default to `USER`, the app-preferences list still shows only the caller's own accounts, `isAdministrableByCaller`, Communication channels and the workflow executor.

## Upgrade path

No schema change and no upgrade command. The new mutation and its metadata types ship with the code.

## Verify after an upgrade

Check that `isConnectedAccountUsableByCaller`, `buildConnectedAccountUsableByCallerWhere` and `isAdministrableByCaller` still key off `scope` and `userWorkspaceId` as described in PLAN.md, and that `SettingsAccountDetail` still resolves only the caller's own accounts. Run the `@custom` integration spec. Live-check: flip a Gmail or IMAP account to Workspace and back through the modal, and confirm the column in `core."connectedAccount"`.

## Source map

| Area | File |
|---|---|
| Service | `packages/twenty-server/src/engine/metadata-modules/connected-account/connected-account-metadata.service.ts` (`updateScope`) |
| Mutation | `packages/twenty-server/src/engine/metadata-modules/connected-account/resolvers/connected-account.resolver.ts` (`updateConnectedAccountScope`) |
| Test | `packages/twenty-server/test/integration/metadata/suites/connected-account/update-connected-account-scope.integration-spec.ts` |
| Card | `packages/twenty-front/src/modules/settings/accounts/components/SettingsAccountsScopeCard.tsx` |
| Hook and document | `packages/twenty-front/src/modules/settings/accounts/hooks/useUpdateConnectedAccountScope.ts`, `packages/twenty-front/src/modules/settings/accounts/graphql/mutations/updateConnectedAccountScope.ts` |
| Page and modal | `packages/twenty-front/src/pages/settings/accounts/SettingsAccountDetail.tsx` |
| Generated types | `packages/twenty-front/src/generated-metadata/`, `packages/twenty-client-sdk/src/metadata/generated/` |

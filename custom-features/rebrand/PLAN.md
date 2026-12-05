# PORT PLAN 08: Web3 CRM rebrand → upstream twenty v2.59.3

**Scope, as you narrowed it:** upstream will not ship this, so the plan covers two things: (1) carrying the fork's net rebrand (`git diff c9b0dc8 cf23562`) onto v2.59.3 (94d33cb), and (2) the Twenty branding that upstream added between v2.55 and v2.59.3. White-label research and the strategy-options comparison were skipped. Rebrand **user-facing UI and email only** (your answer 2), plus the AI-facing text (your answer 5).

References are in `reference/08-rebrand/`:
- `c9b0dc8..cf23562.text.diff`: the net diff without the 112 binary icons;
- `c9b0dc8..cf23562.stat.txt`;
- `apply-3way-on-v2.59.3.txt`.

## 1. How the fork's rebrand lands on v2.59.3

The check was a dry run: `git apply --cached --3way` into a temporary index read from 94d33cb, with no worktree and no checkout. **198 of 203 files apply cleanly**, including all 112 icons. Five conflicted. After your decisions, only **one** conflict is left, because the other files are no longer carried:

| File | Upstream cause | Plan |
|---|---|---|
| `twenty-front/.../applications/components/AppConnectionHeader.tsx` | #29640 (f92bb93) adds workspace and app logos | **Re-apply:** swap `twenty-logo.svg` → `web3-crm-logo.svg` at line 88 |
| `twenty-front/.../getting-started/constants/GettingStartedImportPrompt.ts` | #29765 rewrote the prompt | **Drop the fork edit.** Getting Started is disabled (§2) |
| `twenty-server/.../getting-started/constants/getting-started-step-content.constant.ts` | #29671, #29763 and #29980 restructured the steps | **Drop the fork edit** (§2) |
| `twenty-front/.../settings/hooks/useSettingsNavigationItems.tsx` | #29614 switched to `useLingui` | **Drop the fork's deletion.** Hide the items with one-line edits instead (§3) |
| `twenty-front/.../settings/security/components/SettingsSecurityIframeMediaPermissions.tsx` | #29950 moved the "Reload open Twenty tabs" string out of this file | **Take upstream's file.** Apply the edit in its new home (§5 #2) |

Fork edits that are **dropped** on purpose (this also shrinks the fork's footprint):
- **Getting Started:** `getting-started-handover-workflow.constant.ts`, plus the two files in the table above.
- **The Community page**, `pages/settings/community/SettingsCommunity.tsx`. You chose to leave upstream's page. With the menu item hidden it's reachable only by typing `/settings/community`, which then shows Twenty's Discord, X, Partners and Changelog cards.
- **The email server-address change:** the `serverUrl` prop in `BaseEmail.tsx` and `Logo.tsx`, and the `new URL(link).origin` edits in 10 templates (`billing-*` ×3, `clean-/warn-suspended-workspace`, `password-reset-link`, `password-update-notify`, `send-email-verification-link`, `send-invite-link`, `validate-approved-access-domain`). These go back to upstream and are replaced by a fixed logo address (§4).

Everything else in the fork's diff is kept as is: strings, icons, `web3-crm-logo.svg`, `Footer`/`BaseHead`/`WhatIsTwenty`, `getTwentyWebsiteUrl`, the DPA filename and the server copy.

## 2. Disable Getting Started and everything tied to it

Getting Started is disabled in code, independent of the `IS_GETTING_STARTED_ENABLED` flag. If upstream removes or changes the flag, the result is a merge conflict or a typecheck failure, never Getting Started coming back. Nothing is deleted and the GraphQL schema is unchanged.

- Front: `useIsGettingStartedEnabled` returns `false`. Everything hangs off it: the page redirect, `useGettingStartedProgress` (also returns no progress now), the sidebar card, `useShouldOpenGettingStarted`. `GettingStartedOpenedSection` bypassed the hook (route check only), so it is now gated too.
- Server: both resolvers stay registered, with `AccessPolicyGuard` `userSession: false`, so every query and mutation is rejected by the existing guard.
- Onboarding: `setOnboardingInviteTeamPendingFromInviteSuggestions` always returns early; the flag check at the book-call step is dropped (behaves as "flag off").
- `default-feature-flags.ts` stays as upstream. The dev seeder, Admin Panel flag metadata and `completeStep(INVITE_TEAM)` (writes a user var only) are left alone.
- No upgrade command needed: existing flag rows are irrelevant.

## 3. Disable the Community, Support and Documentation menu items

File: `useSettingsNavigationItems.tsx`. This replaces the fork's ~25-line deletion, which is what conflicted.

| Item | v2.59.3 line | Edit |
|---|---|---|
| Community | 207 `isHidden: !permissionFlagMap[PermissionFlagType.WORKSPACE],` | → `isHidden: true,` (`permissionFlagMap` is still used elsewhere, so no unused variable) |
| Documentation | 216–221 (no `isHidden`) | Add `isHidden: true,` |
| Support | 213 `isHidden: !isSupportChatConfigured,` | **No code edit.** It only shows when `SUPPORT_DRIVER=FRONT` with a Front chat id. The default is `NONE` (`config-variables.ts:1459`), and ai-fin's Ansible doesn't set it. Forcing `isHidden: true` would leave `isSupportChatConfigured`, `supportChat` and two imports unused, which brings back the conflict-prone deletion |

## 4. Email logo: built from the server's own base URL

The logo address is built from server settings, not hardcoded. `DomainServerConfigService.getBaseUrl()` (`domain/domain-server-config/services/domain-server-config.service.ts:19`) already returns that address:
- `FRONTEND_URL` (or `SERVER_URL`), with `DEFAULT_SUBDOMAIN` prefixed when `IS_MULTIWORKSPACE_ENABLED`. So `example.com` with `app` gives `https://app.example.com`.
- It's the same base the login and invite links use.

**Where to plug it in.** All 9 system-email senders render their HTML, then call `EmailService.send()` (`email/email.service.ts`), which queues it for `EmailSenderService`. Absolutizing the logo there covers every email with **no template edits**.

| File | Edit |
|---|---|
| `twenty-emails/src/constants/DefaultWorkspaceLogo.ts` | Keep the fork's value `'/images/icons/android/android-launchericon-192-192.png'` (applies cleanly) |
| `twenty-emails/src/index.ts` | Add `export * from './constants/DefaultWorkspaceLogo';` |
| `twenty-emails/src/components/Logo.tsx` | `src={DEFAULT_WORKSPACE_LOGO}`, `alt={i18n._('Web3 CRM logo')}`. That's 2 lines plus an import, using upstream's shape with no `serverUrl` prop |
| `twenty-server/.../email/email.module.ts` | Add `DomainServerConfigModule` to `imports` |
| `twenty-server/.../email/email.service.ts` | Inject `DomainServerConfigService`. In `send()`, when `html` is a string, replace every `"${DEFAULT_WORKSPACE_LOGO}"` with `"${new URL(DEFAULT_WORKSPACE_LOGO, this.domainServerConfigService.getBaseUrl())}"` before queueing. Add a one-line why-comment |
| New `email/__tests__/email.service.spec.ts` (`@custom`) | Rendered `TwoFactorAuthenticationRemovedEmail` HTML queues with `src="https://app.example.com/images/icons/android/…"`. The HTML is unchanged when the logo path is absent |

**Effect:**
- The header logo shows in **every** system email: the 10 with links, all 5 two-factor emails (3 of them new upstream), `server-admin-access-changed` and `test`.
- `validate-approved-access-domain.email.tsx:69` already falls back to `DEFAULT_WORKSPACE_LOGO` when a workspace has no logo, so that fallback becomes absolute too. Upstream's file needs no edit.
- Future upstream emails need nothing.
- The fork's text fallback in `Logo` goes away, because there's always a URL.

**Trade-offs:**
- The image is fetched from `https://app.example.com/images/...`, the front end's public static path, which needs no login. It has to be reachable by mail clients.
- The react-email preview (`nx start twenty-emails`) shows a broken image, because the path is relative until `EmailService` rewrites it. Preview only.
- It's a string replace on rendered HTML, matched on the exact quoted constant, so attribute order doesn't matter.

The front end's own `DEFAULT_WORKSPACE_LOGO` (`ui/navigation/navigation-drawer/constants/DefaultWorkspaceLogo.ts`) keeps the fork's relative path. It works in the browser, and that edit applies cleanly.

## 5. New upstream branding to rebrand (user-facing UI, email, AI text)

| # | Where | Edit |
|---|---|---|
| 1 | `twenty-front/.../applications/components/AuthorizeClientIdentityNotice.tsx` (OAuth authorize page) | `Registered with Twenty as the official {appName}` → `Web3 CRM` |
| 2 | `twenty-front/.../settings/applications/components/SettingsApplicationIframeMediaPermissionsSection.tsx` | "Reload open Twenty tabs…" → `Web3 CRM` |
| 3 | `twenty-server/.../application-marketplace/constants/marketplace-built-in-applications.constant.ts`, **Claude and ChatGPT entries only** | The 4 description strings ("your Twenty records", "Connect Claude/ChatGPT to Twenty…") → `Web3 CRM`; `connectorName=Twenty` → `connectorName=Web3%20CRM` (it's inside a URL). **The Twenty CLI entry is untouched** (your answer 2): its strings, docs links and `twenty-cli.svg`/cover assets stay |
| 4 | `twenty-server/.../connection-provider/oauth-discovery/utils/build-oauth-discovery-client-metadata.util.ts` (shown on third-party OAuth consent screens) | `client_name: 'Web3 CRM'`, `TWENTY_WEBSITE_URL = 'https://web3p.in'` |
| 5 | `twenty-server/.../api/mcp/utils/build-mcp-generic-mode-instructions.util.ts:8` (AI-facing) | `…for a Web3 CRM workspace.` |
| 6 | `twenty-server/.../api/mcp/utils/build-mcp-twenty-primitives-instruction-lines.util.ts:12,17` (AI-facing) | `Web3 CRM primitives:` and `…never for Web3 CRM's own data.` Function and file names stay |
| 7 | `twenty-server/.../ai-front-component/schemas/front-component-draft.schema.ts:18` (AI-facing) | "Twenty adds the theme…" → "Web3 CRM adds the theme…". `twenty-client-sdk` package names stay |

**No change:**
- **Privacy → "Sharing with Twenty"** (your choice). The whole Privacy tab needs `IS_AI_DATA_POLICY_ENABLED`, which is off and not a default. Its only non-cloud content is the "Allow Support Team Access" switch, which already shows under Security → Support while that flag is off.
- **Billing and Twenty-Cloud-only screens**, which never render here: Privacy safeguards and compliance, partner codes and the keep-plan button.
- **Getting Started strings and logos** (§2).

## 6. Steps

1. Apply the net fork diff with `--3way`, excluding the dropped files listed in §1. Resolve `AppConnectionHeader.tsx`.
2. §2: the one-line default-flag removal.
3. §3: the two `isHidden: true` edits.
4. §4: the logo constant export, `Logo.tsx`, `EmailModule`/`EmailService`, and the new spec.
5. §5 #1–#7.
6. Update the specs and snapshots that assert changed strings: search `__tests__` and `*.spec.ts` for each edited string and for `serverUrl`. The fork's own `mcpSetup.test.ts` change applied cleanly.

## 7. Validation

- `npx nx build twenty-shared --skip-nx-cache`, then `npx tsgo -p tsconfig.json --noEmit` in `twenty-front`, `twenty-server` and `twenty-emails`.
- `npx nx lint:diff-with-main twenty-front` and `twenty-server`.
- Jest on the touched specs: `mcpSetup.test.ts` and any spec found in step 6.
- Email render: `npx nx start twenty-emails` (react-email preview). Open one two-factor email, `send-invite-link` and `validate-approved-access-domain`, and check the footer shows Web3 CRM. The logo is relative in the preview. In the running app, trigger a password reset and check the delivered email's logo `src` is `https://<DEFAULT_SUBDOMAIN>.<domain>/images/icons/android/android-launchericon-192-192.png`.
- Getting Started: on a fresh non-dev workspace, check the `featureFlag` row is absent or false, `/getting-started` redirects to `/`, there's no sidebar card, and the `gettingStartedProgress` GraphQL query is never sent.
- Settings: Community, Support and Documentation are absent from the "Other" section.

## 8. Translation impact

Every changed `t`/`msg` source string gets a new Lingui id. Non-English users see the English "Web3 CRM" text for those strings until translated. That's the fork's existing strings plus §5 #1–#2 (#3–#7 aren't Lingui strings). Catalogs stay uncommitted (CLAUDE.md). Dropping the Getting Started and Community edits removes those strings from this concern.

## 9. Conflict surface on future upgrades

- **One-line seams:**
  - `default-feature-flags.ts`;
  - two `isHidden` lines;
  - `Logo.tsx`, the `twenty-emails` index export, and `EmailModule`/`EmailService` (two small hunks);
  - the §5 string edits;
  - `AppConnectionHeader.tsx:88`.
- **Still broad:** the ~90 files of fork string edits and the 112 icons. Icons only conflict if upstream replaces them; it didn't between v2.55 and v2.59.3.

## 10. Decisions

| Q | Decision |
|---|---|
| Getting Started and related cards | **Disabled** via default-flag removal (§2); its strings aren't rebranded |
| Twenty CLI marketplace entry | **Untouched**; rebrand only user-facing UI and email |
| Hidden Getting Started strings | Follow decision 1: not rebranded, and the fork's edits dropped |
| Two-factor email logo | **Yes**, for all emails, with the address built from the server base URL (`DEFAULT_SUBDOMAIN` + domain) in `EmailService` (§4) |
| AI-facing text | **Rebrand** (§5 #5–#7) |
| Community, Support and Documentation menu | **Disabled:** `isHidden` for Community and Documentation; Support stays off through config (§3) |
| Community page | **Upstream's page** (fork edit dropped) |
| Privacy "Sharing with Twenty" | **No code change** |

**Open:** none.

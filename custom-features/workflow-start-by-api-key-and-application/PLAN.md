# Start workflow runs with API keys and application tokens

**Status:** implemented 2026-12-05 (see **As built** at the end).

**Source reviewed:** `upgrade/2.66` at `89766ca7250` (Twenty `v2.66.3` plus the fork's custom commits).

Let an API key, and an application token that carries no user, start a workflow run through `runCoreWorkflowVersion`. Today only a member can, directly or through an application or OAuth client acting for them. A run started this way must never act with more than its caller is allowed.

## Decisions

1. An API-key run acts as **the key, narrowed by the workflow's application**. It never acts with the application's own role.
2. API keys can start **any** workflow: built in the workspace or owned by an installed app. Private workflows stay refused.
3. An application without a user can start **its own** workflows only. The workspace custom application keeps its reach to every workflow, as today. The run acts with the workflow's application role, like cron, database-event and webhook runs.
4. OAuth clients without a user stay refused. These are external server-to-server integrations using the client-credentials grant. The Twenty CLI is not one of them: it signs in through the browser and carries the member.
5. Unchanged:
   - Members, apps acting for a member, and OAuth clients acting for a member.
   - The AI/MCP `run_workflow_version` tool, which stays member-only.
   - Front-end behaviour.
   - Version status and trigger type: like a member, a caller can start a DRAFT version and any trigger type.

## Why native Twenty refuses these callers

Native Twenty requires a person because the run service builds the run's actor from a workspace member. The commits treat opening it as undecided:
- #22924 (`dd9763a7a03`) kept `runWorkflowVersion` user-only because "it needs a workspace member to attribute `createdBy`", and asked whether that was a deliberate product stance.
- #26068 (`a64ade72209`) calls opening the core API to API keys "a tracked open decision".
- #28058 (`86190d3511c`) refused application tokens on workflow **writes**, to stop apps borrowing the workspace custom application's role. It kept starting runs open to apps acting for a user, on their own workflows.

Ordinary records already accept API keys and applications as actors. `buildActorMetadataFromAuthContext` produces source `API` (the key's name) or `APPLICATION` (the app's name and `applicationId`). The real constraint is the run's identity.

`createdBy.source === MANUAL` with a member ID makes the run act as that member, narrowed by the workflow's application (`isActingOnBehalfOfUser`, `workflow-execution-context.service.ts`). Any other source makes the run act as the workflow's application.

Workflows built in the UI belong to the workspace custom application. Its granted role reads and updates every record and every setting (`build-workspace-custom-application-granted-flat-role.util.ts`). If key-started runs fell into the application branch, a narrowly scoped key could start a UI-built workflow that acts with near-full access. Decision 1 closes that.

## Flow after the change

```
caller ──runCoreWorkflowVersion──► CoreWorkflowRunResolver   guard: member | app±user | OAuth+user | API key
                                    │
                                    ▼
                         CoreWorkflowVersionRunService.run    (any WorkspaceAuthContext)
                           1. visibility check (private workflows: member only, unchanged)
                           2. "own workflows" check (applications only, unchanged)
                           3. createdBy + trigger payload from the caller
                                    │
                                    ▼
                         CoreWorkflowRunnerService.run        (unchanged)
                                    │
                                    ▼
                         RunWorkflowJob → WorkflowExecutionContextService.buildExecutionContext
                           MANUAL + workspaceMemberId → member ∩ workflow app   (unchanged)
                           API + context.apiKeyId     → API key ∩ workflow app  (new)
                           anything else              → workflow app            (unchanged)
```

| Caller | `createdBy` | `trigger.metadata.workspaceMemberId` | Run acts as |
|---|---|---|---|
| Member (unchanged) | `MANUAL`, member name, member ID | member ID | member, narrowed by the workflow's app |
| API key | `API`, key name, `context.apiKeyId` | absent | key's role, narrowed by the workflow's app |
| Application without a user | `APPLICATION`, app name, `context.applicationId` | absent | workflow's app role |

`buildWorkflowRunCreatedBy` keeps setting `context.applicationId` to the workflow's application. For an API-key run, the actor's context therefore holds both the key and the workflow's application.

## Implementation

### 1. Resolver guard: `core-workflow-run.resolver.ts`

- `AccessPolicyGuard`: set `apiKey: true` and `application: { withUser: true, withoutUser: true }`. Keep `oauthClient: { withUser: true, withoutUser: false }`, every `userSession` setting, and `requiredPermissionFlags: [WORKFLOWS]`.
- Remove the `isUserAuthContext` check and the `AuthenticationError` import. Pass `getWorkspaceAuthContext()` straight to the service.
- The WORKFLOWS permission now has to come from the key's role or the application's role. Verify in the integration case that the guard checks the flag against the key's and the app's roles, as it does for member sessions.

### 2. Run service: `core-workflow-version-run.service.ts`

- Widen `authContext` to `WorkspaceAuthContext`. Its two callers are the resolver and `run-workflow-version.tool.ts`. The tool keeps its own `isUserAuthContext` refusal, so its behaviour is unchanged.
- The visibility and "own workflows" checks stay as they are.
  - `isPrivatableEntityVisibleToCaller` already returns false for private workflows when the caller isn't a member.
  - `getReachableApplications` already returns `all` for API keys and the workspace custom application, and `own` for every other application.
- Replace `buildWorkflowRunTriggerContext({ workspaceMember, payload })` with a version that takes the auth context:
  - **member** (`isUserAuthContext`): exactly today's payload and `createdBy`.
  - **API key:** `createdBy = { ...buildActorMetadataFromAuthContext(authContext), context: { apiKeyId: authContext.apiKey.id } }`.
  - **application:** `createdBy = buildActorMetadataFromAuthContext(authContext)` (source `APPLICATION`).
  - **payload for non-members:** `{ ...payload, [WORKFLOW_TRIGGER_PAYLOAD_KEY]: { ...payload } }`, with no metadata member ID.
  - **other context types** (system, pending activation): refuse; the guard already blocks them.
- Keep `apiKeyId` in the run path only. `buildCreatedByFromApiKey` is shared by every record write, so it doesn't change.

### 3. Actor type: `twenty-shared/src/types/composite-types/actor.composite-type.ts`

- Add `apiKeyId?: string` to `ActorMetadata.context`. The column is `RAW_JSON`, so there's no schema change or migration.
- Check whether a zod actor schema in `twenty-shared/src/workflow` or the front end validates `createdBy.context` strictly. If one does, add the key there. The source review found none.

### 4. Execution context: `workflow-execution-context.service.ts`

- Add a branch before the application fallback. When `createdBy.source === FieldActorSource.API` and `createdBy.context.apiKeyId` is set:
  - `apiKeyService.validateApiKey(apiKeyId, workspace.id)` throws when the key is missing, revoked or expired. Map that to `WorkflowStepExecutorException(FORBIDDEN)` with "The API key that started this run is revoked, expired or deleted". This mirrors a removed member failing a member's run.
  - Build the context as `{ ...buildApiKeyAuthContext({ workspace, apiKey: fromApiKeyEntityToFlat(apiKey) }), application }`.
  - Precedent: `agent-run-caller-context.service.ts` rebuilds a key caller the same way from a saved `callerApiKeyId`.
- `resolvePermissionsPrincipalsWithRoles` already resolves an API key with an application into the key's main principal plus that application's principal, so the existing role intersection applies. The existing `findRoleIds` check stays: "No role is left to run this step with".
- `isActingOnBehalfOfUser` stays false for API-key runs. These code paths already handle a run that isn't acting for a person:
  - `getUserFromAuthContext` gives logic-function steps the application token;
  - form steps have nobody to fill them;
  - usage spenders handle API-key contexts.
- Inject `ApiKeyService`, and add its module to `WorkflowExecutionContextModule` if it isn't already reachable there.

### 5. Retry, resume and delays

These need no code change. `retryWorkflowRun`, `resume` and delayed resumes rebuild the execution context from the stored `createdBy`, so revocation is checked again on every resume. That matches the existing check of current application permissions on delayed resumes.

### 6. Documentation

- `custom-features/workflow-start-by-api-key-and-application/FEATURE.md`: update its status, commits and source map when implemented.
- `custom-features/README.md`: index row.
- No public twenty-docs change. The fork doesn't publish user docs.

## Tests

The changed rules are authorization contracts, so each gets one integration case in the nearest existing spec. No new spec files and no new unit tests.

| Contract | Spec |
|---|---|
| An API key starts a run, and `createdBy` is `API` with the key's name and `apiKeyId` | `successful-core-workflow-version-run.integration-spec.ts` |
| An API-key run cannot write a record the key's role cannot write, even on a workspace-built workflow | `application-workflow-execution-permissions.integration-spec.ts` |
| A run fails FORBIDDEN after its API key is revoked (delayed resume) | `application-workflow-execution-permissions.integration-spec.ts`, next to "checks the current application permissions again when a delayed run resumes" |
| An application without a user starts its own workflow; the run acts with the app role and `createdBy` is `APPLICATION` | `application-workflow-execution-permissions.integration-spec.ts`, beside "only lets an application token start that application workflows" |
| An application without a user cannot start a workspace or another app's workflow | the same file, extending "refuses an application token starting a workspace workflow" to the no-user token |
| An API key cannot start another member's private workflow, and nothing about it is revealed ("Workflow not found") | `failing-core-workflow-version-run.integration-spec.ts`, add an API-key row to the caller cases |
| A client-credentials OAuth token is still refused | `failing-core-workflow-version-run.integration-spec.ts` |

Update any case that asserts today's refusal of API keys or app-only tokens on `runCoreWorkflowVersion`. The source review found none asserting it directly.

Also run:
- server typecheck, lint, and the `twenty-shared` build;
- the workflow integration suites above;
- `build-workflow-run-trigger-context.util.spec.ts`, whose member behaviour must stay identical.

## Acceptance on the dev stack

1. Create an API key with a role that can read but not update Demo Reports and has the WORKFLOWS permission. Start a workspace workflow that updates a Demo Report.
   - Expected: the run is created, `createdBy` shows the key, and the update step fails as forbidden.
2. Give the key's role update access and rerun.
   - Expected: the update succeeds.
3. Revoke the key during a delay step.
   - Expected: the run fails when it resumes.
4. With a logic function's `TWENTY_APP_APPLICATION_ACCESS_TOKEN` (no user), start one of that app's workflows.
   - Expected: it succeeds, and `createdBy` is the app.
5. With the same token, start a workspace workflow.
   - Expected: it's refused.

## Risks

- **Upstream may decide differently.** Upstream treats API-key access to the core workflow API as an open decision. If a later release opens it with other rules, drop this patch rather than merging two policies.
- **Owning app with a broader role than the key.** If an installed app's role is broader than the key, the intersection keeps the run at the key's level. That's intended. Watch for apps whose workflows assume the app's full role: they fail when a narrow key starts them.
- **Trigger variable stays empty.** Workflow builders that reference `trigger.metadata.workspaceMemberId` get no value for runs started by keys and apps. That's the same as webhook runs today.

## As built (2026-12-05)

Implemented as planned, with these details:
- `buildWorkflowRunTriggerContext` takes the auth context and has no caller-type check of its own; the resolver guard and `buildActorMetadataFromAuthContext` already refuse other callers.
- The run service gets the caller's application with `getAuthContextApplication`.
- Extra case: `requires the WORKFLOWS flag on the %s role` (API key and application) in `failing-core-workflow-version-run.integration-spec.ts`, which proves the guard checks the flag against the key's and the app's roles (Implementation step 1).
- The private-workflow case is a single API-key test, `hides another member private workflow from an API key`; member and admin callers are already covered.

Checks: server typecheck, oxlint, oxfmt, `build-workflow-run-trigger-context.util.spec.ts`, and the integration specs `successful-core-workflow-version-run`, `failing-core-workflow-version-run`, `application-workflow-execution-permissions` and `core-workflow-application-auth` (4 suites, 58 tests). With the API execution branch disabled, the narrow-key write case and the revoked-key case both fail.

Dev-stack acceptance, 2026-12-05 (temporary role, key and workflows, removed afterwards):
1. Narrow key: the update step failed with "Entity performing the request does not have permission". `createdBy` was `API`, the key's name, no member, and `context` holding the key's `apiKeyId` and the workspace custom application's `applicationId`.
2. After the role gained update access, the run completed and updated the report.
3. Key revoked during a 10-second delay: the update step failed with "The API key that started this run is revoked, expired or deleted"; the report was unchanged.

Steps 4 and 5 (application token without a user) were not repeated on dev; the integration cases `starts an own workflow without a user as the application and applies its role` and `refuses an application token starting a workspace workflow (with user: false)` cover them.

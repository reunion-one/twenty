# Start workflow runs with API keys and application tokens

**Status:** implemented in the current source. Read [PLAN.md](PLAN.md) for the decisions, implementation steps and tests.

**Evidence:** the `upgrade/2.66` source at `89766ca7250` and the upstream commits named in the plan. Deployment state is not inferred from code.

## Native behavior

`runCoreWorkflowVersion` starts a run only when a workspace member is behind the call:
- a member's session;
- an OAuth client acting for a member, such as the Twenty CLI after browser sign-in;
- an application token that carries a member, such as a logic function triggered by a member's change.

API keys, application tokens without a member, and client-credentials OAuth tokens are refused.

The run records the member as its creator (source `MANUAL`) and executes as that member, narrowed by the workflow's application.

As a consequence, a logic function can start a workflow only when a person caused its trigger. Records written by API keys, crons, other applications, or workflow runs acting as their application cannot start one.

Upstream ties the member requirement to how the run's creator is recorded. It lists opening the API to API keys as an open decision.

## Desired behavior

- **API key:** can start any workflow its role can reach, except private workflows of members. The run records the key as its creator (source `API`, key name and key ID). It executes with the key's role, narrowed by the workflow's application, so it never exceeds what the key may do. If the key is revoked, expired or deleted, the run fails at its next step or resume.
- **Application without a member:** can start its own workflows only. The workspace custom application can start any workflow, as today. The run records the application as its creator (source `APPLICATION`) and executes with the workflow's application role, like cron, database-event and webhook runs.
- **Unchanged:**
  - Member-backed callers.
  - Client-credentials OAuth tokens, which stay refused.
  - The AI/MCP `run_workflow_version` tool, which stays member-only.
  - Version status and trigger-type rules.

Runs started by keys or applications carry no member in `trigger.metadata.workspaceMemberId`. Form steps in those runs have nobody to fill them, as with automated runs.

## Source changes

| File | Change |
|---|---|
| `packages/twenty-server/src/engine/core-modules/workflow/resolvers/core-workflow-run.resolver.ts` | Guard accepts API keys (line 33) and applications without a user (line 35); the user-only check is removed. |
| `packages/twenty-server/src/engine/core-modules/workflow/services/core-workflow-version-run.service.ts` | Accepts any `WorkspaceAuthContext`; the caller's application comes from `getAuthContextApplication` (line 40). |
| `packages/twenty-server/src/modules/workflow/workflow-trigger/utils/build-workflow-run-trigger-context.util.ts` | `createdBy` from `buildActorMetadataFromAuthContext`, plus `context.apiKeyId` for keys; member metadata only for members. |
| `packages/twenty-shared/src/types/composite-types/actor.composite-type.ts` | `ActorMetadata.context.apiKeyId` (line 68). |
| `packages/twenty-server/src/modules/workflow/workflow-executor/services/workflow-execution-context.service.ts` | API branch (line 155): revalidates the key, maps a missing, revoked or expired key to FORBIDDEN, runs as key ∩ workflow app. `ApiKeyModule` imported in `workflow-execution-context.module.ts`. |
| `packages/twenty-server/test/integration/graphql/utils/arrange-api-key-with-permission-flags.util.ts` | Returns `apiKeyId`. |
| Workflow integration specs (see PLAN.md) | One case per authorization contract. |

## Verify after an upgrade

Check upstream first: if it has opened `runCoreWorkflowVersion` to API keys or app-only tokens, compare its rules with this feature before carrying the patch.

Otherwise:
1. Confirm the guard, the run service and the execution branch still exist where the source map says.
2. Rerun the integration cases listed in PLAN.md.
3. On a fixture workspace, repeat the acceptance steps in PLAN.md: a narrow key cannot write beyond its role, a revoked key fails a resumed run, an app-only token starts its own workflow but not a workspace one.

# Workflow Version and Workflow Run custom-field updates

**Status:** implemented directly and reviewed locally, 2026-11-26. Not deployed, committed or pushed.

**Source reviewed:** local `staging` checkout at `960735187e6b88f59a3176d3ce58ed7a21cf4307`.

Allow ordinary single-record updates to custom fields on workspace `workflowVersion` and `workflowRun` records, while retaining their existing restrictions on built-in fields. The immediate consumers are the custom Workflow Version `slug` and Workflow Run `jobCustom` relation used by the planned Default Web3 App.

## Decisions and scope

- Keep Workflow Run's current `name` allowance.
- Workflow Version currently has no built-in field allowance; keep it that way.
- Additionally allow fields that exist on the target object, are not system fields or system side effects, and do not belong to Twenty's standard application. This covers workspace-added and installed-app extension fields, subject to normal permissions.
- Validate relation input keys through their field metadata: `jobCustomId` belongs to the `jobCustom` field. Do not infer custom status from an `Id` suffix or hardcode the two consumer field names.
- Reject the entire request if any submitted key is unknown or protected. Preserve the existing `WorkflowQueryValidationException` and `Method not allowed.` refusal.
- Preserve the server-generated `updatedBy` stamp. The wildcard `*.updateOne` hook runs first and replaces the submitted actor value with the authenticated actor; the workflow validator excludes that injected key from custom-field validation.
- Keep ordinary object, field, row-level and relation permission checks and database constraints intact. No administrator bypass.
- Change only the two `updateOne` hooks and their shared validation wiring. Keep bulk update hooks blocked.
- No new tests or test harnesses, as requested. No schema changes, migrations, new API, UI changes, or app implementation are needed for this server change.

`isSystem: false` alone is insufficient: built-in workflow fields can have that value. Use the existing `belongsToTwentyStandardApp` classifier as well, rather than opening status, steps, state or core workflow identifiers to ordinary updates.

## Current restrictions

| Entry point                 | Current behavior                    | Planned behavior                                   |
| --------------------------- | ----------------------------------- | -------------------------------------------------- |
| `workflowRun.updateOne`     | Only `name` is accepted             | `name` plus eligible custom fields                 |
| `workflowVersion.updateOne` | Every update is rejected            | Eligible custom fields only                        |
| Both `updateMany` hooks     | Every update is rejected            | Unchanged                                          |
| `Job.workflowRuns`          | One-to-many input cannot be written | Unchanged; write `WorkflowRun.jobCustomId` instead |

Source hooks:

- [Workflow Run updateOne](../../packages/twenty-server/src/modules/workflow/common/query-hooks/workflow-run-update-one.pre-query.hook.ts)
- [Workflow Version updateOne](../../packages/twenty-server/src/modules/workflow/common/query-hooks/workflow-version-update-one.pre-query.hook.ts)
- [Workflow query-hook module](../../packages/twenty-server/src/modules/workflow/common/query-hooks/workflow-query-hook.module.ts)

## Minimal implementation

1. Add one small shared validation service beside the workflow query hooks. Reuse `WorkspaceManyOrAllFlatEntityMapsCacheService` to obtain the target workspace's object and field maps. Resolve the object by the hook's `objectName` and only examine its own fields.
2. Reuse `buildFieldMapsFromFlatObjectMetadata` for `fieldIdByName` and `fieldIdByJoinColumnName`. Resolve each submitted custom data key through those maps and apply the rule below. Missing object/field metadata must refuse custom writes rather than allow them.
3. In Workflow Run's hook, pass its existing allowed field list, `['name']`, to the validator and return the payload after validation.
4. In Workflow Version's hook, accept the normal `(authContext, objectName, payload)` arguments, validate with an empty built-in allowlist, and return the payload after validation.
5. Register the service in `WorkflowQueryHookModule` and wire the existing metadata-cache provider using the repository's dependency-injection convention. Avoid another cache or metadata query abstraction.

Per-key rule, expressed as pseudocode:

```text
existingAllowedFields includes key
OR
  target object's field metadata exists
  AND field.isSystem is false
  AND field.isSystemSideEffect is false
  AND belongsToTwentyStandardApp(field) is false
```

Reuse:

- [Standard application classifier](../../packages/twenty-server/src/engine/metadata-modules/utils/belongs-to-twenty-standard-app.util.ts)
- [Field-name and join-column maps](../../packages/twenty-server/src/engine/metadata-modules/flat-field-metadata/utils/build-field-maps-from-flat-object-metadata.util.ts)
- [Existing metadata-cache usage](../../packages/twenty-server/src/engine/core-modules/actor/services/actor-from-auth-context.service.ts)

## Persistence path already checked

The proposal changes an early refusal; the generic update machinery already handles the requested values:

1. [DataArgProcessorService](../../packages/twenty-server/src/engine/api/common/common-args-processors/data-arg-processor/data-arg-processor.service.ts) resolves field names and owning relation join columns. It retains validated text such as `slug` and validated UUIDs such as `jobCustomId`. One-to-many writes are rejected separately and remain unsupported.
2. [CommonBaseQueryRunnerService](../../packages/twenty-server/src/engine/api/common/common-query-runners/common-base-query-runner.service.ts) runs argument processing, then the pre-query hooks, then the database operation.
3. [CommonUpdateOneQueryRunnerService](../../packages/twenty-server/src/engine/api/common/common-query-runners/common-update-one-query-runner.service.ts) calls updateMany's `run` method directly with an ID filter. It does not call updateMany's `execute`, so a single-record update does not execute the blocked updateMany pre-hook.
4. [WorkspaceRepository](../../packages/twenty-server/src/engine/twenty-orm/repository/workspace-repository.ts) checks write permissions and row-level rules, formats the submitted columns, and executes the SQL update. [formatData](../../packages/twenty-server/src/engine/twenty-orm/utils/format-data.util.ts) retains metadata-backed custom columns; [buildMutationStatement](../../packages/twenty-server/src/engine/twenty-orm/sql/utils/build-mutation-statement.util.ts) includes them in `UPDATE ... SET`.
5. The existing inverse `Job.workflowRuns` query reads the foreign-key relationship stored in `WorkflowRun.jobCustomId`; no second inverse write is needed.

Normal workflow-run lifecycle writes use partial updates rather than replacing the whole record. The inspected version synchronization writes engine-owned fields and does not write a custom `slug`. These source checks support persistence, but do not replace a real update-and-read-back verification.

## Implementation sequence and validation

1. Implement the shared validator and the two hook call sites; review the complete diff against the rule above.
2. Run focused lint/format checks for the changed files and the server's direct typecheck using existing tooling. Follow the repository's memory/concurrency guidance. Add no test files or new test infrastructure.
3. After deployment is authorized, build and deploy the server change to the agreed development environment. Any connected CLI verification must use `dev-control`; do not change other remotes.
4. Use a designated development Workflow Version and Job/Workflow Run to verify actual persistence through the normal API:
   - Set a unique `slug`, then read the same version back and query it by that slug.
   - Set `jobCustomId` to the Job's record UUID, then read the run back and query the Job's `workflowRuns`; confirm both identify the same run.
   - Confirm Workflow Run `name` remains editable.
   - Confirm a protected-field update and a request mixing custom and protected fields fail, with the stored custom value unchanged.
   - Confirm ordinary write permission refusal remains effective for a caller without the required access.
5. Record the commands and results here, including checks not exercised. Restore any changed development values as appropriate. Do not add a permanent harness for these checks.

## Boundaries and remaining risks

- This plan does not create Default Web3 App, Jobs, workflows or workflow runs. That app's dispatch logic remains a separate task.
- No database schema or generated entity change is planned. The consumer fields must already exist in the target workspace, as they do in the reviewed standard-pms export.
- A slug's unique constraint still applies. The run's Job foreign key and normal access rules still apply.
- Allowing a custom field past this hook does not grant permission to edit it.
- Persistence and inverse-query behavior are source-confirmed expectations; they have not been runtime-verified with modified hooks.
- No commits or pushes without user approval; no changes under `setup/ansible/*`.

## Progress

- [x] Inspect local hooks, metadata helpers and downstream persistence path.
- [x] Record the minimal change and verification plan.
- [x] Implement directly and review the shared validator, two updateOne hooks and module wiring.
- [x] Focused lint, formatting and `git diff --check` pass.
- [x] Run the direct server typecheck: it fails with 5,130 diagnostics outside the changed files; the four changed files have zero diagnostics.
- [ ] Deploy when authorized and verify persisted values and inverse linkage.
- [ ] User review before commit or push.

## Local verification results

The four implementation files are `workflow-custom-field-update-validation.service.ts`, `workflow-run-update-one.pre-query.hook.ts`, `workflow-version-update-one.pre-query.hook.ts`, and `workflow-query-hook.module.ts`, all under `packages/twenty-server/src/modules/workflow/common/query-hooks/`.

- `node_modules/.bin/oxlint -c packages/twenty-server/.oxlintrc.json <four files> --deny-warnings`: zero warnings and errors.
- `node_modules/.bin/oxfmt --check <four files>`: passed.
- `git diff --check`: passed.
- From `packages/twenty-server`, `NODE_OPTIONS=--max-old-space-size=6144 ../../node_modules/.bin/tsgo --noEmit -p tsconfig.json --singleThreaded`: failed on 5,130 diagnostics outside the four files. The initial validator parameter mismatch was fixed; the final run has zero diagnostics in changed files. The complete output is local at `/tmp/twenty-workflow-custom-fields-typecheck.log`; do not interpret this result as a clean server typecheck.

No new tests or harnesses were added, and no unit or integration suite was run for this change. The user requested focused unit suites only if necessary; no existing focused hook suite was identified. Actual persistence, inverse linkage and permission refusals with the changed server remain pending deployment and runtime verification.


## As built on 2.66

Commit `d63a0481c51` carries the metadata-backed validator and the Workflow Run update-one hook, registered in `workflow-query-hook.module.ts`. The run keeps its native name allowance and authenticated updatedBy stamp. The current branch has no custom Workflow Version update hook: version handling belongs to the upstream 2.66 core writer. The older four-file hook plan and its verification history above are preserved as design history, not a file list for this port. See [FEATURE.md](FEATURE.md) for the current source map and upgrade verification.

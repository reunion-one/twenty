# Workflow custom-field updates

**Status:** implemented in the current source. Read [PLAN.md](PLAN.md) for implementation details and preserved decisions.

**Evidence:** current branch source and the commits below. Native-baseline summaries are inferred from the source comparison with `twenty/v2.66.3`; deployment state is not inferred from code.

## Native behavior and desired behavior

Native Workflow Run single-record updates allow their built-in name field and reject other keys through a dedicated pre-query hook. This fork also accepts keys that resolve to existing custom fields on Workflow Run, including relation join-column names such as jobCustomId.

The validator rejects the entire request if an extra key is unknown, system-managed, a system side effect or owned by Twenty's standard application. It does not infer custom status from an Id suffix. The wildcard hook's authenticated updatedBy stamp is retained; normal object, field, row and relation permissions and database constraints still apply. Bulk mutation behavior is unchanged.

The historical plan also describes a Workflow Version hook. On 2.66 the carried patch registers only the Workflow Run hook and shared validator; Workflow Version handling remains with the upstream core writer. There is no custom Workflow Version update hook to port from this branch. The Default Web3 App's slug/jobCustom usage is intent from the plan, not an app delivered by this patch.

## Commits on upgrade/2.66

`d63a0481c51`.

## Verify after an upgrade

Typecheck/lint the three runtime files below and inspect hook/module registration after an upgrade. On a separate fixture workspace, update a custom scalar and custom relation through REST and GraphQL; verify persistence and inverse linkage. Keep built-in name updates working; reject unknown/protected mixed requests; verify authenticated updatedBy and field/row permission denial. Check uniqueness and foreign-key failures still fail normally. Workflow Version behavior must be verified separately through the destination's upstream writer; do not recreate the old hook merely because the historical plan names it.

## Source map

Paths are relative to the repository root. Status compares the current source with `twenty/v2.66.3`; overlapping integration files can appear in more than one feature. Reasons describe the file's role in this feature. The concise behavior above is source-backed; any inference is explicitly labeled.

<details>
<summary>Upstream edits and new files, one file per row</summary>

| File | Change | Reason |
|---|---|---|
| [packages/twenty-server/src/modules/workflow/common/query-hooks/workflow-custom-field-update-validation.service.ts](../../packages/twenty-server/src/modules/workflow/common/query-hooks/workflow-custom-field-update-validation.service.ts) | new file | Accepts only metadata-backed custom keys beyond the built-in allowlist. |
| [packages/twenty-server/src/modules/workflow/common/query-hooks/workflow-query-hook.module.ts](../../packages/twenty-server/src/modules/workflow/common/query-hooks/workflow-query-hook.module.ts) | upstream edit | Registers the custom-field validator with the Workflow Run hook. |
| [packages/twenty-server/src/modules/workflow/common/query-hooks/workflow-run-update-one.pre-query.hook.ts](../../packages/twenty-server/src/modules/workflow/common/query-hooks/workflow-run-update-one.pre-query.hook.ts) | upstream edit | Uses custom-field validation while retaining the name allowance. |

</details>

The native Workflow Version description in the historical plan is not a claim that a custom version hook exists on 2.66; the three-file source map is the current carried patch.

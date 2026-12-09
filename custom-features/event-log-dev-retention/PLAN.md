# Event log retention for the development phase

Status: implemented. Temporary: revert before production use (see "Revert").

## Problem

Without the `AUDIT_LOGS` entitlement (our case: self-hosted, no enterprise key) event logs are kept 2 hours:

- `EventLogCleanupCronJob` runs hourly and deletes ClickHouse rows older than the retention from every event-log table except `usageEvent`.
- `EventLogsService.queryEventLogs` only returns rows newer than the retention.
- The log console disables time presets longer than the retention ("Logs are kept 2 hours.").

During development we want to keep these rows so we can inspect them later.

## Approach

Change one value in `twenty-shared`:

```ts
// packages/twenty-shared/src/constants/EventLogRetention.ts
proPlanInHours: 2,          // before
proPlanInHours: 1095 * 24,  // after: same as maxInDays, i.e. 3 years
```

Everything reads retention through this constant (via `getEventLogRetentionInHours`), so one change covers:

| Where | Effect |
|---|---|
| Cleanup cron (server) | Deletes only rows older than 3 years, so nothing is deleted in practice. Table TTLs still apply: 3 years, except 90 days for `applicationMetricEvent`. |
| Event logs query (server) | Record changes and application logs are queryable over the full window. |
| Log console (front) | All time presets enabled; label reads "Logs are kept 1095 days". |
| Application monitoring lookback (server) | Widens to the same window. |
| Settings > Security | Shows the new hours value where it mentions the non-entitlement retention. |

Not changed: `pageview`, `workspaceEvent` and `usageEvent` stay unreadable in the UI without the entitlement. Their rows are kept and can be read directly in ClickHouse.

## Why this approach

- The retention service, cleanup cron and event-logs service are `@license Enterprise`; we do not edit them. The constant and helper in `twenty-shared` are not.
- One line, no new env var or config. An env-driven value would need plumbing to both server and front (client config) for a temporary change.
- Rejected: removing the cron's repeatable job from Redis. `cron:register:all` adds it back on every deploy.
- Rejected: a ClickHouse-side copy or sinks; those are the longer-term options in issue #60.

## Conflict surface

| File | Change | Upgrade risk |
|---|---|---|
| `packages/twenty-shared/src/constants/EventLogRetention.ts` | one value | Low. Re-apply if upstream edits this object. |

## Tests

- Existing tests compare against the constant, so they keep passing: `getEventLogRetentionInHours.test.ts`, `get-application-monitoring-lookback-in-hours.util.spec.ts`.
- No new test: it is a constant value change.

## Steps

1. Edit the constant.
2. `npx nx build twenty-shared --skip-nx-cache`, restart server and front.
3. Verify:
   - log console shows presets beyond 1h enabled and the new label;
   - after the next hourly cleanup run, rows older than 2 hours remain in `objectEvent` / `applicationLog` (`SELECT min(timestamp) FROM objectEvent`).
4. Write FEATURE.md, update the README row, one commit.

## Disk

Rows now accumulate. For dev volumes this is small; check `system.parts` size occasionally if traffic grows.

## Revert

Set `proPlanInHours` back to `2` (or drop the commit). The next hourly cleanup deletes everything older than 2 hours.

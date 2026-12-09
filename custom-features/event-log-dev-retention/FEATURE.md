# Event log retention for the development phase

Temporary. Without the `AUDIT_LOGS` entitlement (self-hosted, billing off, no enterprise key) Twenty keeps ClickHouse event logs 2 hours and deletes older rows hourly. For the development phase we keep them 3 years instead.

## Behaviour

- The hourly cleanup only deletes event-log rows older than 3 years, so nothing in practice.
- Record changes and application logs are viewable in Twenty over the full history.
- Security events, pageviews and usage stay blocked in the Twenty UI (licensed check, unchanged) but are kept and readable directly in ClickHouse.
- Settings > Security reads "Logs are kept 26280 hours on your plan"; the log console enables every time range.
- Rows deleted before this change are gone.

## Source

`packages/twenty-shared/src/constants/EventLogRetention.ts`: `proPlanInHours` changed from `2` to `1095 * 24`. Read by `getEventLogRetentionInHours` (server cleanup and queries, front log console) and the application monitoring lookback.

Takes effect after rebuilding `twenty-shared` and restarting server and worker.

## Verify

- Settings > Security shows 26280 hours.
- After the next hourly cleanup, `SELECT min(timestamp) FROM objectEvent` is older than 2 hours.

## Revert

Set `proPlanInHours` back to `2`. The next hourly cleanup deletes everything older than 2 hours.

# Log levels from the environment

**Status:** implemented 2026-12-09. A small fix to one decorator, so there is no PLAN.md.

**Evidence:** the `upgrade/2.66` source and a dev stack run. Deployment state is not inferred from code.

## Native behavior

`LOG_LEVELS` carries two transforms: the generic `ConfigVariableType.ARRAY` transform from `@ConfigVariablesMetadata`, and `@CastToLogLevelArray`.

- The ARRAY transform turns `"error,warn"` into `["error", "warn"]` first.
- `CastToLogLevelArray` only handled strings, so it got that array and returned `undefined`.
- `ConfigService.get` then fell back to the raw env string `"error,warn"`.
- Nest's `ConsoleLogger.setLogLevels` given a string enables every level, including `log` and `debug`.

So any `LOG_LEVELS` value set in the environment was ignored: every level printed. Only the class default, used when the variable is unset, behaved.

## Behavior

`CastToLogLevelArray` also accepts an array and validates it the same way. `LOG_LEVELS=error,warn` now resolves to `["error", "warn"]` and the server and worker print only errors and warnings. Invalid levels still throw at startup.

## Related deployment settings

Not code, but set together with this fix (Ansible `vars/twenty.yml`, `twenty_env`):

- `LOGGER_IS_BUFFER_ENABLED=true` holds the Nest startup lines (module init, route mapping) until Twenty's logger applies `LOG_LEVELS`. If startup fails, Nest logs the error, flushes the buffer and exits with code 1, so nothing is hidden. Verified for the server and worker with an unreachable Postgres.
- `EVENT_SINKS=clickhouse,console` also prints event log rows to stdout. With `error,warn` only app errors and warnings reach the files; add `log` for record changes, sign-ins, page views and usage rows.

## Upgrade path

No schema change and no upgrade command. The decorator has no Enterprise license header.

## Verify after an upgrade

- `LOG_LEVELS` in `config-variables.ts` still has both `@ConfigVariablesMetadata({ type: ARRAY })` and `@CastToLogLevelArray()`. If upstream drops one, this fix may be unnecessary; if upstream fixed it differently, drop this change.
- The spec case "should keep LOG_LEVELS from the environment on ConfigVariables @custom" passes.
- With `LOG_LEVELS=error,warn`, a fresh server log has no `LOG` or `DEBUG` lines.

## Source map

| File | Change |
|---|---|
| `twenty-server/src/engine/core-modules/twenty-config/decorators/cast-to-log-level-array.decorator.ts` | accept an already-split array as well as a string |
| `twenty-server/src/engine/core-modules/twenty-config/decorators/__tests__/cast-to-log-level-array.decorator.spec.ts` | regression case on the real `ConfigVariables` class |

# Record restore workflow events

The ORM emits `restored` separately from `updated`. Workflows must subscribe to it explicitly so restoring a soft-deleted record can start a workflow or resume a wait-for-event step.

- Trigger: add the restore listener, reuse update enrichment for before/after relations, expose the trigger and translated default label, and accept the action in workflow/app schemas. Record variables and filters use `properties.after`; watched fields stay update/upsert only.
- Wait for event: subscribe the wake-up listener, accept `.restored`, offer it in the editor, and expose the restored record plus before/changed-field output.
- Files: workflow database-event listener; trigger constants/default names; front/server event output generators; shared workflow/app validators; wait-for-event pattern/editor/schema; pending wake-up listener. Lean listener specs and one default-definition case cover the wiring.

Merge notes: keep upstream event filtering, permission checks and dispatch. Restore reuses existing ORM events and the `IconRestore` action icon; no entity, database or GraphQL enum changes. The icon dictionary has no dedicated restore concept, so its existing-action-icon fallback applies. Keep both sides of restore payloads enriched like updates. Do not turn restore into an update event or add watched-field controls for it.

# Allow AWS SES in community emailing domain drivers

**Status:** implemented 2026-12-08. A one-line change, so there is no PLAN.md.

**Evidence:** the `upgrade/2.66` source. Deployment state is not inferred from code.

## Native behavior

Email groups (emailing domains, campaign and transactional sends, unsubscribe topics) all pass through `EmailGroupAccessService.validateEmailGroupAccessOrThrow`. The emailing domain driver factory calls it too.

- With billing enabled, the check always passes.
- With billing off (self-hosted), it passes only for the drivers in `COMMUNITY_EMAILING_DOMAIN_DRIVERS`: `RESEND` and `LOG`.
- Any other driver, including `AWS_SES`, throws "Email group requires an Enterprise plan" unless a valid enterprise key is set.

## Behavior

`EmailingDomainDriver.AWS_SES` is in `COMMUNITY_EMAILING_DOMAIN_DRIVERS`. A self-hosted instance with `EMAILING_DOMAIN_DRIVER=AWS_SES` and the `AWS_SES_*` settings (region, access key id, secret access key, optional session token) uses email groups without an enterprise key.

Nothing else changes: billing-enabled instances, the SES driver code and its settings, and the Resend and Log drivers behave as before.

## Upgrade path

No schema change and no upgrade command. The edit is in a constant file with no Enterprise license header; the Enterprise-licensed `EmailGroupAccessService` is not touched.

## Verify after an upgrade

- `COMMUNITY_EMAILING_DOMAIN_DRIVERS` still exists and still contains `AWS_SES`.
- `EmailGroupAccessService` still reads it, and no new call site checks the Enterprise plan for SES some other way (grep for `EMAIL_GROUP_ENTERPRISE_PLAN_REQUIRED` and `enterprisePlanService.isValid` under `emailing`).
- With `EMAILING_DOMAIN_DRIVER=AWS_SES` and no enterprise key, the new email group page (`settings/email/new-email-group`) can add a domain without the Enterprise plan error.

## Source map

| File | Change |
|---|---|
| `twenty-server/src/engine/core-modules/emailing-domain/constants/community-emailing-domain-drivers.constant.ts` | `EmailingDomainDriver.AWS_SES` added to the list |

import { z } from 'zod';

import { isDefined } from '@/utils/validation/isDefined';

import { validateWorkflowVariableReferences } from '@/workflow/validation/utils/validate-workflow-variable-references.util';

import { workflowStepManifestSchema } from '@/application/workflowStepManifestType';
import {
  workflowTriggerManifestSchema,
  type WorkflowTriggerManifest,
} from '@/application/workflowTriggerManifestType';
import { buildWorkflowGraph } from '@/workflow/validation/utils/build-workflow-graph.util';
import { validateWorkflowExecutionPaths } from '@/workflow/validation/utils/validate-workflow-execution-paths.util';
import { validateWorkflowGraph } from '@/workflow/validation/utils/validate-workflow-graph.util';
import { getWorkflowTriggerLimitError } from '@/workflow/utils/getWorkflowTriggerLimitError';

export const getWorkflowManifestTriggers = (version: {
  trigger?: WorkflowTriggerManifest;
  triggers?: WorkflowTriggerManifest[];
}): WorkflowTriggerManifest[] =>
  version.triggers ?? (version.trigger ? [version.trigger] : []);

export const workflowManifestSchema = z
  .strictObject({
    universalIdentifier: z.uuid(),
    name: z.string().min(1),
    isSystem: z.boolean().optional(),
    version: z
      .strictObject({
        trigger: workflowTriggerManifestSchema.optional(),
        triggers: z.array(workflowTriggerManifestSchema).min(1).optional(),
        steps: z.array(workflowStepManifestSchema).min(1),
      })
      .superRefine((version, context) => {
        if (isDefined(version.trigger) === isDefined(version.triggers)) {
          context.addIssue({
            code: 'custom',
            message: 'Provide exactly one trigger or triggers list',
          });
          return;
        }

        const triggers = getWorkflowManifestTriggers(version);
        const limitError = getWorkflowTriggerLimitError(triggers);
        const identities = triggers.map(
          ({ universalIdentifier }) => universalIdentifier,
        );

        for (const message of [
          limitError,
          version.triggers &&
          (identities.some((id) => !isDefined(id)) ||
            new Set(identities).size !== identities.length)
            ? 'Each trigger in the list needs a unique universalIdentifier'
            : undefined,
          triggers.some(
            ({ nextStepIds }) =>
              JSON.stringify(nextStepIds) !==
              JSON.stringify(triggers[0]?.nextStepIds),
          )
            ? 'Workflow triggers must share the same nextStepIds'
            : undefined,
        ]) {
          if (message) {
            context.addIssue({ code: 'custom', message });
          }
        }
      }),
  })
  .superRefine((workflow, context) => {
    const { steps } = workflow.version;
    const triggers = getWorkflowManifestTriggers(workflow.version);
    const identities = [
      workflow.universalIdentifier,
      ...triggers.map(({ universalIdentifier }) => universalIdentifier),
      ...steps.map((step) => step.universalIdentifier),
    ].filter(isDefined);

    if (new Set(identities).size !== identities.length) {
      context.addIssue({
        code: 'custom',
        message:
          'Workflow, trigger and steps must have distinct universal identifiers',
      });
    }

    const validatableWorkflow = {
      trigger: triggers[0] && {
        type: triggers[0].type,
        nextStepIds: triggers[0].nextStepIds,
      },
      triggers: workflow.version.triggers?.map((trigger) => ({
        ...trigger,
        settings: { outputSchema: trigger.outputSchema },
      })),
      steps: steps.map((step) => ({
        ...step,
        id: step.universalIdentifier,
        settings: { input: step.input },
      })),
    };
    const graph = buildWorkflowGraph(validatableWorkflow);
    for (const issue of [
      ...validateWorkflowGraph({
        workflow: validatableWorkflow,
        graph,
      }),
      ...validateWorkflowExecutionPaths({
        workflow: validatableWorkflow,
        graph,
      }),
      ...validateWorkflowVariableReferences({
        workflow: validatableWorkflow,
        graph,
        stepsById: new Map(
          validatableWorkflow.steps.map((step) => [step.id, step]),
        ),
      }),
    ]) {
      if (issue.severity === 'error') {
        context.addIssue({ code: 'custom', message: issue.message });
      }
    }
  });

export type WorkflowManifest = z.input<typeof workflowManifestSchema>;

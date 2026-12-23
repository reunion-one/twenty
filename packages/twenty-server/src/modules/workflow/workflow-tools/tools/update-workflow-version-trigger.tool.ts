import { workflowTriggerSchema } from 'twenty-shared/workflow';
import { z } from 'zod';

import {
  type WorkflowToolContext,
  type WorkflowToolDependencies,
} from 'src/modules/workflow/workflow-tools/types/workflow-tool-dependencies.type';
import { type WorkflowTool } from 'src/modules/workflow/workflow-tools/types/workflow-tool.type';
import { type WorkflowTrigger } from 'src/modules/workflow/workflow-trigger/types/workflow-trigger.type';

const updateWorkflowVersionTriggerSchema = z
  .object({
    coreWorkflowVersionId: z
      .string()
      .uuid()
      .describe('The core workflow version UUID containing the trigger'),
    trigger: workflowTriggerSchema
      .optional()
      .describe(
        'A replacement trigger, with its id when the version has several',
      ),
    triggers: z.array(workflowTriggerSchema).min(1).optional(),
  })
  .refine(
    ({ trigger, triggers }) =>
      (trigger === undefined) !== (triggers === undefined),
    { message: 'Provide exactly one trigger or triggers list' },
  );

export const createUpdateWorkflowVersionTriggerTool = (
  deps: Pick<WorkflowToolDependencies, 'coreWorkflowVersionMutationService'>,
  context: WorkflowToolContext,
) =>
  ({
    name: 'update_workflow_version_trigger' as const,
    isDestructive: true,
    description:
      'Replace one trigger by id using trigger. To add or remove a trigger, send the full updated list using triggers.',
    inputSchema: updateWorkflowVersionTriggerSchema,
    execute: async (parameters: {
      coreWorkflowVersionId: string;
      trigger?: WorkflowTrigger;
      triggers?: WorkflowTrigger[];
    }) => {
      try {
        const result =
          await deps.coreWorkflowVersionMutationService.updateTrigger({
            workspaceId: context.workspaceId,
            coreWorkflowVersionId: parameters.coreWorkflowVersionId,
            trigger: parameters.trigger,
            triggers: parameters.triggers,
          });

        return result;
      } catch (error) {
        return {
          success: false,
          error: error.message,
          message: `Failed to update workflow version trigger: ${error.message}`,
        };
      }
    },
  }) satisfies WorkflowTool;

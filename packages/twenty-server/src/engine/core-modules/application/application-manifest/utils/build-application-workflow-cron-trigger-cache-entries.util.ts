import { type CachedCronTrigger } from 'src/modules/workflow/workflow-trigger/automated-trigger/crons/types/cached-cron-trigger.type';
import { WorkflowTriggerType } from 'src/modules/workflow/workflow-trigger/types/workflow-trigger.type';
import { computeCronPatternFromSchedule } from 'src/modules/workflow/workflow-trigger/utils/compute-cron-pattern-from-schedule';
import { type UniversalFlatWorkflowVersion } from 'src/engine/workspace-manager/workspace-migration/universal-flat-entity/types/universal-flat-workflow-version.type';

export const buildApplicationWorkflowCronTriggerCacheEntries = ({
  workspaceId,
  workflows,
}: {
  workspaceId: string;
  workflows: {
    id: string;
    flatUniversalWorkflowVersion?: Pick<
      UniversalFlatWorkflowVersion,
      'triggers'
    > & { id: string };
  }[];
}): CachedCronTrigger[] =>
  workflows.flatMap((workflow) => {
    const version = workflow.flatUniversalWorkflowVersion;
    return (
      version?.triggers?.flatMap((trigger) =>
        trigger.type === WorkflowTriggerType.CRON
          ? [
              {
                workspaceId,
                workflowId: workflow.id,
                pattern: computeCronPatternFromSchedule(trigger),
                coreWorkflowVersionId: version.id,
              },
            ]
          : [],
      ) ?? []
    );
  });

import { type MessageDescriptor } from '@lingui/core';
import { isDefined } from 'twenty-shared/utils';
import { WorkflowActionType } from 'twenty-shared/workflow';
import { getWorkflowManifestTriggers } from 'twenty-shared/application';

import { type GettingStartedWorkflowPreviewDTO } from 'src/engine/core-modules/getting-started/dtos/getting-started-workflow-preview.dto';
import { type GettingStartedStepActionKey } from 'src/engine/core-modules/getting-started/enums/getting-started-step-action-key.enum';
import { type GettingStartedWorkflow } from 'src/engine/core-modules/getting-started/types/getting-started-workflow.type';

export const buildGettingStartedWorkflowPreview = ({
  stepActionKey,
  gettingStartedWorkflow: { manifest, triggerTitle, stepTitles },
  translate,
}: {
  stepActionKey: GettingStartedStepActionKey;
  gettingStartedWorkflow: GettingStartedWorkflow;
  translate: (descriptor: MessageDescriptor) => string;
}): GettingStartedWorkflowPreviewDTO => {
  const { steps } = manifest.version;
  const [trigger] = getWorkflowManifestTriggers(manifest.version);
  const action =
    trigger.type === 'DATABASE_EVENT' ? trigger.settings.action : null;

  return {
    stepActionKey,
    trigger: {
      type: trigger.type,
      databaseEventAction: Array.isArray(action)
        ? action.length === 1
          ? (action[0] ?? null)
          : null
        : action,
      title: translate(triggerTitle),
    },
    actions: steps.flatMap((workflowStep) => {
      const stepTitle = stepTitles[workflowStep.universalIdentifier];

      return isDefined(stepTitle)
        ? [
            {
              type: WorkflowActionType[workflowStep.type],
              title: translate(stepTitle),
            },
          ]
        : [];
    }),
  };
};

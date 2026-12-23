import { useAtomFamilySelectorValue } from '@/ui/utilities/state/jotai/hooks/useAtomFamilySelectorValue';
import { useFlowOrThrow } from '@/workflow/hooks/useFlowOrThrow';
import { useWorkflowVersionIdOrThrow } from '@/workflow/hooks/useWorkflowVersionIdOrThrow';
import { stepsOutputSchemaFamilySelector } from '@/workflow/states/selectors/stepsOutputSchemaFamilySelector';
import { searchVariableThroughOutputSchemaV2 } from '@/workflow/workflow-variables/utils/searchVariableThroughOutputSchemaV2';
import { useSidePanelWorkflowTriggerId } from '@/side-panel/pages/workflow/hooks/useSidePanelWorkflowTriggerId';
import { getTriggerOutputSchemaId } from '@/workflow/workflow-variables/utils/getTriggerOutputSchemaId';
import { isDefined } from 'twenty-shared/utils';
import {
  TRIGGER_STEP_ID,
  type VariableSearchResult,
} from 'twenty-shared/workflow';

export const useSearchVariable = ({
  stepId,
  rawVariableName,
  isFullRecord,
}: {
  stepId: string;
  rawVariableName: string;
  isFullRecord: boolean;
}): VariableSearchResult & { missingTriggerNames?: string[] } => {
  const workflowVersionId = useWorkflowVersionIdOrThrow();
  const flow = useFlowOrThrow();
  const sidePanelWorkflowTriggerId = useSidePanelWorkflowTriggerId();
  const isTrigger = stepId === TRIGGER_STEP_ID;
  const triggers =
    isTrigger && isDefined(sidePanelWorkflowTriggerId)
      ? flow.triggers.filter(
          (trigger) => trigger.id === sidePanelWorkflowTriggerId,
        )
      : flow.triggers;
  const stepOutputSchemas = useAtomFamilySelectorValue(
    stepsOutputSchemaFamilySelector,
    {
      workflowVersionId,
      stepIds: isTrigger ? triggers.map(getTriggerOutputSchemaId) : [stepId],
    },
  );

  if (stepOutputSchemas.length === 0) {
    return {
      variableLabel: undefined,
      variablePathLabel: undefined,
    };
  }

  const stepType =
    stepId === TRIGGER_STEP_ID
      ? triggers[0]?.type
      : flow.steps?.find((step) => step.id === stepId)?.type;

  if (!isDefined(stepType) && stepId !== 'triggeredBy') {
    return {
      variableLabel: undefined,
      variablePathLabel: undefined,
    };
  }

  const results = stepOutputSchemas.map((stepOutputSchema) => ({
    stepOutputSchema,
    result: searchVariableThroughOutputSchemaV2({
      stepOutputSchema,
      stepType: stepOutputSchema.type ?? stepType ?? 'WEBHOOK',
      rawVariableName,
      isFullRecord,
    }),
  }));
  const match = results.find(({ result }) => isDefined(result.variableLabel));

  return {
    ...(match?.result ?? {
      variableLabel: undefined,
      variablePathLabel: undefined,
    }),
    ...(isTrigger &&
      match && {
        missingTriggerNames: results
          .filter(
            ({ result, stepOutputSchema }) =>
              !isDefined(result.variableLabel) &&
              (stepOutputSchema.type === 'CRON' ||
                Object.keys(stepOutputSchema.outputSchema).length > 0),
          )
          .map(({ stepOutputSchema }) => stepOutputSchema.name),
      }),
  };
};

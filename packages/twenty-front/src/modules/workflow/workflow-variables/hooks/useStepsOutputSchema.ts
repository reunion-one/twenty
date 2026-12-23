import { inputSchemaToOutputSchema } from 'twenty-shared/logic-function';
import { getToastOptionsFromError } from '@/error-handler/utils/getToastOptionsFromError';
import { useApolloCoreClient } from '@/object-metadata/hooks/useApolloCoreClient';
import { objectMetadataItemsSelector } from '@/object-metadata/states/objectMetadataItemsSelector';
import { type WorkflowVersion } from '@/workflow/types/Workflow';
import { getStepOutputSchemaFamilyStateKey } from '@/workflow/utils/getStepOutputSchemaFamilyStateKey';
import { getWorkflowStepDisplayName } from '@/workflow/utils/getWorkflowStepDisplayName';
import { getActionIcon } from '@/workflow/workflow-steps/workflow-actions/utils/getActionIcon';
import { getTriggerDisplayName } from '@/workflow/workflow-trigger/utils/getTriggerDisplayName';
import { getTriggerIcon } from '@/workflow/workflow-trigger/utils/getTriggerIcon';
import { shouldRecomputeOutputSchemaFamilyState } from '@/workflow/workflow-variables/states/shouldRecomputeOutputSchemaFamilyState';
import { stepsOutputSchemaFamilyState } from '@/workflow/workflow-variables/states/stepsOutputSchemaFamilyState';
import { stepsOutputSchemaLocaleFamilyState } from '@/workflow/workflow-variables/states/stepsOutputSchemaLocaleFamilyState';
import {
  type OutputSchemaV2,
  type StepOutputSchemaV2,
} from '@/workflow/workflow-variables/types/StepOutputSchemaV2';
import {
  computeStepOutputSchema,
  shouldComputeOutputSchemaOnFrontend,
} from '@/workflow/workflow-variables/utils/generate/computeStepOutputSchema';
import { getTriggerOutputSchemaId } from '@/workflow/workflow-variables/utils/getTriggerOutputSchemaId';
import { resolvePersistedStepOutputSchema } from '@/workflow/workflow-variables/utils/resolvePersistedStepOutputSchema';
import { translatePersistedOutputSchemaLabels } from '@/workflow/workflow-variables/utils/translatePersistedOutputSchemaLabels';
import { useLingui } from '@lingui/react/macro';
import { useStore } from 'jotai';
import { useCallback } from 'react';
import { isDefined } from 'twenty-shared/utils';
import { isBaseOutputSchemaV2 } from 'twenty-shared/workflow';
import { useToast } from 'twenty-ui/components/feedback';
import { ComputeStepOutputSchemaDocument } from '~/generated/graphql';

export const useStepsOutputSchema = () => {
  const store = useStore();
  const client = useApolloCoreClient();
  const { enqueueToast } = useToast();
  const { i18n, t } = useLingui();

  const locale = i18n.locale;

  const populateStepsOutputSchema = useCallback(
    (workflowVersion: WorkflowVersion) => {
      const objectMetadataItems = store.get(objectMetadataItemsSelector.atom);

      store.set(
        stepsOutputSchemaFamilyState.atomFamily(
          getStepOutputSchemaFamilyStateKey(workflowVersion.id, 'triggeredBy'),
        ),
        {
          id: 'triggeredBy',
          name: t`Triggered by`,
          type: 'WEBHOOK',
          icon: 'IconVariable',
          outputSchema: inputSchemaToOutputSchema([
            {
              type: 'object',
              properties: {
                type: { type: 'string', label: t`Type` },
                name: { type: 'string', label: t`Name` },
              },
            },
          ]),
        },
      );

      const isComputedInLocale = (stepKey: string) =>
        store.get(stepsOutputSchemaLocaleFamilyState.atomFamily(stepKey)) ===
        locale;

      workflowVersion.steps?.forEach((step) => {
        const stepKey = getStepOutputSchemaFamilyStateKey(
          workflowVersion.id,
          step.id,
        );

        const shouldRecompute = store.get(
          shouldRecomputeOutputSchemaFamilyState.atomFamily(stepKey),
        );

        const shouldComputeOnFrontend = shouldComputeOutputSchemaOnFrontend(
          step.type,
        );

        if (!shouldRecompute && isComputedInLocale(stepKey)) {
          return;
        }

        const outputSchema = shouldComputeOnFrontend
          ? computeStepOutputSchema({
              step,
              objectMetadataItems,
            })
          : resolvePersistedStepOutputSchema({
              stepType: step.type,
              settings: step.settings,
            });

        const stepOutputSchema: StepOutputSchemaV2 = {
          id: step.id,
          name: getWorkflowStepDisplayName({
            name: step.name,
            type: step.type,
          }),
          type: step.type,
          icon: getActionIcon(step.type),
          outputSchema: (outputSchema ?? {}) as OutputSchemaV2,
          objectName: (step.settings?.input as { objectName?: string })
            ?.objectName,
        };

        store.set(
          stepsOutputSchemaFamilyState.atomFamily(stepKey),
          stepOutputSchema,
        );
        store.set(
          stepsOutputSchemaLocaleFamilyState.atomFamily(stepKey),
          locale,
        );
        store.set(
          shouldRecomputeOutputSchemaFamilyState.atomFamily(stepKey),
          false,
        );

        if (step.type === 'ITERATOR') {
          void client
            .mutate({
              mutation: ComputeStepOutputSchemaDocument,
              variables: {
                input: { coreWorkflowVersionId: workflowVersion.id, step },
              },
            })
            .then(({ data }) => {
              const outputSchema = data?.computeStepOutputSchema;
              const schemaState =
                stepsOutputSchemaFamilyState.atomFamily(stepKey);
              if (
                store.get(schemaState) === stepOutputSchema &&
                isBaseOutputSchemaV2(outputSchema)
              ) {
                store.set(schemaState, {
                  ...stepOutputSchema,
                  outputSchema: translatePersistedOutputSchemaLabels({
                    stepType: step.type,
                    outputSchema,
                  }),
                });
              }
            })
            .catch((error: Error) => {
              enqueueToast(getToastOptionsFromError({ error }));
            });
        }
      });

      const triggers =
        workflowVersion.triggers ??
        (workflowVersion.trigger ? [workflowVersion.trigger] : []);

      for (const trigger of triggers) {
        const outputId = getTriggerOutputSchemaId(trigger);
        const triggerKey = getStepOutputSchemaFamilyStateKey(
          workflowVersion.id,
          outputId,
        );

        const shouldRecompute = store.get(
          shouldRecomputeOutputSchemaFamilyState.atomFamily(triggerKey),
        );

        const shouldComputeOnFrontend = shouldComputeOutputSchemaOnFrontend(
          trigger.type,
        );

        if (
          !isDefined(trigger.id) &&
          !shouldRecompute &&
          isComputedInLocale(triggerKey)
        ) {
          continue;
        }

        const triggerIconKey = getTriggerIcon(trigger);

        const outputSchema = shouldComputeOnFrontend
          ? computeStepOutputSchema({
              step: trigger,
              objectMetadataItems,
            })
          : resolvePersistedStepOutputSchema({
              stepType: trigger.type,
              settings: trigger.settings,
            });

        const triggerOutputSchema: StepOutputSchemaV2 = {
          id: outputId,
          name: getTriggerDisplayName(trigger),
          type: trigger.type,
          icon: triggerIconKey,
          outputSchema: (outputSchema ?? {}) as OutputSchemaV2,
        };

        store.set(
          stepsOutputSchemaFamilyState.atomFamily(triggerKey),
          triggerOutputSchema,
        );
        store.set(
          stepsOutputSchemaLocaleFamilyState.atomFamily(triggerKey),
          locale,
        );
        store.set(
          shouldRecomputeOutputSchemaFamilyState.atomFamily(triggerKey),
          false,
        );
      }
    },
    [store, client, enqueueToast, locale, t],
  );

  const markStepForRecomputation = useCallback(
    ({
      stepId,
      workflowVersionId,
    }: {
      stepId: string;
      workflowVersionId: string;
    }) => {
      const stepKey = getStepOutputSchemaFamilyStateKey(
        workflowVersionId,
        stepId,
      );
      store.set(
        shouldRecomputeOutputSchemaFamilyState.atomFamily(stepKey),
        true,
      );
    },
    [store],
  );

  const deleteStepsOutputSchema = useCallback(
    ({
      stepIds,
      workflowVersionId,
    }: {
      stepIds: string[];
      workflowVersionId: string;
    }) => {
      stepIds.forEach((stepId) => {
        const stepKey = getStepOutputSchemaFamilyStateKey(
          workflowVersionId,
          stepId,
        );
        store.set(stepsOutputSchemaFamilyState.atomFamily(stepKey), null);
        store.set(
          shouldRecomputeOutputSchemaFamilyState.atomFamily(stepKey),
          true,
        );
      });
    },
    [store],
  );

  return {
    populateStepsOutputSchema,
    markStepForRecomputation,
    deleteStepsOutputSchema,
  };
};

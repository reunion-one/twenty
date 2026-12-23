import { HeadlessEngineCommandWrapperEffect } from '@/command-menu-item/engine-command/components/HeadlessEngineCommandWrapperEffect';
import { useSavePendingWorkflowFlow } from '@/workflow/hooks/useSavePendingWorkflowFlow';
import { getWorkflowVisualizerComponentInstanceId } from '@/workflow/utils/getWorkflowVisualizerComponentInstanceId';
import { useHeadlessCommandContextApi } from '@/command-menu-item/engine-command/hooks/useHeadlessCommandContextApi';
import { useRunWorkflowVersion } from '@/workflow/hooks/useRunWorkflowVersion';
import { useWorkflowVersionContent } from '@/workflow/workflow-version/hooks/useWorkflowVersionContent';
import { useWorkflowWithCurrentVersion } from '@/workflow/hooks/useWorkflowWithCurrentVersion';
import { getTestPayloadFromTrigger } from '@/workflow/workflow-trigger/utils/getTestPayloadFromTrigger';
import { useNavigateSidePanel } from '@/side-panel/hooks/useNavigateSidePanel';
import { sidePanelWorkflowIdComponentState } from '@/side-panel/pages/workflow/states/sidePanelWorkflowIdComponentState';
import { sidePanelWorkflowTestTriggersComponentState } from '@/side-panel/pages/workflow/states/sidePanelWorkflowTestTriggersComponentState';
import { isTriggerTestable } from '@/workflow/workflow-trigger/utils/isTriggerTestable';
import { isDefined } from 'twenty-shared/utils';
import { doNotTranslate } from 'twenty-shared/i18n';
import { v4 } from 'uuid';
import { SidePanelPages } from 'twenty-shared/types';
import { useStore } from 'jotai';
import { t } from '@lingui/core/macro';
import { IconBolt } from 'twenty-ui/icon';

export const TestWorkflowSingleRecordCommand = () => {
  const store = useStore();
  const { navigateSidePanel } = useNavigateSidePanel();
  const { selectedRecords } = useHeadlessCommandContextApi();

  const recordId = selectedRecords[0]?.id;
  const { savePendingWorkflowFlow } = useSavePendingWorkflowFlow(
    getWorkflowVisualizerComponentInstanceId({ recordId: recordId ?? '' }),
  );
  const { runWorkflowVersion } = useRunWorkflowVersion();
  const workflowWithCurrentVersion = useWorkflowWithCurrentVersion(
    recordId ?? '',
  );
  const { content } = useWorkflowVersionContent(
    workflowWithCurrentVersion?.currentVersion.id,
  );

  if (!isDefined(recordId)) {
    throw new Error(doNotTranslate('Record ID is required to test workflow'));
  }

  const handleExecute = async () => {
    if (!isDefined(workflowWithCurrentVersion)) {
      return;
    }

    const { isSaved, savedDraftFlow } = await savePendingWorkflowFlow();

    if (!isSaved) {
      return;
    }

    const triggers = savedDraftFlow?.triggers ?? content?.triggers ?? [];
    const testableTriggers = triggers.filter(isTriggerTestable);
    const [trigger] = testableTriggers;
    const workflowVersionId =
      savedDraftFlow?.workflowVersionId ??
      workflowWithCurrentVersion.currentVersion.id;

    if (testableTriggers.length > 1) {
      const pageId = v4();
      store.set(
        sidePanelWorkflowIdComponentState.atomFamily({ instanceId: pageId }),
        workflowWithCurrentVersion.id,
      );
      store.set(
        sidePanelWorkflowTestTriggersComponentState.atomFamily({
          instanceId: pageId,
        }),
        {
          triggers,
          workflowVersionId,
          workflowId: workflowWithCurrentVersion.id,
        },
      );
      navigateSidePanel({
        page: SidePanelPages.WorkflowStepEdit,
        pageId,
        pageTitle: t`Choose a trigger`,
        pageIcon: IconBolt,
      });
      return;
    }

    if (!isDefined(trigger)) {
      return;
    }

    return runWorkflowVersion({
      workflowVersionId,
      triggerId: trigger.id,
      workflowId: workflowWithCurrentVersion.id,
      payload: getTestPayloadFromTrigger({ trigger, appEvents: [] }),
    });
  };

  return (
    <HeadlessEngineCommandWrapperEffect
      execute={handleExecute}
      ready={isDefined(workflowWithCurrentVersion) && isDefined(content)}
    />
  );
};

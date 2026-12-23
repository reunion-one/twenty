import { AppMenuItem } from '@/applications/components/AppMenuItem';
import { ListItemIconContainer } from '@/ui/navigation/list-item/components/ListItemIconContainer';
import { useFilteredObjectMetadataItems } from '@/object-metadata/hooks/useFilteredObjectMetadataItems';
import { useSidePanelWorkflowIdOrThrow } from '@/side-panel/pages/workflow/hooks/useSidePanelWorkflowIdOrThrow';
import { useSidePanelWorkflowNavigation } from '@/side-panel/pages/workflow/hooks/useSidePanelWorkflowNavigation';
import { useSetAtomComponentState } from '@/ui/utilities/state/jotai/hooks/useSetAtomComponentState';
import { useFlowOrThrow } from '@/workflow/hooks/useFlowOrThrow';
import {
  type WorkflowTrigger,
  type WorkflowTriggerType,
} from '@/workflow/types/Workflow';
import { getWorkflowStepDisplayName } from '@/workflow/utils/getWorkflowStepDisplayName';
import { workflowSelectedNodeComponentState } from '@/workflow/workflow-diagram/states/workflowSelectedNodeComponentState';
import { SidePanelStepListContainer } from '@/workflow/workflow-steps/components/SidePanelWorkflowSelectStepContainer';
import { SidePanelWorkflowSelectStepTitle } from '@/workflow/workflow-steps/components/SidePanelWorkflowSelectStepTitle';
import { OTHER_TRIGGER_TYPES } from '@/workflow/workflow-trigger/constants/OtherTriggerTypes';
import { APP_EVENT_TRIGGER } from '@/workflow/workflow-trigger/constants/triggers/AppEventTrigger';
import { useAppEventsForWorkflowTrigger } from '@/workflow/workflow-trigger/hooks/useAppEventsForWorkflowTrigger';
import { useUpdateTrigger } from '@/workflow/workflow-trigger/hooks/useUpdateTrigger';
import { buildAppEventWorkflowTrigger } from '@/workflow/workflow-trigger/utils/buildAppEventWorkflowTrigger';
import { getTriggerDefaultDefinition } from '@/workflow/workflow-trigger/utils/getTriggerDefaultDefinition';
import { useSidePanelHistory } from '@/side-panel/hooks/useSidePanelHistory';
import { useAtomComponentStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomComponentStateValue';
import { sidePanelWorkflowAddTriggerComponentState } from '@/side-panel/pages/workflow/states/sidePanelWorkflowAddTriggerComponentState';
import { sidePanelWorkflowTriggerIdComponentState } from '@/side-panel/pages/workflow/states/sidePanelWorkflowTriggerIdComponentState';
import { RECORD_EVENT_TRIGGER } from '@/workflow/workflow-trigger/constants/RecordEventTrigger';
import { isDefined, isNonEmptyArray } from 'twenty-shared/utils';
import {
  synchronizeWorkflowTriggers,
  TRIGGER_STEP_ID,
} from 'twenty-shared/workflow';
import { ListItemButton } from 'twenty-ui/components/navigation';
import { useIcons } from 'twenty-ui/icon/provider';
import { useTheme } from 'twenty-ui/theme';
import { useLingui } from '@lingui/react/macro';

export const SidePanelWorkflowSelectTriggerTypeContent = () => {
  const { t } = useLingui();
  const theme = useTheme();
  const { getIcon } = useIcons();
  const RecordEventIcon = getIcon(RECORD_EVENT_TRIGGER.icon);
  const workflowId = useSidePanelWorkflowIdOrThrow();
  const { updateTriggersNow } = useUpdateTrigger();
  const { goBackFromSidePanel } = useSidePanelHistory();
  const sidePanelWorkflowAddTrigger = useAtomComponentStateValue(
    sidePanelWorkflowAddTriggerComponentState,
  );
  const sidePanelWorkflowTriggerId = useAtomComponentStateValue(
    sidePanelWorkflowTriggerIdComponentState,
  );

  const isUnavailable = (type: WorkflowTriggerType) =>
    flow.triggers.some(
      (trigger, index) =>
        trigger.type === type &&
        (sidePanelWorkflowAddTrigger ||
          (isDefined(sidePanelWorkflowTriggerId)
            ? trigger.id !== sidePanelWorkflowTriggerId
            : index !== 0)),
    );

  const getUnavailableReason = (type: WorkflowTriggerType) =>
    isUnavailable(type) ? t`This workflow already has this trigger` : undefined;

  const { activeNonSystemObjectMetadataItems } =
    useFilteredObjectMetadataItems();

  const setWorkflowSelectedNode = useSetAtomComponentState(
    workflowSelectedNodeComponentState,
  );
  const { openWorkflowEditStepInSidePanel } = useSidePanelWorkflowNavigation();
  const flow = useFlowOrThrow();

  const { appEvents } = useAppEventsForWorkflowTrigger();

  const selectTrigger = async ({
    trigger,
    displayName,
    icon,
  }: {
    trigger: WorkflowTrigger;
    displayName: string;
    icon: string;
  }) => {
    const index = sidePanelWorkflowAddTrigger
      ? flow.triggers.length
      : isDefined(sidePanelWorkflowTriggerId)
        ? flow.triggers.findIndex(({ id }) => id === sidePanelWorkflowTriggerId)
        : 0;

    if (index < 0 || isUnavailable(trigger.type)) {
      return;
    }

    const updated = [...flow.triggers];
    const current = updated[index];
    updated[index] = {
      ...trigger,
      ...(current?.id && { id: current.id }),
      nextStepIds: flow.triggers[0]?.nextStepIds,
      position: flow.triggers[0]?.position,
    };

    const saved = await updateTriggersNow(
      synchronizeWorkflowTriggers(updated, updated[0]),
    );
    if (!isDefined(saved)) {
      return;
    }

    setWorkflowSelectedNode(TRIGGER_STEP_ID);

    if (sidePanelWorkflowAddTrigger) {
      goBackFromSidePanel();
    }

    openWorkflowEditStepInSidePanel({
      workflowId,
      title: getWorkflowStepDisplayName({
        name: displayName,
        type: trigger.type,
      }),
      icon: getIcon(icon),
      stepId: TRIGGER_STEP_ID,
      triggerId: saved[index]?.id,
    });
  };

  const handleTriggerTypeClick = ({
    type,
    defaultLabel,
    icon,
  }: {
    type: WorkflowTriggerType;
    defaultLabel: string;
    icon: string;
  }) => {
    return () =>
      selectTrigger({
        trigger: getTriggerDefaultDefinition({
          defaultLabel,
          type,
          activeNonSystemObjectMetadataItems,
        }),
        displayName: defaultLabel,
        icon,
      });
  };

  return (
    <SidePanelStepListContainer>
      <SidePanelWorkflowSelectStepTitle>
        {t`Data`}
      </SidePanelWorkflowSelectStepTitle>
      <ListItemButton
        startIcon={
          <ListItemIconContainer>
            <RecordEventIcon color={theme.color.blue} size={16} />
          </ListItemIconContainer>
        }
        disabled={isUnavailable(RECORD_EVENT_TRIGGER.type)}
        description={getUnavailableReason(RECORD_EVENT_TRIGGER.type)}
        descriptionPlacement={
          isUnavailable(RECORD_EVENT_TRIGGER.type) ? 'below' : undefined
        }
        onClick={handleTriggerTypeClick(RECORD_EVENT_TRIGGER)}
      >
        {getWorkflowStepDisplayName({
          name: RECORD_EVENT_TRIGGER.defaultLabel,
          type: RECORD_EVENT_TRIGGER.type,
        })}
      </ListItemButton>

      <SidePanelWorkflowSelectStepTitle>
        {t`Others`}
      </SidePanelWorkflowSelectStepTitle>
      {[...OTHER_TRIGGER_TYPES]
        .sort(
          (left, right) =>
            Number(isUnavailable(left.type)) -
            Number(isUnavailable(right.type)),
        )
        .map((action) => {
          const Icon = getIcon(action.icon);
          return (
            <ListItemButton
              key={action.defaultLabel}
              startIcon={
                <ListItemIconContainer>
                  <Icon color={theme.color.purple} size={16} />
                </ListItemIconContainer>
              }
              disabled={isUnavailable(action.type)}
              description={getUnavailableReason(action.type)}
              descriptionPlacement={
                isUnavailable(action.type) ? 'below' : undefined
              }
              onClick={handleTriggerTypeClick(action)}
            >
              {getWorkflowStepDisplayName({
                name: action.defaultLabel,
                type: action.type,
              })}
            </ListItemButton>
          );
        })}

      {isNonEmptyArray(appEvents) && (
        <>
          <SidePanelWorkflowSelectStepTitle>
            {t`Apps`}
          </SidePanelWorkflowSelectStepTitle>
          {appEvents.map((appEvent) => (
            <AppMenuItem
              key={appEvent.universalIdentifier}
              applicationId={appEvent.applicationId}
              text={appEvent.label}
              disabled={isUnavailable(APP_EVENT_TRIGGER.type)}
              onClick={() =>
                selectTrigger({
                  trigger: buildAppEventWorkflowTrigger(appEvent),
                  displayName: appEvent.label,
                  icon: APP_EVENT_TRIGGER.icon,
                })
              }
            />
          ))}
        </>
      )}
    </SidePanelStepListContainer>
  );
};

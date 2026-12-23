import { useLingui } from '@lingui/react/macro';
import { type AgentTrigger } from 'twenty-shared/application';
import { SidePanelPages } from 'twenty-shared/types';
import { useIcons } from 'twenty-ui/icon/provider';

import { CommandMenuItemSectionGroup } from '@/command-menu-item/display/components/CommandMenuItemSectionGroup';
import { CoreAgentTriggerTypeItem } from '@/object-core/agents/components/CoreAgentTriggerTypeItem';
import { useCoreAgentDraft } from '@/object-core/agents/hooks/useCoreAgentDraft';
import { useOpenCoreAgentSidePanelPage } from '@/object-core/agents/hooks/useOpenCoreAgentSidePanelPage';
import { type CoreAgent } from '@/object-core/agents/types/CoreAgent';
import { buildDefaultCoreAgentTrigger } from '@/object-core/agents/utils/buildDefaultCoreAgentTrigger';
import { getCoreAgentDefaultTriggerObjectNameSingular } from '@/object-core/agents/utils/getCoreAgentDefaultTriggerObjectNameSingular';
import { getCoreAgentTriggerTypeLabelAndIcon } from '@/object-core/agents/utils/getCoreAgentTriggerTypeLabelAndIcon';
import { parseCoreAgentTriggers } from '@/object-core/agents/utils/parseCoreAgentTriggers';
import { useObjectMetadataItemSelectOptions } from '@/object-metadata/hooks/useObjectMetadataItemSelectOptions';
import { SidePanelStepListContainer } from '@/workflow/workflow-steps/components/SidePanelWorkflowSelectStepContainer';
import { RECORD_EVENT_TRIGGER } from '@/workflow/workflow-trigger/constants/RecordEventTrigger';
import { getTriggerIconColor } from '@/workflow/workflow-trigger/utils/getTriggerIconColor';
import { ListItemButton } from 'twenty-ui/components/navigation';
import { ListItemIconContainer } from '@/ui/navigation/list-item/components/ListItemIconContainer';

type CoreAgentTriggerTypeListProps = {
  agent: CoreAgent;
};

export const CoreAgentTriggerTypeList = ({
  agent,
}: CoreAgentTriggerTypeListProps) => {
  const { t } = useLingui();
  const { getIcon } = useIcons();
  const { draft, updateDraft } = useCoreAgentDraft(agent);
  const { openCoreAgentSidePanelPage } = useOpenCoreAgentSidePanelPage();
  const objectOptions = useObjectMetadataItemSelectOptions();

  const defaultObjectNameSingular =
    getCoreAgentDefaultTriggerObjectNameSingular({
      triggers: parseCoreAgentTriggers(draft.triggers),
      objectNameSingulars: objectOptions.map(({ value }) => value),
    });

  const addTrigger = (trigger: AgentTrigger) => {
    updateDraft((currentDraft) => ({
      ...currentDraft,
      triggers: [...currentDraft.triggers, trigger],
    }));

    const { label, icon } = getCoreAgentTriggerTypeLabelAndIcon(trigger);

    openCoreAgentSidePanelPage({
      agentId: agent.id,
      triggerId: trigger.id,
      page: SidePanelPages.AgentCoreTrigger,
      pageTitle: label,
      pageIcon: getIcon(icon),
    });
  };

  const cronTrigger = buildDefaultCoreAgentTrigger({ type: 'CRON' });
  const recordTrigger = buildDefaultCoreAgentTrigger({
    type: 'DATABASE_EVENT',
    eventName: `${defaultObjectNameSingular}.created`,
  });
  const RecordEventIcon = getIcon(RECORD_EVENT_TRIGGER.icon);

  return (
    <SidePanelStepListContainer>
      <CommandMenuItemSectionGroup heading={t`Data`}>
        <ListItemButton
          startIcon={
            <ListItemIconContainer>
              <RecordEventIcon
                color={getTriggerIconColor(recordTrigger.type)}
                size={16}
              />
            </ListItemIconContainer>
          }
          onClick={() => addTrigger(recordTrigger)}
        >
          {t`Record event`}
        </ListItemButton>
      </CommandMenuItemSectionGroup>
      <CommandMenuItemSectionGroup heading={t`Others`}>
        <CoreAgentTriggerTypeItem
          trigger={cronTrigger}
          onClick={() => addTrigger(cronTrigger)}
        />
      </CommandMenuItemSectionGroup>
    </SidePanelStepListContainer>
  );
};

import { AUTO_SELECT_WORKSPACE_DEFAULT_MODEL_ID } from 'twenty-shared/ai';
import {
  type AgentManifest,
  type AgentTrigger,
  type AgentTriggerManifest,
} from 'twenty-shared/application';
import { isDefined, isNonEmptyArray } from 'twenty-shared/utils';

import { type UniversalFlatAgent } from 'src/engine/workspace-manager/workspace-migration/universal-flat-entity/types/universal-flat-agent.type';
import {
  ApplicationException,
  ApplicationExceptionCode,
} from 'src/engine/core-modules/application/application.exception';
import { type DatabaseEventTriggerManifestLookup } from 'src/engine/core-modules/application/application-manifest/types/database-event-trigger-manifest-lookup.type';
import { exportRecordEventActionList } from 'src/engine/core-modules/application/application-manifest/utils/export-record-event-action-list.util';

const fromAgentTriggerToAgentTriggerManifest = (
  { id, isActive, instructions, ...trigger }: AgentTrigger,
  lookup: DatabaseEventTriggerManifestLookup | undefined,
): AgentTriggerManifest => {
  const options = {
    universalIdentifier: id,
    ...(isActive ? {} : { isActive }),
    ...(isDefined(instructions) ? { instructions } : {}),
  };

  if (trigger.type === 'CRON') {
    return { ...options, ...trigger };
  }

  if (trigger.type === 'DATABASE_EVENT') {
    const { settings } = trigger;

    if (typeof settings.eventName === 'string') {
      return {
        ...options,
        type: 'DATABASE_EVENT',
        settings: { ...settings, eventName: settings.eventName },
      };
    }

    const manifestSettings = isDefined(lookup)
      ? exportRecordEventActionList({ settings, lookup })
      : undefined;

    if (!isDefined(manifestSettings)) {
      throw new ApplicationException(
        'Cannot export a record event action list with unresolved metadata',
        ApplicationExceptionCode.INVALID_INPUT,
      );
    }

    return { ...options, type: 'EVENT', settings: manifestSettings };
  }

  return {
    ...options,
    type: 'EVENT',
    settings: {
      on: 'appEvent',
      eventUniversalIdentifier: trigger.settings.eventUniversalIdentifier,
    },
  };
};

export const fromFlatAgentToAgentManifest = ({
  flatAgent,
  roleUniversalIdentifier,
  lookup,
}: {
  flatAgent: Pick<
    UniversalFlatAgent,
    | 'universalIdentifier'
    | 'name'
    | 'label'
    | 'icon'
    | 'avatarColor'
    | 'avatarShape'
    | 'description'
    | 'prompt'
    | 'modelId'
    | 'responseFormat'
    | 'modelConfiguration'
    | 'isSystem'
    | 'triggers'
  >;
  roleUniversalIdentifier?: string;
  lookup?: DatabaseEventTriggerManifestLookup;
}): AgentManifest => ({
  universalIdentifier: flatAgent.universalIdentifier,
  name: flatAgent.name,
  label: flatAgent.label,
  ...(isDefined(flatAgent.icon) ? { icon: flatAgent.icon } : {}),
  ...(isDefined(flatAgent.avatarColor)
    ? { avatarColor: flatAgent.avatarColor }
    : {}),
  ...(isDefined(flatAgent.avatarShape)
    ? { avatarShape: flatAgent.avatarShape }
    : {}),
  ...(isDefined(flatAgent.description)
    ? { description: flatAgent.description }
    : {}),
  prompt: flatAgent.prompt,
  ...(flatAgent.modelId === AUTO_SELECT_WORKSPACE_DEFAULT_MODEL_ID
    ? {}
    : { modelId: flatAgent.modelId }),
  ...(isDefined(flatAgent.responseFormat)
    ? { responseFormat: flatAgent.responseFormat }
    : {}),
  ...(isDefined(flatAgent.modelConfiguration)
    ? { modelConfiguration: flatAgent.modelConfiguration }
    : {}),
  ...(flatAgent.isSystem ? { isSystem: true } : {}),
  ...(isDefined(roleUniversalIdentifier) ? { roleUniversalIdentifier } : {}),
  ...(isNonEmptyArray(flatAgent.triggers)
    ? {
        triggers: flatAgent.triggers.map((trigger) =>
          fromAgentTriggerToAgentTriggerManifest(trigger, lookup),
        ),
      }
    : {}),
});

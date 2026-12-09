import { isObject } from '@sniptt/guards';

import { type WorkspaceEventTriggerManifestSettings } from '@/application/workspaceEventTriggerManifestSettingsType';

export const isWorkspaceEventTriggerManifestSettings = (
  settings: unknown,
): settings is WorkspaceEventTriggerManifestSettings =>
  isObject(settings) && 'on' in settings && settings.on === 'workspaceEvent';

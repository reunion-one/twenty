export type WorkspaceEventName = 'email.observed';

export type WorkspaceEventTriggerManifestSettings = {
  on: 'workspaceEvent';
  eventName: WorkspaceEventName;
};

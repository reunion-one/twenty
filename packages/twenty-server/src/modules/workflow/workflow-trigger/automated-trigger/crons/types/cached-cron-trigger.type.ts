export type CachedCronTrigger = {
  workspaceId: string;
  workflowId: string;
  triggerId?: string;
  legacyWorkflowId?: string;
  coreWorkflowVersionId: string;
  pattern: string;
};

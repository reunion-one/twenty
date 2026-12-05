import {
  WORKFLOW_TRIGGER_METADATA_KEY,
  WORKFLOW_TRIGGER_METADATA_WORKSPACE_MEMBER_ID_KEY,
  WORKFLOW_TRIGGER_PAYLOAD_KEY,
} from 'twenty-shared/workflow';

import { buildActorMetadataFromAuthContext } from 'src/engine/core-modules/actor/utils/build-actor-metadata-from-auth-context.util';
import { isApiKeyAuthContext } from 'src/engine/core-modules/auth/guards/is-api-key-auth-context.guard';
import { isUserAuthContext } from 'src/engine/core-modules/auth/guards/is-user-auth-context.guard';
import { type WorkspaceAuthContext } from 'src/engine/core-modules/auth/types/workspace-auth-context.type';

export const buildWorkflowRunTriggerContext = ({
  authContext,
  payload,
}: {
  authContext: WorkspaceAuthContext;
  payload?: object | null;
}) => {
  const createdBy = buildActorMetadataFromAuthContext(authContext);

  return {
    payload: {
      ...payload,
      [WORKFLOW_TRIGGER_PAYLOAD_KEY]: { ...payload },
      ...(isUserAuthContext(authContext)
        ? {
            [WORKFLOW_TRIGGER_METADATA_KEY]: {
              [WORKFLOW_TRIGGER_METADATA_WORKSPACE_MEMBER_ID_KEY]:
                authContext.workspaceMember.id,
            },
          }
        : {}),
    },
    createdBy: isApiKeyAuthContext(authContext)
      ? { ...createdBy, context: { apiKeyId: authContext.apiKey.id } }
      : createdBy,
  };
};

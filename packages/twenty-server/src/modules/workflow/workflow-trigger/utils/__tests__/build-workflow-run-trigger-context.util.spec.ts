import { FieldActorSource } from 'twenty-shared/types';

import { type UserWorkspaceAuthContext } from 'src/engine/core-modules/auth/types/workspace-auth-context.type';
import { buildWorkflowRunTriggerContext } from 'src/modules/workflow/workflow-trigger/utils/build-workflow-run-trigger-context.util';

const WORKSPACE_MEMBER = {
  id: 'member-id',
  name: { firstName: 'Jane', lastName: 'Austen' },
};

describe('buildWorkflowRunTriggerContext', () => {
  it('records a member who starts a run directly', () => {
    expect(
      buildWorkflowRunTriggerContext({
        authContext: {
          type: 'user',
          workspaceMemberId: WORKSPACE_MEMBER.id,
          workspaceMember: WORKSPACE_MEMBER,
        } as UserWorkspaceAuthContext,
      }).createdBy,
    ).toEqual({
      source: FieldActorSource.MANUAL,
      workspaceMemberId: 'member-id',
      name: 'Jane Austen',
      context: {},
    });
  });
});

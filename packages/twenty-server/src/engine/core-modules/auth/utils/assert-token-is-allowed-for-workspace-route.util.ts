import { isDefined } from 'twenty-shared/utils';

import {
  AuthException,
  AuthExceptionCode,
} from 'src/engine/core-modules/auth/auth.exception';
import { type RawAuthContext } from 'src/engine/core-modules/auth/types/raw-auth-context.type';

export const assertTokenIsAllowedForWorkspaceRoute = (
  authContext: RawAuthContext,
  workspaceId: string,
): void => {
  if (authContext.workspace?.id !== workspaceId) {
    throw new AuthException(
      'You are not authorized',
      AuthExceptionCode.FORBIDDEN_EXCEPTION,
    );
  }

  if (isDefined(authContext.agentId)) {
    throw new AuthException(
      'This token is only accepted by MCP',
      AuthExceptionCode.FORBIDDEN_EXCEPTION,
    );
  }
};

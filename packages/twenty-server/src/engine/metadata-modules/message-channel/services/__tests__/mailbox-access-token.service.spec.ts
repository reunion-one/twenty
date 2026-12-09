import { type ConnectedAccountMetadataService } from 'src/engine/metadata-modules/connected-account/connected-account-metadata.service';
import { type ConnectedAccountTokenEncryptionService } from 'src/engine/metadata-modules/connected-account/services/connected-account-token-encryption.service';
import { type MessageChannelMetadataService } from 'src/engine/metadata-modules/message-channel/message-channel-metadata.service';
import { MailboxAccessTokenService } from 'src/engine/metadata-modules/message-channel/services/mailbox-access-token.service';
import { type ConnectedAccountRefreshTokensService } from 'src/modules/connected-account/refresh-tokens-manager/services/connected-account-refresh-tokens.service';

describe('MailboxAccessTokenService @custom', () => {
  const connectedAccount = { id: 'account-1', userWorkspaceId: 'owner' };
  const findByIdAndUserWorkspaceId = jest.fn(
    async ({ userWorkspaceId }: { userWorkspaceId: string }) =>
      userWorkspaceId === 'owner' ? connectedAccount : null,
  );
  const resolveTokens = jest.fn(async () => ({ accessToken: 'encrypted' }));
  const service = new MailboxAccessTokenService(
    {
      findById: jest.fn(async () => ({ connectedAccountId: 'account-1' })),
    } as unknown as MessageChannelMetadataService,
    {
      findByIdAndUserWorkspaceId,
    } as unknown as ConnectedAccountMetadataService,
    { resolveTokens } as unknown as ConnectedAccountRefreshTokensService,
    {
      decrypt: jest.fn(async () => 'access-token'),
    } as unknown as ConnectedAccountTokenEncryptionService,
  );
  const findAccessToken = (userWorkspaceId: string | undefined) =>
    service.findAccessTokenOrThrow({
      messageChannelId: 'channel-1',
      workspaceId: 'workspace-1',
      userWorkspaceId,
    });

  beforeEach(() => jest.clearAllMocks());

  it('returns the refreshed token to the mailbox owner', async () => {
    await expect(findAccessToken('owner')).resolves.toBe('access-token');
    expect(resolveTokens).toHaveBeenCalledWith(connectedAccount, 'workspace-1');
  });

  it('refuses another member and an app acting alone', async () => {
    await expect(findAccessToken('someone-else')).rejects.toThrow(
      'not a mailbox of the acting user',
    );
    await expect(findAccessToken(undefined)).rejects.toThrow(
      'not a mailbox of the acting user',
    );
    expect(resolveTokens).not.toHaveBeenCalled();
  });
});

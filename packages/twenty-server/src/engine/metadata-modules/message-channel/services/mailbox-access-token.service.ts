import { Injectable } from '@nestjs/common';

import { isDefined } from 'twenty-shared/utils';

import { ConnectedAccountMetadataService } from 'src/engine/metadata-modules/connected-account/connected-account-metadata.service';
import { ConnectedAccountTokenEncryptionService } from 'src/engine/metadata-modules/connected-account/services/connected-account-token-encryption.service';
import {
  MessageChannelException,
  MessageChannelExceptionCode,
} from 'src/engine/metadata-modules/message-channel/message-channel.exception';
import { MessageChannelMetadataService } from 'src/engine/metadata-modules/message-channel/message-channel-metadata.service';
import { ConnectedAccountRefreshTokensService } from 'src/modules/connected-account/refresh-tokens-manager/services/connected-account-refresh-tokens.service';

@Injectable()
export class MailboxAccessTokenService {
  constructor(
    private readonly messageChannelMetadataService: MessageChannelMetadataService,
    private readonly connectedAccountMetadataService: ConnectedAccountMetadataService,
    private readonly refreshTokensService: ConnectedAccountRefreshTokensService,
    private readonly connectedAccountTokenEncryptionService: ConnectedAccountTokenEncryptionService,
  ) {}

  // Only the mailbox owner's delegated context gets the token, whatever the channel's visibility
  async findAccessTokenOrThrow({
    messageChannelId,
    workspaceId,
    userWorkspaceId,
  }: {
    messageChannelId: string;
    workspaceId: string;
    userWorkspaceId: string | undefined;
  }): Promise<string> {
    const messageChannel = isDefined(userWorkspaceId)
      ? await this.messageChannelMetadataService.findById({
          id: messageChannelId,
          workspaceId,
        })
      : null;
    const connectedAccount =
      isDefined(messageChannel) && isDefined(userWorkspaceId)
        ? await this.connectedAccountMetadataService.findByIdAndUserWorkspaceId(
            {
              id: messageChannel.connectedAccountId,
              userWorkspaceId,
              workspaceId,
            },
          )
        : null;

    if (!isDefined(connectedAccount)) {
      throw new MessageChannelException(
        `Message channel ${messageChannelId} is not a mailbox of the acting user`,
        MessageChannelExceptionCode.MESSAGE_CHANNEL_NOT_FOUND,
      );
    }

    const { accessToken } = await this.refreshTokensService.resolveTokens(
      connectedAccount,
      workspaceId,
    );

    return this.connectedAccountTokenEncryptionService.decrypt({
      ciphertext: accessToken,
      workspaceId,
    });
  }
}

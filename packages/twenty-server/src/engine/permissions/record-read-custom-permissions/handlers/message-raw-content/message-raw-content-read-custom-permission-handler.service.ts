import { Injectable } from '@nestjs/common';

import { FIELD_RESTRICTED_ADDITIONAL_PERMISSIONS_REQUIRED } from 'twenty-shared/constants';
import { type ObjectRecord } from 'twenty-shared/types';
import { isDefined } from 'twenty-shared/utils';
import { In } from 'typeorm';

import { RecordReadCustomPermissionHandler } from 'src/engine/permissions/record-read-custom-permissions/decorators/record-read-custom-permission-handler.decorator';
import { type RecordReadCustomPermissionHandlerService } from 'src/engine/permissions/record-read-custom-permissions/types/record-read-custom-permission-handler-service.type';
import { MessageReadCustomPermissionHandlerService } from 'src/engine/permissions/record-read-custom-permissions/handlers/message/message-read-custom-permission-handler.service';
import { type WorkspaceAuthContext } from 'src/engine/core-modules/auth/types/workspace-auth-context.type';
import { buildSystemAuthContext } from 'src/engine/twenty-orm/utils/build-system-auth-context.util';
import { WorkspaceOrmManager } from 'src/engine/twenty-orm/workspace-orm.manager';
import { type MessageRawContentWorkspaceEntity } from 'src/modules/messaging/common/standard-objects/message-raw-content.workspace-entity';

@Injectable()
@RecordReadCustomPermissionHandler('messageRawContent')
export class MessageRawContentReadCustomPermissionHandlerService implements RecordReadCustomPermissionHandlerService {
  constructor(
    private readonly workspaceOrmManager: WorkspaceOrmManager,
    private readonly messageReadCustomPermissionHandlerService: MessageReadCustomPermissionHandlerService,
  ) {}

  public async applyToRecords({
    records,
    authContext,
  }: {
    records: ObjectRecord[];
    authContext: WorkspaceAuthContext;
  }): Promise<void> {
    const restrictableRecords = records.filter(
      (record) =>
        'rawContent' in record ||
        'metadata' in record ||
        'twentyAttachments' in record,
    );

    if (restrictableRecords.length === 0) {
      return;
    }

    const workspaceId = authContext.workspace.id;
    const messageIdByRecordId = new Map(
      restrictableRecords.map((record) => [record.id, record.messageId]),
    );
    const unresolvedRecordIds = restrictableRecords
      .filter((record) => !isDefined(record.messageId))
      .map((record) => record.id)
      .filter(isDefined);

    if (unresolvedRecordIds.length > 0) {
      const rawContents =
        await this.workspaceOrmManager.executeInWorkspaceContext(
          async () =>
            this.workspaceOrmManager
              .getRepositoryWithoutPermissionChecks<MessageRawContentWorkspaceEntity>(
                'messageRawContent',
              )
              .find({
                where: { id: In(unresolvedRecordIds) },
                select: { id: true, messageId: true },
                withDeleted: true,
              }),
          buildSystemAuthContext(workspaceId),
          { lite: true },
        );

      for (const rawContent of rawContents) {
        messageIdByRecordId.set(rawContent.id, rawContent.messageId);
      }
    }

    // Raw content has no channel individual-role protection, so user reads need this check too.
    const { fullyVisibleMessageIds } =
      await this.messageReadCustomPermissionHandlerService.findVisibleMessageIds(
        {
          messageIds: [...messageIdByRecordId.values()].filter(isDefined),
          authContext,
        },
      );

    for (const record of restrictableRecords) {
      const messageId = messageIdByRecordId.get(record.id);

      if (isDefined(messageId) && fullyVisibleMessageIds.has(messageId)) {
        continue;
      }

      if ('rawContent' in record) {
        record.rawContent = FIELD_RESTRICTED_ADDITIONAL_PERMISSIONS_REQUIRED;
      }
      if ('metadata' in record) {
        record.metadata = null;
      }
      if ('twentyAttachments' in record) {
        record.twentyAttachments = null;
      }
    }
  }
}

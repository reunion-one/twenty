import { Test } from '@nestjs/testing';

import { FIELD_RESTRICTED_ADDITIONAL_PERMISSIONS_REQUIRED } from 'twenty-shared/constants';
import { type ObjectRecord } from 'twenty-shared/types';

import { type WorkspaceAuthContext } from 'src/engine/core-modules/auth/types/workspace-auth-context.type';
import { MessageReadCustomPermissionHandlerService } from 'src/engine/permissions/record-read-custom-permissions/handlers/message/message-read-custom-permission-handler.service';
import { MessageRawContentReadCustomPermissionHandlerService } from 'src/engine/permissions/record-read-custom-permissions/handlers/message-raw-content/message-raw-content-read-custom-permission-handler.service';
import { WorkspaceOrmManager } from 'src/engine/twenty-orm/workspace-orm.manager';

describe('MessageRawContentReadCustomPermissionHandlerService @custom', () => {
  let service: MessageRawContentReadCustomPermissionHandlerService;
  const findRawContents = jest.fn();
  const findVisibleMessageIds = jest.fn();
  const authContext = {
    type: 'user',
    workspace: { id: 'workspace' },
    userWorkspaceId: 'viewer',
  } as WorkspaceAuthContext;
  const createRecord = (): ObjectRecord => ({
    id: 'raw',
    messageId: 'message',
    rawContent: 'private headers',
    metadata: { deliveredTo: 'private@example.com' },
    twentyAttachments: [{ attachmentId: 'private-attachment' }],
    provider: 'gmail',
    contentFormat: 'gmail-email-snapshot-v1',
  });

  beforeEach(async () => {
    jest.clearAllMocks();
    findRawContents.mockResolvedValue([]);
    findVisibleMessageIds.mockResolvedValue({
      fullyVisibleMessageIds: new Set(),
      subjectVisibleMessageIds: new Set(['message']),
    });
    const module = await Test.createTestingModule({
      providers: [
        MessageRawContentReadCustomPermissionHandlerService,
        {
          provide: WorkspaceOrmManager,
          useValue: {
            getRepositoryWithoutPermissionChecks: () => ({
              find: findRawContents,
            }),
            executeInWorkspaceContext: async (
              callback: () => Promise<unknown>,
            ) => callback(),
          },
        },
        {
          provide: MessageReadCustomPermissionHandlerService,
          useValue: { findVisibleMessageIds },
        },
      ],
    }).compile();

    service = module.get(MessageRawContentReadCustomPermissionHandlerService);
  });

  it('keeps raw content unchanged when its message is fully visible', async () => {
    findVisibleMessageIds.mockResolvedValue({
      fullyVisibleMessageIds: new Set(['message']),
      subjectVisibleMessageIds: new Set(),
    });
    const record = createRecord();
    const original = { ...record };

    await service.applyToRecords({ records: [record], authContext });

    expect(record).toEqual(original);
  });

  it('masks protected fields when only the message subject is visible', async () => {
    const record = createRecord();

    await service.applyToRecords({ records: [record], authContext });

    expect(record).toEqual({
      ...createRecord(),
      rawContent: FIELD_RESTRICTED_ADDITIONAL_PERMISSIONS_REQUIRED,
      metadata: null,
      twentyAttachments: null,
    });
  });

  it('resolves an omitted message id for a mapping-only selection', async () => {
    const record: ObjectRecord = {
      id: 'raw',
      twentyAttachments: [{ fileId: 'private' }],
    };
    findRawContents.mockResolvedValue([{ id: 'raw', messageId: 'message' }]);

    await service.applyToRecords({ records: [record], authContext });

    expect(findVisibleMessageIds).toHaveBeenCalledWith({
      messageIds: ['message'],
      authContext,
    });
    expect(record).toEqual({ id: 'raw', twentyAttachments: null });
  });

  it('masks raw content whose message cannot be resolved', async () => {
    const record = createRecord();
    delete record.messageId;

    await service.applyToRecords({ records: [record], authContext });

    expect(record.rawContent).toBe(
      FIELD_RESTRICTED_ADDITIONAL_PERMISSIONS_REQUIRED,
    );
    expect(record.metadata).toBeNull();
    expect(record.twentyAttachments).toBeNull();
  });
});

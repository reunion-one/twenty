import { type EmailObservedPayload } from 'twenty-shared/application';
import { STANDARD_OBJECTS } from 'twenty-shared/metadata';
import { ConnectedAccountProvider } from 'twenty-shared/types';

import { EmailObservedEventService } from 'src/engine/core-modules/logic-function/logic-function-trigger/triggers/workspace-event/email-observed-event.service';
import { type ApplicationRepeatedEventRecorderService } from 'src/engine/core-modules/event-logs/emit/application-repeated-event-recorder.service';
import { type ApplicationJobEnqueueThrottlerService } from 'src/engine/core-modules/message-queue/services/application-job-enqueue-throttler.service';
import { type MessageQueueService } from 'src/engine/core-modules/message-queue/services/message-queue.service';
import { type RecordEventPermissionsReadService } from 'src/engine/permissions/record-event-permissions-read.service';
import { type WorkspaceCacheService } from 'src/engine/workspace-cache/services/workspace-cache.service';

const buildPayload = (messageId: string): EmailObservedPayload => ({
  name: 'email.observed',
  workspaceId: 'workspace-1',
  messageChannelId: 'channel-1',
  handle: 'owner@example.com',
  messageId,
  messageChannelMessageAssociationId: `association-${messageId}`,
  provider: ConnectedAccountProvider.GOOGLE,
  providerPayload: { id: `gmail-${messageId}`, threadId: 'thread-1' },
  attachments: [],
});

const buildLogicFunction = (id: string, eventName: string) => ({
  id,
  applicationId: 'application-1',
  deletedAt: null,
  retryLimit: 2,
  databaseEventTriggerSettings: { eventName },
});

describe('EmailObservedEventService @custom', () => {
  const bulkAdd = jest.fn();
  const filterReadableEvents = jest.fn();
  const throttleOrThrow = jest.fn();
  let logicFunctions: ReturnType<typeof buildLogicFunction>[];

  const service = new EmailObservedEventService(
    { bulkAdd } as unknown as MessageQueueService,
    {
      getOrRecompute: jest.fn(async () => ({
        flatLogicFunctionMaps: {
          byUniversalIdentifier: Object.fromEntries(
            logicFunctions.map((logicFunction) => [
              logicFunction.id,
              logicFunction,
            ]),
          ),
        },
        flatApplicationMaps: {
          byId: {
            'application-1': {
              id: 'application-1',
              universalIdentifier: 'application-universal-identifier',
              applicationRegistrationId: 'registration-1',
              deletedAt: null,
            },
          },
        },
        flatObjectMetadataMaps: {
          byUniversalIdentifier: {
            [STANDARD_OBJECTS.message.universalIdentifier]: {
              id: 'message-object',
              nameSingular: 'message',
            },
          },
        },
        flatWorkspaceMemberMaps: {
          idByUserWorkspaceId: { 'owner-user-workspace': 'owner-member' },
          byId: { 'owner-member': { userId: 'owner-user' } },
        },
      })),
    } as unknown as WorkspaceCacheService,
    { throttleOrThrow } as unknown as ApplicationJobEnqueueThrottlerService,
    { record: jest.fn() } as unknown as ApplicationRepeatedEventRecorderService,
    { filterReadableEvents } as unknown as RecordEventPermissionsReadService,
  );

  const publish = (payloads: EmailObservedPayload[]) =>
    service.publish({
      workspaceId: 'workspace-1',
      userWorkspaceId: 'owner-user-workspace',
      payloads,
    });

  beforeEach(() => {
    jest.clearAllMocks();
    logicFunctions = [buildLogicFunction('function-1', 'email.observed')];
    filterReadableEvents.mockImplementation(
      async ({ eventBatch }) => eventBatch.events,
    );
  });

  it('enqueues one job per mailbox copy, run as the mailbox owner', async () => {
    const payload = buildPayload('message-1');

    await publish([payload]);

    expect(filterReadableEvents).toHaveBeenCalledWith(
      expect.objectContaining({
        authContext: {
          type: 'user',
          workspace: { id: 'workspace-1' },
          workspaceMemberId: 'owner-member',
          application: { id: 'application-1' },
        },
      }),
    );
    expect(bulkAdd).toHaveBeenCalledWith(
      'LogicFunctionTriggerJob',
      [
        expect.objectContaining({
          jobId: 'emailObserved.association-message-1.function-1',
          data: expect.objectContaining({
            logicFunctionId: 'function-1',
            payload,
            userId: 'owner-user',
            userWorkspaceId: 'owner-user-workspace',
          }),
        }),
      ],
      expect.objectContaining({ retryLimit: 2 }),
    );
  });

  it('skips messages whose text the app cannot read as the owner', async () => {
    filterReadableEvents.mockImplementation(async ({ eventBatch }) =>
      eventBatch.events.map((event: { properties: { after: object } }) => ({
        ...event,
        properties: { after: { id: 'message-1' } },
      })),
    );

    await publish([buildPayload('message-1')]);

    expect(bulkAdd).not.toHaveBeenCalled();
  });

  it('ignores record event subscribers, wildcards included', async () => {
    logicFunctions = [
      buildLogicFunction('function-1', '*.*'),
      buildLogicFunction('function-2', 'message.created'),
    ];

    await publish([buildPayload('message-1')]);

    expect(filterReadableEvents).not.toHaveBeenCalled();
    expect(bulkAdd).not.toHaveBeenCalled();
  });

  it('never fails the caller', async () => {
    bulkAdd.mockRejectedValueOnce(new Error('queue down'));

    await expect(publish([buildPayload('message-1')])).resolves.toBeUndefined();
  });
});

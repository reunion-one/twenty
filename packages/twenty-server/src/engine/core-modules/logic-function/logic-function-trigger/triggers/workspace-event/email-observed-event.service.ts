import { Injectable, Logger } from '@nestjs/common';

import groupBy from 'lodash.groupby';
import { type EmailObservedPayload } from 'twenty-shared/application';
import { type ObjectRecordCreateEvent } from 'twenty-shared/database-events';
import { STANDARD_OBJECTS } from 'twenty-shared/metadata';
import { isDefined } from 'twenty-shared/utils';

import { findActiveFlatApplicationById } from 'src/engine/core-modules/application/utils/find-active-flat-application-by-id.util';
import { ApplicationRepeatedEventRecorderService } from 'src/engine/core-modules/event-logs/emit/application-repeated-event-recorder.service';
import { LOGIC_FUNCTION_QUEUE_RETRY_BACKOFF } from 'src/engine/core-modules/logic-function/logic-function-trigger/constants/logic-function-queue-retry-backoff.constant';
import {
  LogicFunctionTriggerJob,
  type LogicFunctionTriggerJobData,
} from 'src/engine/core-modules/logic-function/logic-function-trigger/jobs/logic-function-trigger.job';
import { buildApplicationJobMemoryLimitLogEntry } from 'src/engine/core-modules/logic-function/logic-function-trigger/utils/build-application-job-memory-limit-log-entry.util';
import { buildApplicationJobThrottledLogEntry } from 'src/engine/core-modules/logic-function/logic-function-trigger/utils/build-application-job-throttled-log-entry.util';
import { InjectMessageQueue } from 'src/engine/core-modules/message-queue/decorators/message-queue.decorator';
import { type QueueJobToAdd } from 'src/engine/core-modules/message-queue/drivers/interfaces/message-queue-driver.interface';
import { MessageQueue } from 'src/engine/core-modules/message-queue/message-queue.constants';
import { MessageQueueException } from 'src/engine/core-modules/message-queue/message-queue.exception';
import { ApplicationJobEnqueueThrottlerService } from 'src/engine/core-modules/message-queue/services/application-job-enqueue-throttler.service';
import { MessageQueueService } from 'src/engine/core-modules/message-queue/services/message-queue.service';
import { ThrottlerException } from 'src/engine/core-modules/throttler/throttler.exception';
import { RecordEventPermissionsReadService } from 'src/engine/permissions/record-event-permissions-read.service';
import { WorkspaceCacheService } from 'src/engine/workspace-cache/services/workspace-cache.service';

@Injectable()
export class EmailObservedEventService {
  private readonly logger = new Logger(EmailObservedEventService.name);

  constructor(
    @InjectMessageQueue(MessageQueue.logicFunctionQueue)
    private readonly messageQueueService: MessageQueueService,
    private readonly workspaceCacheService: WorkspaceCacheService,
    private readonly applicationJobEnqueueThrottlerService: ApplicationJobEnqueueThrottlerService,
    private readonly applicationRepeatedEventRecorderService: ApplicationRepeatedEventRecorderService,
    private readonly recordEventPermissionsReadService: RecordEventPermissionsReadService,
  ) {}

  // Runs after the messages are saved, so a failure here never fails the save
  async publish({
    workspaceId,
    userWorkspaceId,
    payloads,
  }: {
    workspaceId: string;
    userWorkspaceId: string;
    payloads: EmailObservedPayload[];
  }): Promise<void> {
    if (payloads.length === 0) {
      return;
    }

    try {
      await this.enqueueLogicFunctions({
        workspaceId,
        userWorkspaceId,
        payloads,
      });
    } catch (error) {
      this.logger.error(
        `Failed to publish email.observed in workspace ${workspaceId}: ${error}`,
      );
    }
  }

  private async enqueueLogicFunctions({
    workspaceId,
    userWorkspaceId,
    payloads,
  }: {
    workspaceId: string;
    userWorkspaceId: string;
    payloads: EmailObservedPayload[];
  }): Promise<void> {
    const {
      flatLogicFunctionMaps,
      flatApplicationMaps,
      flatObjectMetadataMaps,
      flatWorkspaceMemberMaps,
    } = await this.workspaceCacheService.getOrRecompute(workspaceId, [
      'flatLogicFunctionMaps',
      'flatApplicationMaps',
      'flatObjectMetadataMaps',
      'flatWorkspaceMemberMaps',
    ]);

    const logicFunctions = Object.values(
      flatLogicFunctionMaps.byUniversalIdentifier,
    )
      .filter(isDefined)
      .filter(
        (logicFunction) =>
          !isDefined(logicFunction.deletedAt) &&
          logicFunction.databaseEventTriggerSettings?.eventName ===
            'email.observed',
      );

    if (logicFunctions.length === 0) {
      return;
    }

    const workspaceMemberId =
      flatWorkspaceMemberMaps.idByUserWorkspaceId[userWorkspaceId];
    const userId = isDefined(workspaceMemberId)
      ? flatWorkspaceMemberMaps.byId[workspaceMemberId]?.userId
      : undefined;
    const messageObjectMetadata =
      flatObjectMetadataMaps.byUniversalIdentifier[
        STANDARD_OBJECTS.message.universalIdentifier
      ];

    if (
      !isDefined(workspaceMemberId) ||
      !isDefined(userId) ||
      !isDefined(messageObjectMetadata)
    ) {
      return;
    }

    const messageEventBatch = {
      name: 'message.created',
      workspaceId,
      objectMetadata: messageObjectMetadata,
      events: payloads.map(
        ({ messageId }): ObjectRecordCreateEvent => ({
          eventId: messageId,
          recordId: messageId,
          properties: { after: { id: messageId, text: '' } },
        }),
      ),
    };

    for (const [applicationId, applicationLogicFunctions] of Object.entries(
      groupBy(logicFunctions, 'applicationId'),
    )) {
      const application = findActiveFlatApplicationById(
        flatApplicationMaps,
        applicationId,
      );
      const applicationRegistrationId = application?.applicationRegistrationId;

      if (!isDefined(application) || !isDefined(applicationRegistrationId)) {
        continue;
      }

      // As the mailbox owner through the app, the context the function runs in
      const readableMessageIds = new Set(
        (
          await this.recordEventPermissionsReadService.filterReadableEvents({
            authContext: {
              type: 'user',
              workspace: { id: workspaceId },
              workspaceMemberId,
              application: { id: application.id },
            },
            eventBatch: messageEventBatch,
          })
        )
          .filter((event) => 'text' in event.properties.after)
          .map((event) => event.recordId),
      );

      const jobs = applicationLogicFunctions.flatMap((logicFunction) =>
        payloads
          .filter(({ messageId }) => readableMessageIds.has(messageId))
          .map((payload) => ({ logicFunction, payload })),
      );

      if (jobs.length === 0) {
        continue;
      }

      try {
        await this.applicationJobEnqueueThrottlerService.throttleOrThrow({
          applicationId,
          applicationRegistrationId,
          jobCount: jobs.length,
        });
      } catch (error) {
        if (!(error instanceof ThrottlerException)) {
          throw error;
        }

        this.logger.warn(
          `Enqueue throttled for application ${applicationId} in workspace ${workspaceId}: skipping ${jobs.length} email.observed trigger(s)`,
        );
        this.applicationRepeatedEventRecorderService.record({
          entry: buildApplicationJobThrottledLogEntry({
            workspaceId,
            application,
          }),
          occurrenceCount: jobs.length,
        });

        continue;
      }

      // The queue takes one retry limit per call, so jobs are added per limit
      const jobsByRetryLimit = new Map<
        number,
        QueueJobToAdd<LogicFunctionTriggerJobData>[]
      >();

      for (const { logicFunction, payload } of jobs) {
        const retryLimit = logicFunction.retryLimit ?? 3;

        jobsByRetryLimit.set(retryLimit, [
          ...(jobsByRetryLimit.get(retryLimit) ?? []),
          {
            data: {
              logicFunctionId: logicFunction.id,
              workspaceId,
              applicationUniversalIdentifier: application.universalIdentifier,
              payload,
              userId,
              userWorkspaceId,
            },
            jobId: `emailObserved.${payload.messageChannelMessageAssociationId}.${logicFunction.id}`,
            workspaceId,
            applicationUniversalIdentifier: application.universalIdentifier,
          },
        ]);
      }

      try {
        for (const [retryLimit, jobsToAdd] of jobsByRetryLimit) {
          await this.messageQueueService.bulkAdd<LogicFunctionTriggerJobData>(
            LogicFunctionTriggerJob.name,
            jobsToAdd,
            {
              retryLimit,
              backoff: LOGIC_FUNCTION_QUEUE_RETRY_BACKOFF,
              doNotCheckDuplicatesBasedOnPrefix: true,
            },
          );
        }
      } catch (error) {
        if (!(error instanceof MessageQueueException)) {
          throw error;
        }

        this.logger.warn(
          `Enqueue refused for application ${applicationId} in workspace ${workspaceId}: skipping ${jobs.length} email.observed trigger(s): ${error.message}`,
        );
        this.applicationRepeatedEventRecorderService.record({
          entry: buildApplicationJobMemoryLimitLogEntry({
            workspaceId,
            application,
            exception: error,
          }),
          occurrenceCount: jobs.length,
        });
      }
    }
  }
}

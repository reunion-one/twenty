import { Test } from '@nestjs/testing';

import { PendingWakeUpDatabaseEventListener } from 'src/engine/core-modules/pending-wake-up/listeners/pending-wake-up-database-event.listener';
import { PendingWakeUpService } from 'src/engine/core-modules/pending-wake-up/services/pending-wake-up.service';
import { getFlatObjectMetadataMock } from 'src/engine/metadata-modules/flat-object-metadata/__mocks__/get-flat-object-metadata.mock';

describe('@custom restored wait-for-event wake-up', () => {
  it('schedules a restored wait with the restored record and change context', async () => {
    const wakeUp = {
      id: 'wake-up',
      resumeAt: null,
      condition: {
        type: 'EVENT',
        eventName: 'person.restored',
        recordId: 'record-1',
      },
    };
    const findEventWakeUps = jest.fn().mockResolvedValue([wakeUp]);
    const scheduleResolution = jest.fn();
    const module = await Test.createTestingModule({
      providers: [
        PendingWakeUpDatabaseEventListener,
        {
          provide: PendingWakeUpService,
          useValue: { findEventWakeUps, scheduleResolution },
        },
      ],
    }).compile();
    const listener = module.get<PendingWakeUpDatabaseEventListener>(
      PendingWakeUpDatabaseEventListener,
    );
    const before = {
      id: 'record-1',
      name: 'Restored',
      deletedAt: '2026-12-01T00:00:00Z',
    };
    const after = { ...before, deletedAt: null };

    await listener.handleObjectRecordRestoreEvent({
      name: 'person.restored',
      workspaceId: 'workspace',
      objectMetadata: getFlatObjectMetadataMock({
        universalIdentifier: 'person-object',
        nameSingular: 'person',
      }),
      events: [
        {
          eventId: 'event-1',
          recordId: 'record-1',
          properties: { before, after, updatedFields: ['deletedAt'], diff: {} },
        },
      ],
    });

    expect(findEventWakeUps).toHaveBeenCalledWith({
      workspaceId: 'workspace',
      eventName: 'person.restored',
    });
    expect(scheduleResolution).toHaveBeenCalledTimes(1);
    expect(scheduleResolution).toHaveBeenCalledWith({
      wakeUp,
      event: {
        eventName: 'person.restored',
        recordId: 'record-1',
        record: after,
        before,
        updatedFields: ['deletedAt'],
      },
    });
  });
});

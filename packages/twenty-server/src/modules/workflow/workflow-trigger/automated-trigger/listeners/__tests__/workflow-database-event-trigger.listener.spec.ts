import { Test } from '@nestjs/testing';
import { type ObjectRecordEvent } from 'twenty-shared/database-events';
import {
  FieldMetadataType,
  RelationType,
  StepLogicalOperator,
  ViewFilterOperand,
} from 'twenty-shared/types';

import { CoreEntityCacheService } from 'src/engine/core-entity-cache/services/core-entity-cache.service';
import { ApplicationService } from 'src/engine/core-modules/application/application.service';
import { AutomatedTriggerType } from 'src/engine/core-modules/workflow/enums/automated-trigger-type.enum';
import { createEmptyFlatEntityMaps } from 'src/engine/metadata-modules/flat-entity/constant/create-empty-flat-entity-maps.constant';
import { addFlatEntityToFlatEntityMapsOrThrow } from 'src/engine/metadata-modules/flat-entity/utils/add-flat-entity-to-flat-entity-maps-or-throw.util';
import { getFlatFieldMetadataMock } from 'src/engine/metadata-modules/flat-field-metadata/__mocks__/get-flat-field-metadata.mock';
import { getFlatObjectMetadataMock } from 'src/engine/metadata-modules/flat-object-metadata/__mocks__/get-flat-object-metadata.mock';
import { RecordEventPermissionsReadService } from 'src/engine/permissions/record-event-permissions-read.service';
import { WorkspaceOrmManager } from 'src/engine/twenty-orm/workspace-orm.manager';
import { WorkspaceCacheService } from 'src/engine/workspace-cache/services/workspace-cache.service';
import { type WorkspaceEventBatch } from 'src/engine/workspace-event-emitter/types/workspace-event-batch.type';
import { WorkflowMetadataReadService } from 'src/modules/workflow/common/workspace-services/workflow-metadata-read.workspace-service';
import { WorkflowDatabaseEventTriggerListener } from 'src/modules/workflow/workflow-trigger/automated-trigger/listeners/workflow-database-event-trigger.listener';
import { WorkflowTriggerDispatchWorkspaceService } from 'src/modules/workflow/workflow-trigger/workspace-services/workflow-trigger-dispatch.workspace-service';

describe('@custom restored workflow trigger', () => {
  it.each([
    {
      name: 'enqueues only the matching restored trigger with the restored record and its relations',
      action: 'restored',
    },
    {
      name: '@custom enqueues a delete for a list trigger filtered on after, with related records',
      action: 'deleted',
    },
  ])('$name', async ({ action: firedAction }) => {
    const person = getFlatObjectMetadataMock({
      id: 'person-object',
      universalIdentifier: 'person-object',
      nameSingular: 'person',
      fieldIds: ['company-field'],
    });
    const company = getFlatObjectMetadataMock({
      id: 'company-object',
      universalIdentifier: 'company-object',
      nameSingular: 'company',
    });
    const companyField = getFlatFieldMetadataMock({
      id: 'company-field',
      universalIdentifier: 'company-field',
      objectMetadataId: person.id,
      type: FieldMetadataType.RELATION,
      name: 'company',
      relationTargetObjectMetadataId: company.id,
      settings: {
        relationType: RelationType.MANY_TO_ONE,
        joinColumnName: 'companyId',
      },
    });
    const flatObjectMetadataMaps = [person, company].reduce(
      (maps, flatEntity) =>
        addFlatEntityToFlatEntityMapsOrThrow({
          flatEntity,
          flatEntityMaps: maps,
        }),
      createEmptyFlatEntityMaps(),
    );
    const flatFieldMetadataMaps = addFlatEntityToFlatEntityMapsOrThrow({
      flatEntity: companyField,
      flatEntityMaps: createEmptyFlatEntityMaps(),
    });
    const application = {
      id: 'application',
      universalIdentifier: 'application-universal',
      version: '1',
      deletedAt: null,
    };
    const triggers = ['restored', 'deleted'].map((action) => ({
      workflowId: `workflow-${action}`,
      coreWorkflowVersionId: `version-${action}`,
      applicationId: application.id,
      type: AutomatedTriggerType.DATABASE_EVENT,
      settings: {
        eventName:
          firedAction === 'deleted' && action === 'deleted'
            ? ['person.created', 'person.deleted']
            : `person.${action}`,
        fields: ['name'],
        filter: {
          stepFilterGroups: [
            { id: 'group', logicalOperator: StepLogicalOperator.AND },
          ],
          stepFilters: [
            {
              id: 'filter',
              type: 'TEXT',
              operand: ViewFilterOperand.IS_NOT_EMPTY,
              stepOutputKey: '{{trigger.properties.after.name}}',
              value: '',
              stepFilterGroupId: 'group',
            },
          ],
        },
      },
    }));
    const enqueueTriggerOrFailRun = jest.fn();
    const module = await Test.createTestingModule({
      providers: [
        WorkflowDatabaseEventTriggerListener,
        {
          provide: WorkspaceOrmManager,
          useValue: {
            executeInWorkspaceContext: (callback: () => Promise<void>) =>
              callback(),
            getRepositoryWithoutPermissionChecks: () => ({
              find: async () => [{ id: 'company-1', name: 'Acme' }],
            }),
          },
        },
        {
          provide: WorkflowTriggerDispatchWorkspaceService,
          useValue: { enqueueTriggerOrFailRun },
        },
        {
          provide: WorkflowMetadataReadService,
          useValue: {
            getObjectMetadataInfo: async () => ({
              flatObjectMetadata: person,
              flatObjectMetadataMaps,
              flatFieldMetadataMaps,
            }),
          },
        },
        {
          provide: WorkspaceCacheService,
          useValue: {
            getOrRecompute: async () => ({
              workflowAutomatedTriggerMaps: {
                byWorkflowId: Object.fromEntries(
                  triggers.map((trigger) => [trigger.workflowId, trigger]),
                ),
              },
              flatApplicationMaps: { byId: { [application.id]: application } },
            }),
          },
        },
        {
          provide: RecordEventPermissionsReadService,
          useValue: {
            filterReadableEvents: async ({
              eventBatch,
            }: {
              eventBatch: WorkspaceEventBatch<ObjectRecordEvent>;
            }) => eventBatch.events,
          },
        },
        {
          provide: ApplicationService,
          useValue: {
            findWorkspaceTwentyStandardAndCustomApplicationOrThrow:
              async () => ({
                twentyStandardFlatApplication: application,
                workspaceCustomFlatApplication: application,
              }),
          },
        },
        {
          provide: CoreEntityCacheService,
          useValue: { get: async () => ({ id: 'workspace' }) },
        },
      ],
    }).compile();
    const listener = module.get<WorkflowDatabaseEventTriggerListener>(
      WorkflowDatabaseEventTriggerListener,
    );
    const before = {
      id: 'record-1',
      name: '',
      companyId: 'company-1',
      deletedAt: '2026-12-01T00:00:00Z',
    };
    const after = {
      ...before,
      name: 'Restored',
      deletedAt: firedAction === 'deleted' ? before.deletedAt : null,
    };

    const eventBatch = {
      name: `person.${firedAction}`,
      workspaceId: 'workspace',
      objectMetadata: person,
      events: [
        {
          eventId: 'event-1',
          recordId: before.id,
          properties: { before, after, updatedFields: ['deletedAt'], diff: {} },
        },
        {
          eventId: 'event-2',
          recordId: 'record-2',
          properties: {
            before: { ...before, id: 'record-2', name: 'Previously named' },
            after: { ...after, id: 'record-2', name: '' },
            updatedFields: ['deletedAt'],
            diff: {},
          },
        },
      ],
    };

    if (firedAction === 'deleted') {
      await listener.handleObjectRecordDeleteEvent(eventBatch);
    } else {
      await listener.handleObjectRecordRestoreEvent(eventBatch);
    }

    expect(enqueueTriggerOrFailRun).toHaveBeenCalledTimes(1);
    expect(enqueueTriggerOrFailRun).toHaveBeenCalledWith(
      expect.objectContaining({
        jobData: expect.objectContaining({
          workflowId: `workflow-${firedAction}`,
          coreWorkflowVersionId: `version-${firedAction}`,
          payload: expect.objectContaining({
            recordId: 'record-1',
            properties: expect.objectContaining({
              before: expect.objectContaining({
                company: { id: 'company-1', name: 'Acme' },
              }),
              after: expect.objectContaining({
                name: 'Restored',
                deletedAt: after.deletedAt,
                company: { id: 'company-1', name: 'Acme' },
              }),
            }),
          }),
        }),
      }),
    );
  });
});

import { Test } from '@nestjs/testing';
import {
  STANDARD_OBJECTS,
  STANDARD_PAGE_LAYOUT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-shared/metadata';

import { WorkspaceIteratorService } from 'src/database/commands/command-runners/workspace-iterator.service';
import { AddMessageRawContentObjectCommand } from 'src/database/commands/upgrade-version-command/2-66/2-66-workspace-command-1796376981115-add-message-raw-content-object.command';
import { createEmptyFlatEntityMaps } from 'src/engine/metadata-modules/flat-entity/constant/create-empty-flat-entity-maps.constant';
import { ApplicationService } from 'src/engine/core-modules/application/application.service';
import { WorkspaceCacheService } from 'src/engine/workspace-cache/services/workspace-cache.service';
import { computeTwentyStandardApplicationAllFlatEntityMaps } from 'src/engine/workspace-manager/twenty-standard-application/utils/twenty-standard-application-all-flat-entity-maps.constant';
import { WorkspaceMigrationValidateBuildAndRunService } from 'src/engine/workspace-manager/workspace-migration/services/workspace-migration-validate-build-and-run-service';

describe('AddMessageRawContentObjectCommand @custom', () => {
  const workspaceId = '20202020-1111-4111-8111-111111111111';
  const twentyStandardApplicationId = '20202020-2222-4222-8222-222222222222';
  const args = { workspaceId, options: {}, index: 0, total: 1 };
  let command: AddMessageRawContentObjectCommand;
  const { allFlatEntityMaps } =
    computeTwentyStandardApplicationAllFlatEntityMaps({
      now: '2026-12-04T00:00:00.000Z',
      workspaceId,
      twentyStandardApplicationId,
    });
  const existingMaps: typeof allFlatEntityMaps = {
    ...allFlatEntityMaps,
    flatObjectMetadataMaps: {
      ...allFlatEntityMaps.flatObjectMetadataMaps,
      byUniversalIdentifier: {
        [STANDARD_OBJECTS.message.universalIdentifier]:
          allFlatEntityMaps.flatObjectMetadataMaps.byUniversalIdentifier[
            STANDARD_OBJECTS.message.universalIdentifier
          ],
      },
    },
    flatFieldMetadataMaps: createEmptyFlatEntityMaps(),
    flatIndexMaps: createEmptyFlatEntityMaps(),
    flatViewMaps: createEmptyFlatEntityMaps(),
    flatViewFieldMaps: createEmptyFlatEntityMaps(),
    flatViewFieldGroupMaps: createEmptyFlatEntityMaps(),
    flatPageLayoutMaps: createEmptyFlatEntityMaps(),
    flatPageLayoutTabMaps: createEmptyFlatEntityMaps(),
    flatPageLayoutWidgetMaps: createEmptyFlatEntityMaps(),
  };
  const migrate = jest.fn().mockResolvedValue({ status: 'success' });

  beforeEach(async () => {
    jest.clearAllMocks();
    delete existingMaps.flatObjectMetadataMaps.byUniversalIdentifier[
      STANDARD_OBJECTS.messageRawContent.universalIdentifier
    ];
    const module = await Test.createTestingModule({
      providers: [
        AddMessageRawContentObjectCommand,
        { provide: WorkspaceIteratorService, useValue: {} },
        {
          provide: WorkspaceCacheService,
          useValue: {
            getOrRecompute: jest.fn().mockResolvedValue(existingMaps),
          },
        },
        {
          provide: ApplicationService,
          useValue: {
            findWorkspaceTwentyStandardAndCustomApplicationOrThrow: jest
              .fn()
              .mockResolvedValue({
                twentyStandardFlatApplication: {
                  id: twentyStandardApplicationId,
                  universalIdentifier: 'twenty-standard',
                },
              }),
          },
        },
        {
          provide: WorkspaceMigrationValidateBuildAndRunService,
          useValue: {
            validateBuildAndRunLegacyWorkspaceMigration: migrate,
          },
        },
      ],
    }).compile();
    command = module.get(AddMessageRawContentObjectCommand);
  });

  it('creates the raw content object with its relations, indexes, views and record page', async () => {
    await command.runOnWorkspace(args);

    expect(migrate).toHaveBeenCalledTimes(1);
    const migration = migrate.mock.calls[0][0];
    expect(migration).toMatchObject({
      workspaceId,
      isSystemBuild: true,
      applicationUniversalIdentifier: 'twenty-standard',
    });
    const operations = migration.allFlatEntityOperationByMetadataName;
    expect(operations.objectMetadata.flatEntityToCreate).toEqual([
      expect.objectContaining({
        universalIdentifier:
          STANDARD_OBJECTS.messageRawContent.universalIdentifier,
      }),
    ]);
    expect(operations.fieldMetadata.flatEntityToCreate).toHaveLength(
      Object.keys(STANDARD_OBJECTS.messageRawContent.fields).length + 2,
    );
    expect(operations.fieldMetadata.flatEntityToCreate).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          universalIdentifier:
            STANDARD_OBJECTS.message.fields.messageRawContents
              .universalIdentifier,
        }),
        expect.objectContaining({
          universalIdentifier:
            STANDARD_OBJECTS.messageChannelMessageAssociation.fields
              .messageRawContents.universalIdentifier,
        }),
      ]),
    );
    expect(operations.index.flatEntityToCreate).toHaveLength(2);
    expect(operations.view.flatEntityToCreate).toHaveLength(2);
    expect(operations.viewFieldGroup.flatEntityToCreate).toHaveLength(2);
    expect(operations.viewField.flatEntityToCreate).toHaveLength(19);
    expect(operations.pageLayout.flatEntityToCreate).toEqual([
      expect.objectContaining({
        universalIdentifier:
          STANDARD_PAGE_LAYOUT_UNIVERSAL_IDENTIFIERS.messageRawContentRecordPage
            .universalIdentifier,
      }),
    ]);
    expect(operations.pageLayoutTab.flatEntityToCreate).toHaveLength(1);
    expect(operations.pageLayoutWidget.flatEntityToCreate).toHaveLength(1);
  });

  it('does nothing on a second run after the object has been created', async () => {
    await command.runOnWorkspace(args);
    existingMaps.flatObjectMetadataMaps.byUniversalIdentifier[
      STANDARD_OBJECTS.messageRawContent.universalIdentifier
    ] =
      allFlatEntityMaps.flatObjectMetadataMaps.byUniversalIdentifier[
        STANDARD_OBJECTS.messageRawContent.universalIdentifier
      ];
    migrate.mockClear();

    await command.runOnWorkspace(args);

    expect(migrate).not.toHaveBeenCalled();
  });
});

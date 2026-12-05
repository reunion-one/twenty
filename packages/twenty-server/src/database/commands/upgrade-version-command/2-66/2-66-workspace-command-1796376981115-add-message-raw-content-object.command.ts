import { Command } from 'nest-commander';
import {
  STANDARD_OBJECTS,
  STANDARD_PAGE_LAYOUT_UNIVERSAL_IDENTIFIERS,
} from 'twenty-shared/metadata';
import { isDefined } from 'twenty-shared/utils';

import { ProvisionedWorkspaceCommandRunner } from 'src/database/commands/command-runners/provisioned-workspace.command-runner';
import { WorkspaceIteratorService } from 'src/database/commands/command-runners/workspace-iterator.service';
import { type RunOnWorkspaceArgs } from 'src/database/commands/command-runners/workspace.command-runner';
import { getStandardFlatEntitiesToCreateOrThrow } from 'src/database/commands/upgrade-version-command/2-10/utils/get-standard-flat-entities-to-create-or-throw.util';
import { ApplicationService } from 'src/engine/core-modules/application/application.service';
import { RegisteredWorkspaceCommand } from 'src/engine/core-modules/upgrade/decorators/registered-workspace-command.decorator';
import { WorkspaceCacheService } from 'src/engine/workspace-cache/services/workspace-cache.service';
import { computeTwentyStandardApplicationAllFlatEntityMaps } from 'src/engine/workspace-manager/twenty-standard-application/utils/twenty-standard-application-all-flat-entity-maps.constant';
import { WorkspaceMigrationBuilderException } from 'src/engine/workspace-manager/workspace-migration/exceptions/workspace-migration-builder-exception';
import { WorkspaceMigrationValidateBuildAndRunService } from 'src/engine/workspace-manager/workspace-migration/services/workspace-migration-validate-build-and-run-service';

const RAW_CONTENT_OBJECT = STANDARD_OBJECTS.messageRawContent;
const RAW_CONTENT_VIEWS = Object.values(RAW_CONTENT_OBJECT.views);
const RAW_CONTENT_PAGE_LAYOUT =
  STANDARD_PAGE_LAYOUT_UNIVERSAL_IDENTIFIERS.messageRawContentRecordPage;
const RAW_CONTENT_TABS = Object.values(RAW_CONTENT_PAGE_LAYOUT.tabs);

@RegisteredWorkspaceCommand('2.66.0', 1796376981115)
@Command({
  name: 'upgrade:2-66:add-message-raw-content-object',
  description:
    'Create the messageRawContent object and its standard metadata in existing workspaces',
})
export class AddMessageRawContentObjectCommand extends ProvisionedWorkspaceCommandRunner {
  constructor(
    protected readonly workspaceIteratorService: WorkspaceIteratorService,
    private readonly applicationService: ApplicationService,
    private readonly workspaceCacheService: WorkspaceCacheService,
    private readonly workspaceMigrationValidateBuildAndRunService: WorkspaceMigrationValidateBuildAndRunService,
  ) {
    super(workspaceIteratorService);
  }

  override async runOnWorkspace({
    workspaceId,
    options,
  }: RunOnWorkspaceArgs): Promise<void> {
    const existingMaps = await this.workspaceCacheService.getOrRecompute(
      workspaceId,
      [
        'flatObjectMetadataMaps',
        'flatFieldMetadataMaps',
        'flatIndexMaps',
        'flatViewMaps',
        'flatViewFieldGroupMaps',
        'flatViewFieldMaps',
        'flatPageLayoutMaps',
        'flatPageLayoutTabMaps',
        'flatPageLayoutWidgetMaps',
      ],
    );

    if (
      isDefined(
        existingMaps.flatObjectMetadataMaps.byUniversalIdentifier[
          RAW_CONTENT_OBJECT.universalIdentifier
        ],
      ) ||
      !isDefined(
        existingMaps.flatObjectMetadataMaps.byUniversalIdentifier[
          STANDARD_OBJECTS.message.universalIdentifier
        ],
      )
    ) {
      return;
    }

    const { twentyStandardFlatApplication } =
      await this.applicationService.findWorkspaceTwentyStandardAndCustomApplicationOrThrow(
        { workspaceId },
      );
    const { allFlatEntityMaps: standardMaps } =
      computeTwentyStandardApplicationAllFlatEntityMaps({
        now: new Date().toISOString(),
        workspaceId,
        twentyStandardApplicationId: twentyStandardFlatApplication.id,
      });

    const objectMetadataToCreate = getStandardFlatEntitiesToCreateOrThrow({
      standardFlatEntityMaps: standardMaps.flatObjectMetadataMaps,
      existingFlatEntityMaps: existingMaps.flatObjectMetadataMaps,
      universalIdentifiers: [RAW_CONTENT_OBJECT.universalIdentifier],
    });
    const fieldMetadataToCreate = getStandardFlatEntitiesToCreateOrThrow({
      standardFlatEntityMaps: standardMaps.flatFieldMetadataMaps,
      existingFlatEntityMaps: existingMaps.flatFieldMetadataMaps,
      universalIdentifiers: [
        ...Object.values(RAW_CONTENT_OBJECT.fields).map(
          (field) => field.universalIdentifier,
        ),
        STANDARD_OBJECTS.message.fields.messageRawContents.universalIdentifier,
        STANDARD_OBJECTS.messageChannelMessageAssociation.fields
          .messageRawContents.universalIdentifier,
      ],
    });
    const indexToCreate = getStandardFlatEntitiesToCreateOrThrow({
      standardFlatEntityMaps: standardMaps.flatIndexMaps,
      existingFlatEntityMaps: existingMaps.flatIndexMaps,
      universalIdentifiers: Object.values(RAW_CONTENT_OBJECT.indexes).map(
        (index) => index.universalIdentifier,
      ),
    });
    const viewToCreate = getStandardFlatEntitiesToCreateOrThrow({
      standardFlatEntityMaps: standardMaps.flatViewMaps,
      existingFlatEntityMaps: existingMaps.flatViewMaps,
      universalIdentifiers: RAW_CONTENT_VIEWS.map(
        (view) => view.universalIdentifier,
      ),
    });
    const viewFieldGroupToCreate = getStandardFlatEntitiesToCreateOrThrow({
      standardFlatEntityMaps: standardMaps.flatViewFieldGroupMaps,
      existingFlatEntityMaps: existingMaps.flatViewFieldGroupMaps,
      universalIdentifiers: Object.values(
        RAW_CONTENT_OBJECT.views.messageRawContentRecordPageFields
          .viewFieldGroups,
      ).map((group) => group.universalIdentifier),
    });
    const viewFieldToCreate = getStandardFlatEntitiesToCreateOrThrow({
      standardFlatEntityMaps: standardMaps.flatViewFieldMaps,
      existingFlatEntityMaps: existingMaps.flatViewFieldMaps,
      universalIdentifiers: RAW_CONTENT_VIEWS.flatMap((view) =>
        Object.values(view.viewFields).map(
          (field) => field.universalIdentifier,
        ),
      ),
    });
    const pageLayoutToCreate = getStandardFlatEntitiesToCreateOrThrow({
      standardFlatEntityMaps: standardMaps.flatPageLayoutMaps,
      existingFlatEntityMaps: existingMaps.flatPageLayoutMaps,
      universalIdentifiers: [RAW_CONTENT_PAGE_LAYOUT.universalIdentifier],
    });
    const pageLayoutTabToCreate = getStandardFlatEntitiesToCreateOrThrow({
      standardFlatEntityMaps: standardMaps.flatPageLayoutTabMaps,
      existingFlatEntityMaps: existingMaps.flatPageLayoutTabMaps,
      universalIdentifiers: RAW_CONTENT_TABS.map(
        (tab) => tab.universalIdentifier,
      ),
    });
    const pageLayoutWidgetToCreate = getStandardFlatEntitiesToCreateOrThrow({
      standardFlatEntityMaps: standardMaps.flatPageLayoutWidgetMaps,
      existingFlatEntityMaps: existingMaps.flatPageLayoutWidgetMaps,
      universalIdentifiers: RAW_CONTENT_TABS.flatMap((tab) =>
        Object.values(tab.widgets).map((widget) => widget.universalIdentifier),
      ),
    });

    if (options.dryRun ?? false) {
      this.logger.log(
        `[DRY RUN] Would create the messageRawContent object and its standard metadata for workspace ${workspaceId}`,
      );
      return;
    }

    const result =
      await this.workspaceMigrationValidateBuildAndRunService.validateBuildAndRunLegacyWorkspaceMigration(
        {
          shouldDeferActions: false,
          workspaceId,
          isSystemBuild: true,
          applicationUniversalIdentifier:
            twentyStandardFlatApplication.universalIdentifier,
          allFlatEntityOperationByMetadataName: {
            objectMetadata: {
              flatEntityToCreate: objectMetadataToCreate,
              flatEntityToDelete: [],
              flatEntityToUpdate: [],
            },
            fieldMetadata: {
              flatEntityToCreate: fieldMetadataToCreate,
              flatEntityToDelete: [],
              flatEntityToUpdate: [],
            },
            index: {
              flatEntityToCreate: indexToCreate,
              flatEntityToDelete: [],
              flatEntityToUpdate: [],
            },
            view: {
              flatEntityToCreate: viewToCreate,
              flatEntityToDelete: [],
              flatEntityToUpdate: [],
            },
            viewFieldGroup: {
              flatEntityToCreate: viewFieldGroupToCreate,
              flatEntityToDelete: [],
              flatEntityToUpdate: [],
            },
            viewField: {
              flatEntityToCreate: viewFieldToCreate,
              flatEntityToDelete: [],
              flatEntityToUpdate: [],
            },
            pageLayout: {
              flatEntityToCreate: pageLayoutToCreate,
              flatEntityToDelete: [],
              flatEntityToUpdate: [],
            },
            pageLayoutTab: {
              flatEntityToCreate: pageLayoutTabToCreate,
              flatEntityToDelete: [],
              flatEntityToUpdate: [],
            },
            pageLayoutWidget: {
              flatEntityToCreate: pageLayoutWidgetToCreate,
              flatEntityToDelete: [],
              flatEntityToUpdate: [],
            },
          },
        },
      );

    if (result.status === 'fail') {
      throw new WorkspaceMigrationBuilderException(
        result,
        `Failed to create the messageRawContent object for workspace ${workspaceId}`,
      );
    }
  }
}

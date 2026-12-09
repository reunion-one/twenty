import { Command } from 'nest-commander';
import { isDefined } from 'twenty-shared/utils';

import { ProvisionedWorkspaceCommandRunner } from 'src/database/commands/command-runners/provisioned-workspace.command-runner';
import { WorkspaceIteratorService } from 'src/database/commands/command-runners/workspace-iterator.service';
import { type RunOnWorkspaceArgs } from 'src/database/commands/command-runners/workspace.command-runner';
import { ApplicationService } from 'src/engine/core-modules/application/application.service';
import { RegisteredWorkspaceCommand } from 'src/engine/core-modules/upgrade/decorators/registered-workspace-command.decorator';
import { WorkspaceCacheService } from 'src/engine/workspace-cache/services/workspace-cache.service';
import { WorkspaceMigrationValidateBuildAndRunService } from 'src/engine/workspace-manager/workspace-migration/services/workspace-migration-validate-build-and-run-service';

// Kept as a literal because the standard definitions no longer include it.
const MESSAGE_RAW_CONTENT_OBJECT_UNIVERSAL_IDENTIFIER =
  'bc21b704-da52-4ec6-adc7-4301aaea50d9';

@RegisteredWorkspaceCommand('2.66.0', 1796812598279)
@Command({
  name: 'upgrade:2-66:remove-message-raw-content-object',
  description:
    'Drop the messageRawContent object now that raw email content is handed to apps through the email.observed event',
})
export class RemoveMessageRawContentObjectCommand extends ProvisionedWorkspaceCommandRunner {
  constructor(
    protected readonly workspaceIteratorService: WorkspaceIteratorService,
    private readonly applicationService: ApplicationService,
    private readonly workspaceMigrationValidateBuildAndRunService: WorkspaceMigrationValidateBuildAndRunService,
    private readonly workspaceCacheService: WorkspaceCacheService,
  ) {
    super(workspaceIteratorService);
  }

  override async runOnWorkspace({
    workspaceId,
    options,
  }: RunOnWorkspaceArgs): Promise<void> {
    const { flatObjectMetadataMaps, flatFieldMetadataMaps } =
      await this.workspaceCacheService.getOrRecompute(workspaceId, [
        'flatObjectMetadataMaps',
        'flatFieldMetadataMaps',
      ]);

    const rawContentObject =
      flatObjectMetadataMaps.byUniversalIdentifier[
        MESSAGE_RAW_CONTENT_OBJECT_UNIVERSAL_IDENTIFIER
      ];

    if (!isDefined(rawContentObject)) {
      this.logger.log(
        `messageRawContent object already absent for workspace ${workspaceId}, skipping`,
      );

      return;
    }

    // The inverse relations on message and messageChannelMessageAssociation
    const inverseFields = Object.values(
      flatFieldMetadataMaps.byUniversalIdentifier,
    )
      .filter(isDefined)
      .filter(
        (field) =>
          field.objectMetadataId !== rawContentObject.id &&
          field.relationTargetObjectMetadataId === rawContentObject.id,
      );

    if (options.dryRun ?? false) {
      this.logger.log(
        `[DRY RUN] Would delete the messageRawContent object and ${inverseFields.length} inverse field(s) for workspace ${workspaceId}`,
      );

      return;
    }

    const { twentyStandardFlatApplication } =
      await this.applicationService.findWorkspaceTwentyStandardAndCustomApplicationOrThrow(
        { workspaceId },
      );

    const result =
      await this.workspaceMigrationValidateBuildAndRunService.validateBuildAndRunLegacyWorkspaceMigration(
        {
          shouldDeferActions: false,
          isSystemBuild: true,
          allFlatEntityOperationByMetadataName: {
            objectMetadata: {
              flatEntityToCreate: [],
              flatEntityToDelete: [rawContentObject],
              flatEntityToUpdate: [],
            },
            fieldMetadata: {
              flatEntityToCreate: [],
              flatEntityToDelete: inverseFields,
              flatEntityToUpdate: [],
            },
          },
          workspaceId,
          applicationUniversalIdentifier:
            twentyStandardFlatApplication.universalIdentifier,
        },
      );

    if (result.status === 'fail') {
      this.logger.error(
        `Failed to delete the messageRawContent object:\n${JSON.stringify(result, null, 2)}`,
      );

      throw new Error(
        `Failed to delete the messageRawContent object for workspace ${workspaceId}`,
      );
    }

    this.logger.log(
      `Deleted the messageRawContent object for workspace ${workspaceId}`,
    );
  }
}

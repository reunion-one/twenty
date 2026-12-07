import { Command } from 'nest-commander';
import { TWENTY_STANDARD_APPLICATION_UNIVERSAL_IDENTIFIER } from 'twenty-shared/application';
import { STANDARD_OBJECTS } from 'twenty-shared/metadata';
import { FieldMetadataType } from 'twenty-shared/types';
import { isDefined } from 'twenty-shared/utils';

import { ProvisionedWorkspaceCommandRunner } from 'src/database/commands/command-runners/provisioned-workspace.command-runner';
import { WorkspaceIteratorService } from 'src/database/commands/command-runners/workspace-iterator.service';
import { type RunOnWorkspaceArgs } from 'src/database/commands/command-runners/workspace.command-runner';
import { LAKH_AND_CRORE_NUMBER_FORMAT_OPTION } from 'src/database/commands/upgrade-version-command/2-66/constants/lakh-and-crore-number-format-option.constant';
import { RegisteredWorkspaceCommand } from 'src/engine/core-modules/upgrade/decorators/registered-workspace-command.decorator';
import { computeFieldMetadataOptionOperationsForFieldMetadatas } from 'src/engine/metadata-modules/flat-field-metadata-option/utils/compute-field-metadata-option-operations-for-field-metadatas.util';
import { type FlatFieldMetadata } from 'src/engine/metadata-modules/flat-field-metadata/types/flat-field-metadata.type';
import { isFlatFieldMetadataOfType } from 'src/engine/metadata-modules/flat-field-metadata/utils/is-flat-field-metadata-of-type.util';
import { WorkspaceCacheService } from 'src/engine/workspace-cache/services/workspace-cache.service';
import { WorkspaceMigrationBuilderException } from 'src/engine/workspace-manager/workspace-migration/exceptions/workspace-migration-builder-exception';
import { WorkspaceMigrationValidateBuildAndRunService } from 'src/engine/workspace-manager/workspace-migration/services/workspace-migration-validate-build-and-run-service';

@RegisteredWorkspaceCommand('2.66.0', 1796648886617)
@Command({
  name: 'upgrade:2-66:add-lakh-and-crore-number-format-option',
  description: 'Add the Lakh and crore number format option',
})
export class AddLakhAndCroreNumberFormatOptionCommand extends ProvisionedWorkspaceCommandRunner {
  constructor(
    protected readonly workspaceIteratorService: WorkspaceIteratorService,
    private readonly workspaceCacheService: WorkspaceCacheService,
    private readonly workspaceMigrationValidateBuildAndRunService: WorkspaceMigrationValidateBuildAndRunService,
  ) {
    super(workspaceIteratorService);
  }

  override async runOnWorkspace({
    workspaceId,
    options,
  }: RunOnWorkspaceArgs): Promise<void> {
    const { flatFieldMetadataMaps, flatFieldMetadataOptionMaps } =
      await this.workspaceCacheService.getOrRecompute(workspaceId, [
        'flatFieldMetadataMaps',
        'flatFieldMetadataOptionMaps',
      ]);

    const numberFormatField =
      flatFieldMetadataMaps.byUniversalIdentifier[
        STANDARD_OBJECTS.workspaceMember.fields.numberFormat.universalIdentifier
      ];

    if (
      !isDefined(numberFormatField) ||
      !isFlatFieldMetadataOfType(numberFormatField, FieldMetadataType.SELECT)
    ) {
      this.logger.log(
        `No workspaceMember numberFormat SELECT field for workspace ${workspaceId}, skipping`,
      );

      return;
    }

    const numberFormatOptions = numberFormatField.options ?? [];

    if (
      numberFormatOptions.some(
        ({ value }) => value === LAKH_AND_CRORE_NUMBER_FORMAT_OPTION.value,
      )
    ) {
      return;
    }

    if (options.dryRun ?? false) {
      this.logger.log(
        `[DRY RUN] Would add the Lakh and crore number format option for workspace ${workspaceId}`,
      );

      return;
    }

    const numberFormatFieldToUpdate: FlatFieldMetadata<FieldMetadataType.SELECT> =
      {
        ...numberFormatField,
        options: [...numberFormatOptions, LAKH_AND_CRORE_NUMBER_FORMAT_OPTION],
        updatedAt: new Date().toISOString(),
      };

    const result =
      await this.workspaceMigrationValidateBuildAndRunService.validateBuildAndRunLegacyWorkspaceMigration(
        {
          shouldDeferActions: false,
          workspaceId,
          isSystemBuild: true,
          applicationUniversalIdentifier:
            TWENTY_STANDARD_APPLICATION_UNIVERSAL_IDENTIFIER,
          allFlatEntityOperationByMetadataName: {
            fieldMetadata: {
              flatEntityToCreate: [],
              flatEntityToDelete: [],
              flatEntityToUpdate: [numberFormatFieldToUpdate],
            },
            fieldMetadataOption:
              computeFieldMetadataOptionOperationsForFieldMetadatas({
                flatFieldMetadatasToUpdate: [numberFormatFieldToUpdate],
                existingFlatFieldMetadataOptionMaps:
                  flatFieldMetadataOptionMaps,
                applicationUniversalIdentifier:
                  TWENTY_STANDARD_APPLICATION_UNIVERSAL_IDENTIFIER,
              }),
          },
        },
      );

    if (result.status === 'fail') {
      this.logger.error(
        `Failed to add the Lakh and crore number format option for workspace ${workspaceId}:\n${JSON.stringify(result, null, 2)}`,
      );
      throw new WorkspaceMigrationBuilderException(result);
    }
  }
}

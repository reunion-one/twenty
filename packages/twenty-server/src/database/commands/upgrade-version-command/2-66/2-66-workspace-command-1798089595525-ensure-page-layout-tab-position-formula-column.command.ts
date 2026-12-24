import { InjectDataSource } from '@nestjs/typeorm';
import { Command } from 'nest-commander';
import { DataSource } from 'typeorm';

import { ProvisionedWorkspaceCommandRunner } from 'src/database/commands/command-runners/provisioned-workspace.command-runner';
import { WorkspaceIteratorService } from 'src/database/commands/command-runners/workspace-iterator.service';
import { type RunOnWorkspaceArgs } from 'src/database/commands/command-runners/workspace.command-runner';
import { AddPageLayoutTabPositionFormulaFastInstanceCommand } from 'src/database/commands/upgrade-version-command/2-66/2-66-instance-command-fast-1798089595522-add-page-layout-tab-position-formula';
import { ADD_PAGE_LAYOUT_TAB_POSITION_FORMULA_UPGRADE_COMMAND_NAME } from 'src/database/commands/upgrade-version-command/2-66/add-page-layout-tab-position-formula-upgrade-command-name.constant';
import { TwentyConfigService } from 'src/engine/core-modules/twenty-config/twenty-config.service';
import { RegisteredWorkspaceCommand } from 'src/engine/core-modules/upgrade/decorators/registered-workspace-command.decorator';
import { UpgradeMigrationService } from 'src/engine/core-modules/upgrade/services/upgrade-migration.service';

// A workspace cursor can resume after the instance command.
@RegisteredWorkspaceCommand('2.66.0', 1798089595525)
@Command({
  name: 'upgrade:2-66:ensure-page-layout-tab-position-formula-column',
  description:
    'Add the page layout tab position formula column when the instance command was skipped',
})
export class EnsurePageLayoutTabPositionFormulaColumnCommand extends ProvisionedWorkspaceCommandRunner {
  constructor(
    protected readonly workspaceIteratorService: WorkspaceIteratorService,
    @InjectDataSource() private readonly coreDataSource: DataSource,
    private readonly twentyConfigService: TwentyConfigService,
    private readonly upgradeMigrationService: UpgradeMigrationService,
  ) {
    super(workspaceIteratorService);
  }

  override async runOnWorkspace({ options }: RunOnWorkspaceArgs): Promise<void> {
    const name = ADD_PAGE_LAYOUT_TAB_POSITION_FORMULA_UPGRADE_COMMAND_NAME;

    if (
      await this.upgradeMigrationService.isLastAttemptCompleted({
        name,
        workspaceId: null,
      })
    ) {
      return;
    }

    if (options.dryRun ?? false) {
      this.logger.log(
        '[DRY RUN] Would add the page layout tab position formula column',
      );

      return;
    }

    await this.coreDataSource.transaction(async ({ queryRunner }) => {
      if (!queryRunner) {
        throw new Error('Expected a query runner inside the transaction');
      }

      await new AddPageLayoutTabPositionFormulaFastInstanceCommand().up(
        queryRunner,
      );
      // Recording only the instance step preserves the workspace cursors.
      await this.upgradeMigrationService.recordUpgradeMigration({
        name,
        workspaceIds: [],
        isInstance: true,
        status: 'completed',
        executedByVersion:
          this.twentyConfigService.get('APP_VERSION') ?? 'unknown',
        queryRunner,
      });
    });
  }
}

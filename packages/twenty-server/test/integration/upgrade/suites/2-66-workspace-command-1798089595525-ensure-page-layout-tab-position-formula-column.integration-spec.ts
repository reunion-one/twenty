import { getAppProviderByClassName } from 'test/integration/utils/get-app-provider-by-class-name.util';

import { type EnsurePageLayoutTabPositionFormulaColumnCommand } from 'src/database/commands/upgrade-version-command/2-66/2-66-workspace-command-1798089595525-ensure-page-layout-tab-position-formula-column.command';
import { ADD_PAGE_LAYOUT_TAB_POSITION_FORMULA_UPGRADE_COMMAND_NAME } from 'src/database/commands/upgrade-version-command/2-66/add-page-layout-tab-position-formula-upgrade-command-name.constant';
import { SEED_APPLE_WORKSPACE_ID } from 'src/engine/workspace-manager/dev-seeder/core/constants/seeder-workspaces.constant';

describe('@custom 2-66 workspace command - ensure page layout tab position formula column (integration)', () => {
  const run = (dryRun = false) =>
    getAppProviderByClassName<EnsurePageLayoutTabPositionFormulaColumnCommand>(
      'EnsurePageLayoutTabPositionFormulaColumnCommand',
    ).runOnWorkspace({
      workspaceId: SEED_APPLE_WORKSPACE_ID,
      options: { dryRun },
      index: 0,
      total: 1,
      dataSource: global.testDataSource,
    });

  const findState = async () => ({
    columns: await global.testDataSource.query(
      `SELECT data_type FROM information_schema.columns
       WHERE table_schema = 'core' AND table_name = 'pageLayoutTab' AND column_name = 'positionFormula'`,
    ),
    records: await global.testDataSource.query(
      `SELECT "workspaceId", status FROM core."upgradeMigration" WHERE name = $1`,
      [ADD_PAGE_LAYOUT_TAB_POSITION_FORMULA_UPGRADE_COMMAND_NAME],
    ),
  });

  it('adds the column once when the instance command was skipped', async () => {
    await global.testDataSource.query(
      'ALTER TABLE core."pageLayoutTab" DROP COLUMN "positionFormula"',
    );
    await global.testDataSource.query(
      'DELETE FROM core."upgradeMigration" WHERE name = $1',
      [ADD_PAGE_LAYOUT_TAB_POSITION_FORMULA_UPGRADE_COMMAND_NAME],
    );

    await run(true);
    expect(await findState()).toEqual({ columns: [], records: [] });

    await run();
    await run();
    expect(await findState()).toEqual({
      columns: [{ data_type: 'jsonb' }],
      records: [{ workspaceId: null, status: 'completed' }],
    });
  });
});

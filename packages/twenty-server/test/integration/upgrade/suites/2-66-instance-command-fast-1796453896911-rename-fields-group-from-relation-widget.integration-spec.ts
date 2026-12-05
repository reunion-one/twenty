import { type QueryRunner } from 'typeorm';

import {
  LEGACY_FIELDS_WIDGET_TITLE,
  LEGACY_FIELDS_WIDGET_TYPE,
  RenameFieldsGroupFromRelationWidgetFastInstanceCommand,
} from 'src/database/commands/upgrade-version-command/2-66/2-66-instance-command-fast-1796453896911-rename-fields-group-from-relation-widget';
import { type WorkspaceCacheService } from 'src/engine/workspace-cache/services/workspace-cache.service';

jest.useRealTimers();

describe('2-66 rename fields group from relation widget @custom', () => {
  const flush = jest.fn().mockResolvedValue(undefined);
  const command = new RenameFieldsGroupFromRelationWidgetFastInstanceCommand({
    flush,
  } as unknown as WorkspaceCacheService);
  let queryRunner: QueryRunner;

  beforeEach(async () => {
    queryRunner = globalThis.testDataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();
  });

  afterEach(async () => {
    await queryRunner.rollbackTransaction();
    await queryRunner.release();
  });

  it('renames enum values and saved configurations, preserves custom data, and can rerun', async () => {
    await command.down(queryRunner);
    await queryRunner.query('CREATE SCHEMA "fields_group_rename_test"');
    await queryRunner.query(
      `CREATE TYPE "fields_group_rename_test"."widget_type" AS ENUM ('${LEGACY_FIELDS_WIDGET_TYPE}')`,
    );

    const [widget]: { id: string; workspaceId: string }[] =
      await queryRunner.query(
        'SELECT "id", "workspaceId" FROM "core"."pageLayoutWidget" LIMIT 1',
      );

    expect(widget).toBeDefined();

    const configuration = {
      configurationType: LEGACY_FIELDS_WIDGET_TYPE,
      relationFieldMetadataId: 'preserved-relation',
      viewId: 'preserved-view',
      isReadOnly: true,
    };

    await queryRunner.query(
      `UPDATE "core"."pageLayoutWidget"
       SET "type" = $1, "configuration" = $2, "title" = 'Custom title', "deletedAt" = now()
       WHERE "id" = $3`,
      [LEGACY_FIELDS_WIDGET_TYPE, configuration, widget.id],
    );
    const manifestWidget = {
      type: LEGACY_FIELDS_WIDGET_TYPE,
      title: LEGACY_FIELDS_WIDGET_TITLE,
      configuration,
    };
    const [registration]: { id: string }[] = await queryRunner.query(
      `INSERT INTO "core"."applicationRegistration"
       ("universalIdentifier", "name", "oAuthClientId", "manifest")
       VALUES (gen_random_uuid(), 'Widget rename test', gen_random_uuid()::text, $1)
       RETURNING "id"`,
      [
        {
          pageLayouts: [{ tabs: [{ widgets: [manifestWidget] }] }],
          pageLayoutWidgets: [manifestWidget],
          description: 'Preserved manifest data',
        },
      ],
    );
    flush.mockClear();

    await command.up(queryRunner);
    const flushCallCount = flush.mock.calls.length;
    await command.up(queryRunner);
    expect(flush).toHaveBeenCalledTimes(flushCallCount);

    const [savedWidget] = await queryRunner.query(
      'SELECT "type", "configuration", "title" FROM "core"."pageLayoutWidget" WHERE "id" = $1',
      [widget.id],
    );

    expect(savedWidget).toEqual({
      type: 'FIELDS_GROUP_FROM_RELATION',
      configuration: {
        ...configuration,
        configurationType: 'FIELDS_GROUP_FROM_RELATION',
      },
      title: 'Custom title',
    });
    expect(
      await queryRunner.query(
        `SELECT enumlabel FROM pg_enum
         WHERE enumtypid = '"fields_group_rename_test"."widget_type"'::regtype`,
      ),
    ).toEqual([{ enumlabel: 'FIELDS_GROUP_FROM_RELATION' }]);
    expect(flush).toHaveBeenCalledWith(widget.workspaceId, [
      'flatPageLayoutWidgetMaps',
    ]);

    const [savedRegistration] = await queryRunner.query(
      'SELECT "manifest" FROM "core"."applicationRegistration" WHERE "id" = $1',
      [registration.id],
    );
    const renamedManifestWidget = {
      type: 'FIELDS_GROUP_FROM_RELATION',
      title: 'Fields group from relation',
      configuration: {
        ...configuration,
        configurationType: 'FIELDS_GROUP_FROM_RELATION',
      },
    };

    expect(savedRegistration.manifest).toEqual({
      pageLayouts: [{ tabs: [{ widgets: [renamedManifestWidget] }] }],
      pageLayoutWidgets: [renamedManifestWidget],
      description: 'Preserved manifest data',
    });

    await command.down(queryRunner);
    await queryRunner.query(
      'UPDATE "core"."pageLayoutWidget" SET "title" = $1 WHERE "id" = $2',
      [LEGACY_FIELDS_WIDGET_TITLE, widget.id],
    );
    await command.up(queryRunner);
    expect(
      await queryRunner.query(
        'SELECT "title" FROM "core"."pageLayoutWidget" WHERE "id" = $1',
        [widget.id],
      ),
    ).toEqual([{ title: 'Fields group from relation' }]);
  });
});

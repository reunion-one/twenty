// oxlint-disable twenty/no-data-mutation-in-fast-instance-command -- Enum labels and JSON tags must change atomically; there is no table DDL.
import { type QueryRunner } from 'typeorm';

import { RegisteredInstanceCommand } from 'src/engine/core-modules/upgrade/decorators/registered-instance-command.decorator';
import { type FastInstanceCommand } from 'src/engine/core-modules/upgrade/interfaces/fast-instance-command.interface';
import { WorkspaceCacheService } from 'src/engine/workspace-cache/services/workspace-cache.service';

export const LEGACY_FIELDS_WIDGET_TYPE = 'FIELDS_FROM_RELATION';
export const LEGACY_FIELDS_WIDGET_TITLE = 'Fields from relation';
const FIELDS_WIDGET_TYPE = 'FIELDS_GROUP_FROM_RELATION';

@RegisteredInstanceCommand('2.66.0', 1796453896911)
export class RenameFieldsGroupFromRelationWidgetFastInstanceCommand implements FastInstanceCommand {
  constructor(private readonly workspaceCacheService: WorkspaceCacheService) {}

  public async up(queryRunner: QueryRunner): Promise<void> {
    await this.rename(
      queryRunner,
      LEGACY_FIELDS_WIDGET_TYPE,
      FIELDS_WIDGET_TYPE,
      LEGACY_FIELDS_WIDGET_TITLE,
      'Fields group from relation',
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await this.rename(
      queryRunner,
      FIELDS_WIDGET_TYPE,
      LEGACY_FIELDS_WIDGET_TYPE,
      'Fields group from relation',
      LEGACY_FIELDS_WIDGET_TITLE,
    );
  }

  private async rename(
    queryRunner: QueryRunner,
    previousType: string,
    nextType: string,
    previousTitle: string,
    nextTitle: string,
  ): Promise<void> {
    const widgets: { workspaceId: string }[] = await queryRunner.query(
      `SELECT DISTINCT "workspaceId" FROM "core"."pageLayoutWidget"
       WHERE "type"::text = $1 OR "configuration"->>'configurationType' = $1
          OR ("type"::text = $2 AND "title" = $3)`,
      [previousType, nextType, previousTitle],
    );

    const enumTypes: { schemaName: string; typeName: string }[] =
      await queryRunner.query(
        `SELECT namespace.nspname AS "schemaName", enum_type.typname AS "typeName"
         FROM pg_enum enum_value
         JOIN pg_type enum_type ON enum_type.oid = enum_value.enumtypid
         JOIN pg_namespace namespace ON namespace.oid = enum_type.typnamespace
         WHERE enum_value.enumlabel = $1`,
        [previousType],
      );

    for (const { schemaName, typeName } of enumTypes) {
      const [{ statement }]: { statement: string }[] = await queryRunner.query(
        `SELECT format('ALTER TYPE %I.%I RENAME VALUE %L TO %L', $1::text, $2::text, $3::text, $4::text) AS statement`,
        [schemaName, typeName, previousType, nextType],
      );

      await queryRunner.query(statement);
    }

    await queryRunner.query(
      `UPDATE "core"."pageLayoutWidget"
       SET "configuration" = CASE
             WHEN "configuration"->>'configurationType' = $1
             THEN jsonb_set("configuration", '{configurationType}', to_jsonb($2::text))
             ELSE "configuration" END,
           "title" = CASE WHEN "title" = $3 THEN $4 ELSE "title" END
       WHERE "configuration"->>'configurationType' = $1
          OR ("type"::text = $2 AND "title" = $3)`,
      [previousType, nextType, previousTitle, nextTitle],
    );

    for (const { workspaceId } of widgets) {
      await this.workspaceCacheService.flush(workspaceId, [
        'flatPageLayoutWidgetMaps',
      ]);
    }

    await queryRunner.query(
      `UPDATE "core"."applicationRegistration"
       SET "manifest" = replace(
         replace("manifest"::text, to_jsonb($1::text)::text, to_jsonb($2::text)::text),
         to_jsonb($3::text)::text, to_jsonb($4::text)::text
       )::jsonb
       WHERE strpos("manifest"::text, to_jsonb($1::text)::text) > 0
          OR strpos("manifest"::text, to_jsonb($3::text)::text) > 0`,
      [previousType, nextType, previousTitle, nextTitle],
    );
  }
}

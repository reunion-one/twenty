import { z } from 'zod';
import { baseTriggerSchema } from './base-trigger-schema';
import { stepFilterGroupSchema } from './step-filter-group-schema';
import { stepFilterSchema } from './step-filter-schema';
import { databaseEventTriggerEventNameSchema } from '@/application/databaseEventTriggerEventNameSchema';
import { parseDatabaseEventTriggerEventName } from '@/application/utils/parseDatabaseEventTriggerEventName';

export const workflowDatabaseEventTriggerSchema = baseTriggerSchema
  .extend({
    type: z.literal('DATABASE_EVENT'),
    settings: z
      .object({
        eventName: databaseEventTriggerEventNameSchema(
          /^[a-z][a-zA-Z0-9_]*\.(created|updated|deleted|restored|upserted)$/,
        ).describe(
          'An objectName.action string or a non-empty list on one object. Lists allow created, updated, deleted and restored.',
        ),
        input: z.looseObject({}).optional(),
        outputSchema: z
          .looseObject({})
          .describe(
            'Schema defining the output data structure. For database events, the record that triggered the workflow is under properties.after (properties.before for a single deleted event stored as a string) and is accessible via {{trigger.properties.after.fieldName}}.',
          ),
        objectType: z.string().optional(),
        fields: z.array(z.string()).optional().nullable(),
        filter: z
          .object({
            stepFilterGroups: z.array(stepFilterGroupSchema),
            stepFilters: z.array(stepFilterSchema),
          })
          .optional()
          .describe(
            'Optional condition evaluated against the triggering record. The workflow only runs when the record matches; non-matching events are skipped before a run is created.',
          ),
      })
      .refine(
        ({ eventName, fields }) =>
          !Array.isArray(eventName) ||
          !fields?.length ||
          parseDatabaseEventTriggerEventName(eventName).actions.includes(
            'updated',
          ),
        {
          path: ['fields'],
          message: 'Watched fields require an updated event.',
        },
      ),
  })
  .describe(
    'Database event trigger that fires when a record is created, updated, deleted, restored, or upserted. The triggered record is accessible in workflow steps via {{trigger.properties.after.fieldName}}, or {{trigger.properties.before.fieldName}} for a single deleted event stored as a string.',
  );

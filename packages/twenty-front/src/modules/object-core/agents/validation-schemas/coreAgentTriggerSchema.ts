import { CronExpressionParser } from 'cron-parser';
import {
  AGENT_TRIGGER_EVENT_NAME_PATTERN,
  databaseEventTriggerEventNameSchema,
  parseDatabaseEventTriggerEventName,
  AGENT_TRIGGER_LIMITS,
} from 'twenty-shared/application';
import { isDefined } from 'twenty-shared/utils';
import { z } from 'zod';

const isValidCronPattern = (pattern: string): boolean => {
  try {
    CronExpressionParser.parse(pattern);

    return true;
  } catch {
    return false;
  }
};

const agentTriggerBaseShape = {
  id: z.uuid(),
  isActive: z.boolean(),
  instructions: z
    .string()
    .max(AGENT_TRIGGER_LIMITS.MAX_INSTRUCTIONS_LENGTH)
    .nullable(),
};

export const coreAgentTriggerSchema = z.discriminatedUnion('type', [
  z.object({
    ...agentTriggerBaseShape,
    type: z.literal('DATABASE_EVENT'),
    settings: z
      .object({
        eventName: databaseEventTriggerEventNameSchema(
          AGENT_TRIGGER_EVENT_NAME_PATTERN,
        ),
        updatedFields: z.array(z.string().min(1)).optional(),
        condition: z.string().optional(),
        batchMode: z.boolean().optional(),
      })
      .refine(
        ({ eventName, updatedFields }) =>
          !isDefined(updatedFields) ||
          parseDatabaseEventTriggerEventName(eventName).actions.some(
            (action) => action === 'updated' || action === 'upserted',
          ),
      ),
  }),
  z.object({
    ...agentTriggerBaseShape,
    type: z.literal('CRON'),
    settings: z.object({
      pattern: z.string().trim().min(1).refine(isValidCronPattern),
    }),
  }),
  z.object({
    ...agentTriggerBaseShape,
    type: z.literal('APP_EVENT'),
    settings: z.object({ eventUniversalIdentifier: z.uuid() }),
  }),
]);

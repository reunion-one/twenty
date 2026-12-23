import { z } from 'zod';

import { parseDatabaseEventTriggerEventName } from './utils/parseDatabaseEventTriggerEventName';

export const databaseEventTriggerEventNameSchema = (
  singleEventPattern: RegExp,
) =>
  z.union([
    z.string().regex(singleEventPattern),
    z
      .array(z.string().regex(singleEventPattern))
      .min(1)
      .refine((eventNames) => {
        const { objectName, actions } =
          parseDatabaseEventTriggerEventName(eventNames);

        return actions.every(
          (action, index) =>
            action !== 'upserted' &&
            action !== '*' &&
            objectName !== '*' &&
            eventNames[index] === `${objectName}.${action}`,
        );
      }, 'Select events for one object. Lists do not support wildcards or upserted.'),
  ]);

import { computeTriggerEventNamesMatchingEvent } from 'src/engine/workspace-event-emitter/utils/compute-trigger-event-names-matching-event.util';

export const isDatabaseEventTriggerListeningToEvent = ({
  triggerEventName,
  eventName,
}: {
  triggerEventName: string | string[];
  eventName: string;
}): boolean =>
  Array.isArray(triggerEventName)
    ? triggerEventName.includes(eventName)
    : computeTriggerEventNamesMatchingEvent(eventName).includes(
        triggerEventName,
      );

import { isDatabaseEventTriggerListeningToEvent } from 'src/engine/workspace-event-emitter/utils/is-database-event-trigger-listening-to-event.util';

describe('isDatabaseEventTriggerListeningToEvent', () => {
  it.each([
    ['person.created', true],
    ['*.created', true],
    ['person.*', true],
    ['*.*', true],
    ['person.updated', false],
    ['company.created', false],
  ])(
    'should say whether %s listens to person.created',
    (triggerEventName, expected) => {
      expect(
        isDatabaseEventTriggerListeningToEvent({
          triggerEventName,
          eventName: 'person.created',
        }),
      ).toBe(expected);
    },
  );
});

it('@custom matches only the selected record events and preserves single-string wildcards', () => {
  const triggerEventName = ['person.created', 'person.updated'];
  const matches = (eventName: string) =>
    isDatabaseEventTriggerListeningToEvent({ triggerEventName, eventName });

  expect(matches('person.created')).toBe(true);
  expect(matches('person.updated')).toBe(true);
  expect(matches('person.deleted')).toBe(false);
  expect(matches('company.created')).toBe(false);
  expect(
    isDatabaseEventTriggerListeningToEvent({
      triggerEventName: 'person.*',
      eventName: 'person.created',
    }),
  ).toBe(true);
});

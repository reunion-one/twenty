import { type WorkflowTrigger } from '@/workflow/types/Workflow';
import { isTriggerTestable } from '@/workflow/workflow-trigger/utils/isTriggerTestable';

it.each<[WorkflowTrigger, boolean]>([
  [{ type: 'MANUAL', name: 'Manual', settings: { outputSchema: {} } }, true],
  [
    {
      type: 'MANUAL',
      name: 'Record manual',
      settings: { objectType: 'company', outputSchema: {} },
    },
    false,
  ],
  [
    {
      type: 'WEBHOOK',
      name: 'Webhook',
      settings: { httpMethod: 'GET', authentication: null, outputSchema: {} },
    },
    true,
  ],
  [
    {
      type: 'CRON',
      name: 'Schedule',
      settings: {
        type: 'DAYS',
        schedule: { day: 1, hour: 0, minute: 0 },
        outputSchema: {},
      },
    },
    true,
  ],
  [
    {
      type: 'DATABASE_EVENT',
      name: 'Record event',
      settings: { eventName: ['company.created'], outputSchema: {} },
    },
    false,
  ],
  [
    {
      type: 'APP_EVENT',
      name: 'App event',
      settings: {
        eventUniversalIdentifier: '12121212-1212-4212-8212-121212121212',
        outputSchema: {},
      },
    },
    false,
  ],
])('@custom checks whether %j can be tested directly', (trigger, expected) => {
  expect(isTriggerTestable(trigger)).toBe(expected);
});

import { DatabaseTriggerDefaultLabel } from '@/workflow/workflow-trigger/constants/DatabaseTriggerDefaultLabel';

export const RECORD_EVENT_TRIGGER = {
  defaultLabel: DatabaseTriggerDefaultLabel.RECORD_EVENT,
  type: 'DATABASE_EVENT',
  icon: 'IconAddressBook',
} as const;

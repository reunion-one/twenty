import { type RecordEventTriggerManifestAction } from '@/application/recordEventTriggerManifestActionType';

export type RecordEventTriggerManifestSettings = {
  on: 'recordEvent';
  // Every object when left out; a condition needs one object to read
  objectUniversalIdentifier?: string;
  action:
    | RecordEventTriggerManifestAction
    | Exclude<RecordEventTriggerManifestAction, 'upserted' | '*'>[];
  watchedFieldUniversalIdentifiers?: string[];
  condition?: string;
  batchMode?: boolean;
};

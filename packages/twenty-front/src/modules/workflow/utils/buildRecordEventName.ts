export const buildRecordEventName = (
  objectName: string,
  actions: string[],
): string | string[] =>
  actions.length === 1
    ? `${objectName}.${actions[0]}`
    : actions.map((action) => `${objectName}.${action}`);

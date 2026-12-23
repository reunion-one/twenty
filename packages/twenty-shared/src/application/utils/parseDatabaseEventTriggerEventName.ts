export const parseDatabaseEventTriggerEventName = (
  eventName: string | string[],
): { objectName: string; actions: string[] } => {
  const names = [eventName].flat();
  const [objectName = ''] = (names[0] ?? '').split('.');

  return { objectName, actions: names.map((name) => name.split('.')[1] ?? '') };
};

export function isValidPositiveId(id: unknown): id is number {
  return typeof id === 'number' && Number.isInteger(id) && id > 0;
}

export function isValidIdList(ids: unknown): ids is number[] {
  return Array.isArray(ids) && ids.length > 0 && ids.every(isValidPositiveId);
}

const THREE_DAYS_IN_MS = 3 * 24 * 60 * 60 * 1000;

export function parseValidDate(value: unknown, now: Date = new Date()): Date | null {
  let parsed: Date;

  if (value instanceof Date) {
    parsed = value;
  } else if (typeof value === 'string' && value.trim() !== '') {
    parsed = new Date(value);
  } else {
    return null;
  }

  if (Number.isNaN(parsed.getTime())) {
    return null;
  }

  const minAllowedTime = now.getTime() + THREE_DAYS_IN_MS;
  if (parsed.getTime() <= minAllowedTime) {
    return null;
  }

  return parsed;
}

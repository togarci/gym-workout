import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { isValidIdList, isValidPositiveId, parseValidDate } from './validation';

describe('server/utils/validation', () => {
  describe('isValidPositiveId', () => {
    it('returns true for positive integers', () => {
      expect(isValidPositiveId(1)).toBe(true);
      expect(isValidPositiveId(42)).toBe(true);
    });

    it('returns false for zero, negative numbers, floats, NaN, and non-numbers', () => {
      expect(isValidPositiveId(0)).toBe(false);
      expect(isValidPositiveId(-1)).toBe(false);
      expect(isValidPositiveId(1.5)).toBe(false);
      expect(isValidPositiveId(Number.NaN)).toBe(false);
      expect(isValidPositiveId(Number.POSITIVE_INFINITY)).toBe(false);
      expect(isValidPositiveId('1')).toBe(false);
      expect(isValidPositiveId(null)).toBe(false);
      expect(isValidPositiveId(undefined)).toBe(false);
    });
  });

  describe('isValidIdList', () => {
    it('returns true for a non-empty array of positive integers', () => {
      expect(isValidIdList([1])).toBe(true);
      expect(isValidIdList([1, 2, 3])).toBe(true);
    });

    it('returns false for an empty array or non-array values', () => {
      expect(isValidIdList([])).toBe(false);
      expect(isValidIdList(null)).toBe(false);
      expect(isValidIdList(undefined)).toBe(false);
      expect(isValidIdList(1)).toBe(false);
    });

    it('returns false when any item is not a positive integer', () => {
      expect(isValidIdList([1, 0])).toBe(false);
      expect(isValidIdList([1, -2])).toBe(false);
      expect(isValidIdList([1, 2.5])).toBe(false);
      expect(isValidIdList([1, Number.NaN])).toBe(false);
      expect(isValidIdList([1, '2'])).toBe(false);
    });
  });

  describe('parseValidDate', () => {
    const fixedNow = new Date('2026-12-16T12:00:00.000Z');

    beforeEach(() => {
      vi.useFakeTimers();
      vi.setSystemTime(fixedNow);
    });

    afterEach(() => {
      vi.useRealTimers();
    });

    it('returns a Date for valid ISO strings and Date instances greater than now + 3 days', () => {
      const fromIso = parseValidDate('2026-12-31T23:59:59.000Z');
      expect(fromIso).toBeInstanceOf(Date);
      expect(fromIso?.toISOString()).toBe('2026-12-31T23:59:59.000Z');

      const fromDateOnly = parseValidDate('2026-12-20');
      expect(fromDateOnly).toBeInstanceOf(Date);

      const dateObj = new Date('2026-12-19T12:00:01.000Z');
      expect(parseValidDate(dateObj)).toBe(dateObj);
    });

    it('returns null for dates in the past or up to now + 3 days', () => {
      expect(parseValidDate('2026-12-15T12:00:00.000Z')).toBeNull();
      expect(parseValidDate('2026-12-16T12:00:00.000Z')).toBeNull();
      expect(parseValidDate('2026-12-18T23:59:59.000Z')).toBeNull();
      expect(parseValidDate('2026-12-19T12:00:00.000Z')).toBeNull();
      expect(parseValidDate(new Date('2026-12-19T12:00:00.000Z'))).toBeNull();
    });

    it('returns null for invalid, empty, or non-date values', () => {
      expect(parseValidDate('')).toBeNull();
      expect(parseValidDate('   ')).toBeNull();
      expect(parseValidDate('not-a-date')).toBeNull();
      expect(parseValidDate(new Date('invalid'))).toBeNull();
      expect(parseValidDate(null)).toBeNull();
      expect(parseValidDate(undefined)).toBeNull();
      expect(parseValidDate(123456)).toBeNull();
    });
  });
});

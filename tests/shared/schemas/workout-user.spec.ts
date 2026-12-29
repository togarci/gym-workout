import { describe, expect, it } from 'vitest';
import { idParamSchema } from '../../../shared/schemas/common';
import { parseFutureEndingDate, setWorkoutUserSchema } from '../../../shared/schemas/workout-user';

describe('shared schemas validation', () => {
  describe('idParamSchema', () => {
    it('aceita IDs inteiros positivos numéricos ou string', () => {
      expect(idParamSchema.safeParse({ id: 1 }).success).toBe(true);
      expect(idParamSchema.safeParse({ id: '42' }).success).toBe(true);
    });

    it('rejeita zero, negativos, decimais e strings com lixo', () => {
      expect(idParamSchema.safeParse({ id: 0 }).success).toBe(false);
      expect(idParamSchema.safeParse({ id: -5 }).success).toBe(false);
      expect(idParamSchema.safeParse({ id: 1.5 }).success).toBe(false);
      expect(idParamSchema.safeParse({ id: '12abc' }).success).toBe(false);
    });
  });

  describe('parseFutureEndingDate', () => {
    const now = new Date('2026-06-01T12:00:00.000Z');

    it('rejeita datas inválidas ou com 3 dias ou menos a partir de hoje', () => {
      expect(parseFutureEndingDate('data-invalida', now)).toBeNull();
      expect(parseFutureEndingDate('2026-06-04T12:00:00.000Z', now)).toBeNull();
      expect(parseFutureEndingDate('2026-05-01T00:00:00.000Z', now)).toBeNull();
    });

    it('aceita datas acima de 3 dias a partir de hoje', () => {
      const parsed = parseFutureEndingDate('2026-06-10T12:00:00.000Z', now);
      expect(parsed).toBeInstanceOf(Date);
      expect(parsed?.toISOString()).toBe('2026-06-10T12:00:00.000Z');
    });
  });

  describe('setWorkoutUserSchema', () => {
    it('deduplica workoutIds e define endingAt padrão quando omitido', () => {
      const result = setWorkoutUserSchema.safeParse({
        globalId: 5,
        workoutIds: [1, 2, 2],
      });

      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.globalId).toBe(5);
        expect(result.data.workoutIds).toEqual([1, 2]);
        expect(result.data.endingAt).toBeInstanceOf(Date);
      }
    });

    it('rejeita lista vazia de workoutIds', () => {
      const result = setWorkoutUserSchema.safeParse({
        globalId: 5,
        workoutIds: [],
      });

      expect(result.success).toBe(false);
    });
  });
});

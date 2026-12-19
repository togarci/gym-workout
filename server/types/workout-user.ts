export interface SetWorkoutUserBody {
  workoutIds?: Array<number | string>;
  workoutId?: Array<number | string>;
  globalId: number | string;
  endingAt?: string | Date | null;
}

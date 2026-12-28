import type { PersonalStudentWorkoutItem } from '~/types/student';

export function getWorkoutRelationId(workout: PersonalStudentWorkoutItem): number {
  return workout.workoutUserId ?? workout.id;
}

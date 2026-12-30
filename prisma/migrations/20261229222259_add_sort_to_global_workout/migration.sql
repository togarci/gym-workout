-- AlterTable
ALTER TABLE "GlobalWorkout" ADD COLUMN     "sort" INTEGER NOT NULL DEFAULT 0,
ALTER COLUMN "ending_at" SET DEFAULT NOW() + INTERVAL '3 months';

-- CreateIndex
CREATE INDEX "WorkoutExercise_workoutId_idx" ON "WorkoutExercise"("workoutId");

-- CreateIndex
CREATE INDEX "WorkoutExercise_exerciseId_idx" ON "WorkoutExercise"("exerciseId");

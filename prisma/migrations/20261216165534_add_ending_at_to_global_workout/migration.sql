-- AlterTable
ALTER TABLE "GlobalWorkout" ADD COLUMN     "ending_at" TIMESTAMP(3) NOT NULL DEFAULT NOW() + INTERVAL '3 months';

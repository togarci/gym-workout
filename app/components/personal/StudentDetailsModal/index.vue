<script lang="ts" setup>
import { computed, ref, watch } from 'vue';
import { useStudentWorkouts } from '~/composables/useStudentWorkouts';
import type { PersonalStudentMock, PersonalStudentWorkoutItem } from '~/types/student';

const props = defineProps<{
  student: PersonalStudentMock | null;
}>();

const emits = defineEmits<{
  (e: 'workoutDeleted', workoutUserId: number): void;
  (e: 'workoutsAssigned', workouts: PersonalStudentWorkoutItem[]): void;
}>();

const isOpen = defineModel<boolean>({ default: false });
const isConfirmDeleteOpen = ref(false);
const workoutToDelete = ref<PersonalStudentWorkoutItem | null>(null);
const isAssigningWorkout = ref(false);
const selectedWorkoutIds = ref<number[]>([]);

const { isSavingWorkouts, deletingWorkoutId, assignWorkouts, removeStudentWorkout } = useStudentWorkouts();

function resetAssignState() {
  isAssigningWorkout.value = false;
  selectedWorkoutIds.value = [];
}

watch(isOpen, (open) => {
  if (!open) {
    isConfirmDeleteOpen.value = false;
    workoutToDelete.value = null;
    resetAssignState();
  }
});

watch(
  () => props.student?.id,
  () => {
    resetAssignState();
  }
);

function openAssignWorkouts() {
  selectedWorkoutIds.value = [];
  isAssigningWorkout.value = true;
}

async function handleSaveWorkouts() {
  if (!props.student) return;

  const createdWorkouts = await assignWorkouts(props.student.id, selectedWorkoutIds.value);
  if (createdWorkouts) {
    emits('workoutsAssigned', createdWorkouts);
    resetAssignState();
  }
}

function requestDeleteWorkout(workout: PersonalStudentWorkoutItem) {
  if (deletingWorkoutId.value !== null) return;
  workoutToDelete.value = workout;
  isConfirmDeleteOpen.value = true;
}

const userWorkoutIds = computed(
  () => props.student?.workouts?.map((workout) => workout.id) ?? []
);

async function confirmDeleteWorkout() {
  const workout = workoutToDelete.value;
  if (!workout) return;

  const relationId = await removeStudentWorkout(workout);
  if (relationId !== null) {
    emits('workoutDeleted', relationId);
  }
  workoutToDelete.value = null;
}
</script>

<template>
  <Modal
    v-model="isOpen"
    title="Detalhes do Aluno"
  >
    <div
      v-if="student"
      data-testId="student-details-modal"
      class="flex flex-col gap-5"
    >
      <StudentDetailsHeader :student="student" />

      <KeepAlive include="StudentAssignWorkoutsSection">
        <StudentAssignWorkoutsSection
          v-if="isAssigningWorkout"
          v-model="selectedWorkoutIds"
          :userWorkoutIds="userWorkoutIds"
          @back="resetAssignState"
        />

        <StudentWorkoutsSection
          v-else
          :workouts="student.workouts"
          :deletingWorkoutId="deletingWorkoutId"
          @delete-workout="requestDeleteWorkout"
        />
      </KeepAlive>

      <Button
        v-if="isAssigningWorkout"
        data-testId="save-workouts-button"
        variant="primary"
        size="sm"
        class="cursor-pointer"
        :disabled="selectedWorkoutIds.length === 0 || isSavingWorkouts"
        @click="handleSaveWorkouts"
      >
        {{ isSavingWorkouts ? 'Salvando...' : 'Salvar' }}
      </Button>

      <Button
        v-else
        data-testId="add-workout-button"
        variant="secondary"
        size="sm"
        class="cursor-pointer"
        @click="openAssignWorkouts"
      >
        + Adicionar Treino
      </Button>
    </div>
  </Modal>

  <StudentWorkoutDeleteModal
    v-model="isConfirmDeleteOpen"
    :workoutName="workoutToDelete?.name"
    :studentName="student?.name"
    @confirm="confirmDeleteWorkout"
  />
</template>

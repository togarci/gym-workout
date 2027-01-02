<script lang="ts" setup>
import { computed, onMounted, ref } from 'vue';
import { useWorkoutStore } from '~/stores/workout';
import { useStudentProgress } from '~/composables/useStudentProgress';
import type { StudentWorkoutExercise } from '~/services/workout';
import type { StudentWorkoutView } from '~/types/workout-form';

const route = useRoute();
const router = useRouter();
const workoutStore = useWorkoutStore();

const userName = computed(() => {
  const param = route.params.userName;
  return (Array.isArray(param) ? param[0] : param) || '';
});

const workoutId = computed(() => {
  const param = route.params.workoutId;
  const raw = Array.isArray(param) ? param[0] : param;
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
});

const { markWorkoutCompleted } = useStudentProgress(userName);

const currentWorkout = ref<StudentWorkoutView | null>(null);
const checkedExercises = ref<Record<number, boolean>>({});
const isConfirmFinishOpen = ref(false);
const isObsModalOpen = ref(false);
const selectedObsExercise = ref<StudentWorkoutExercise | null>(null);
const isWeightModalOpen = ref(false);
const selectedWeightExercise = ref<StudentWorkoutExercise | null>(null);

const exercises = computed(() => currentWorkout.value?.exercises ?? []);

const completedCount = computed(() => exercises.value.filter((exercise) => checkedExercises.value[exercise.id]).length);

const isFinishDisabled = computed(() => workoutStore.isLoading || exercises.value.length === 0);

function handleOpenObs(exercise: StudentWorkoutExercise) {
  selectedObsExercise.value = exercise;
  isObsModalOpen.value = true;
}

function handleOpenWeight(exercise: StudentWorkoutExercise) {
  selectedWeightExercise.value = exercise;
  isWeightModalOpen.value = true;
}

function handleWeightUpdated(exerciseId: number, weight: string | null) {
  if (!currentWorkout.value) return;
  const target = currentWorkout.value.exercises.find((item) => item.id === exerciseId);
  if (target) target.weight = weight;
}

function validateAndFinish() {
  if (exercises.value.length === 0) return;

  const allCompleted = exercises.value.every((exercise) => Boolean(checkedExercises.value[exercise.id]));

  if (allCompleted) {
    submitWorkout();
  } else {
    isConfirmFinishOpen.value = true;
  }
}

function submitWorkout() {
  if (workoutId.value) {
    markWorkoutCompleted(workoutId.value);
  }
  router.push(`/${userName.value}`);
}

onMounted(async () => {
  if (!userName.value || !workoutId.value) {
    router.push('/404');
    return;
  }

  const workoutData = await workoutStore.fetchWorkoutById(workoutId.value);

  if (!workoutData) {
    router.push(`/${userName.value}`);
    return;
  }

  const mappedExercises: StudentWorkoutExercise[] = (workoutData.exercises || []).map((item) => ({
    id: item.id,
    name: item.exercise?.name || 'Exercício Desconhecido',
    sets: item.sets,
    reps: item.reps,
    restTime: item.restTime,
    obs: item.observation,
    weight: item.weight,
    tags: item.tags || [],
  }));

  const initialChecks: Record<number, boolean> = {};
  mappedExercises.forEach((exercise) => {
    initialChecks[exercise.id] = false;
  });

  checkedExercises.value = initialChecks;
  currentWorkout.value = {
    id: workoutData.id,
    name: workoutData.name,
    description: workoutData.description,
    exercises: mappedExercises,
  };
});
</script>

<template>
  <div class="flex items-center flex-col gap-8 px-3 sm:px-5 py-10 min-h-screen">
    <Modal
      v-model="isConfirmFinishOpen"
      title="Atenção"
      useConfirm
      @confirm="submitWorkout"
    >
      <span
        data-testId="confirm-finish-message"
        class="text-lg text-text-primary"
      >
        Alguns exercícios não foram concluídos, tem certeza que deseja finalizar o treino?
      </span>
    </Modal>

    <Modal
      v-model="isObsModalOpen"
      :title="selectedObsExercise ? `Observação — ${selectedObsExercise.name}` : 'Observação'"
    >
      <span
        data-testId="obs-modal-content"
        class="text-base text-text-primary leading-relaxed"
      >
        {{ selectedObsExercise?.obs }}
      </span>
    </Modal>

    <UpdateWeightModal
      v-model="isWeightModalOpen"
      :exercise="selectedWeightExercise"
      @updated="handleWeightUpdated"
    />

    <div class="flex flex-col w-full max-w-desktop gap-5">
      <NuxtLink
        :href="`/${userName}`"
        class="sticky top-4 z-30 flex gap-3 glass-floating hover:border-primary/50 transition-all duration-200 px-3.5 py-3.5 sm:px-5 sm:py-4 rounded-[24px] items-center justify-between"
      >
        <div class="flex items-center gap-3 min-w-0 flex-1">
          <div class="size-9 rounded-full glass-pill flex items-center justify-center shrink-0">
            <ArrowLeft className="size-5 fill-text-primary" />
          </div>
          <WorkoutTitleSkeleton v-if="workoutStore.isLoading" />
          <h1
            v-else
            class="text-text-primary font-semibold tracking-tight line-clamp-2 text-xl sm:text-2xl text-wrap"
          >
            {{ currentWorkout?.name }}
          </h1>
        </div>

        <span
          v-if="!workoutStore.isLoading && exercises.length > 0"
          data-testId="workout-progress-counter"
          class="text-xs font-semibold tabular-nums px-3 py-1.5 rounded-full glass-pill text-secondary shrink-0"
        >
          {{ completedCount }}/{{ exercises.length }}
        </span>
      </NuxtLink>

      <div class="flex flex-1 flex-col gap-3 glass-surface p-3 sm:p-6 rounded-[28px]">
        <template v-if="workoutStore.isLoading">
          <ItemWorkoutSkeleton
            v-for="i in 4"
            :key="i"
          />
        </template>

        <template v-else-if="exercises.length > 0">
          <ItemWorkout
            v-for="exercise in exercises"
            :key="exercise.id"
            v-model="checkedExercises[exercise.id]"
            :exercise="exercise"
            @open-obs="handleOpenObs"
            @open-weight="handleOpenWeight"
          />
        </template>

        <EmptyState
          v-else
          title="Nenhum exercício encontrado"
          description="Este treino ainda não possui exercícios cadastrados."
          testId="workout-exercises-empty"
        />
      </div>

      <Button
        v-if="!workoutStore.isLoading"
        data-testId="finish-workout-button"
        :disabled="isFinishDisabled"
        @click="validateAndFinish"
      >
        FINALIZAR TREINO
      </Button>
    </div>
  </div>
</template>

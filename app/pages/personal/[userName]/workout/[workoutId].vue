<script lang="ts" setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useEditWorkout } from '~/composables/useEditWorkout';
import type { UpdateWorkoutPayload, WorkoutDetail } from '~/services/workout';

definePageMeta({
  layout: 'personal',
});

const route = useRoute();
const router = useRouter();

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

const workoutsListPath = computed(() => `/personal/${userName.value}/workout`);

const workoutDetail = ref<WorkoutDetail | null>(null);

const {
  isLoading,
  isSaving,
  isDeleting,
  loadError,
  availableExercises,
  resetLoadError,
  loadWorkoutData,
  saveWorkout,
  removeWorkout,
} = useEditWorkout();

function goBackToList() {
  router.push(workoutsListPath.value);
}

async function fetchWorkoutData(id: number) {
  const detail = await loadWorkoutData(id);
  workoutDetail.value = detail;
}

async function syncWorkout(id: number | null) {
  workoutDetail.value = null;
  resetLoadError();

  if (!id) return;
  await fetchWorkoutData(id);
}

onMounted(async () => {
  await syncWorkout(workoutId.value);
});

watch(workoutId, async (id) => {
  await syncWorkout(id);
});

async function handleSaveWorkout(payload: UpdateWorkoutPayload) {
  if (!workoutId.value) return;

  const updated = await saveWorkout(workoutId.value, payload);
  if (updated) {
    router.push(workoutsListPath.value);
  }
}

async function handleDeleteWorkout() {
  if (!workoutId.value || isDeleting.value) return;

  const deleted = await removeWorkout(workoutId.value);
  if (deleted) {
    router.push(workoutsListPath.value);
  }
}
</script>

<template>
  <div class="flex flex-col w-full gap-6">
    <WorkoutPageHeader
      title="Editar Treino"
      :subtitle="workoutDetail?.name || 'Atualize as informações e os exercícios do treino.'"
      testId="edit-workout-header"
      :showDelete="Boolean(workoutDetail)"
      :workoutName="workoutDetail?.name"
      :deleteDisabled="isDeleting || isSaving"
      @back="goBackToList"
      @delete="handleDeleteWorkout"
    />

    <section
      v-if="!workoutId"
      class="bg-surface border border-border rounded-2xl p-6 flex flex-col"
    >
      <EmptyState
        title="Treino inválido"
        description="O identificador informado na URL não é válido."
        actionLabel="Voltar para treinos"
        testId="edit-workout-invalid"
        actionTestId="back-to-workouts-button"
        @action="goBackToList"
      />
    </section>

    <WorkoutFormSkeleton v-else-if="isLoading || (!workoutDetail && !loadError)" />

    <section
      v-else-if="loadError"
      class="bg-surface border border-border rounded-2xl p-6 flex flex-col"
    >
      <EmptyState
        :title="loadError"
        description="Verifique sua conexão ou tente carregar os dados novamente."
        testId="edit-workout-error"
      >
        <template #action>
          <div class="flex flex-wrap items-center justify-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              data-testId="back-to-workouts-button"
              @click="goBackToList"
            >
              Voltar para treinos
            </Button>
            <Button
              type="button"
              size="sm"
              data-testId="retry-load-workout-button"
              @click="workoutId && fetchWorkoutData(workoutId)"
            >
              Tentar novamente
            </Button>
          </div>
        </template>
      </EmptyState>
    </section>

    <WorkoutForm
      v-else-if="workoutDetail"
      mode="edit"
      :initialWorkout="workoutDetail"
      :availableExercises="availableExercises"
      :isSaving="isSaving"
      :isDeleting="isDeleting"
      @submit="handleSaveWorkout"
      @cancel="goBackToList"
    />
  </div>
</template>

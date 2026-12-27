<script lang="ts" setup>
import { computed, ref, watch } from 'vue';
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

watch(
  workoutId,
  async (id) => {
    workoutDetail.value = null;
    resetLoadError();

    if (!id) return;
    await fetchWorkoutData(id);
  },
  { immediate: true }
);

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
    <section
      data-testId="edit-workout-header"
      class="bg-surface p-6 rounded-2xl border border-border flex flex-col gap-4"
    >
      <button
        type="button"
        data-testId="back-to-workouts-link"
        class="inline-flex items-center gap-2 text-sm font-medium text-text-secondary hover:text-primary transition-colors w-fit cursor-pointer"
        @click="goBackToList"
      >
        <ArrowLeft className="size-4 fill-current" />
        Voltar para treinos
      </button>

      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div class="flex flex-col gap-1 min-w-0">
          <h1 class="text-text-primary font-semibold text-3xl text-wrap line-clamp-1">
            Editar Treino
          </h1>
          <p class="text-text-secondary text-base">
            {{ workoutDetail?.name || 'Atualize as informações e os exercícios do treino.' }}
          </p>
        </div>

        <DeleteButton
          v-if="workoutDetail"
          testId="delete-workout-button"
          ariaLabel="Excluir treino"
          size="md"
          confirmTitle="Excluir Treino"
          :disabled="isDeleting || isSaving"
          @confirm="handleDeleteWorkout"
        >
          <template #confirm-content>
            <p class="text-base text-text-primary leading-relaxed">
              Deseja realmente excluir o treino
              <strong class="font-semibold text-primary">{{ workoutDetail.name }}</strong
              >?
            </p>
            <span class="text-xs text-text-secondary">
              Esta ação removerá o treino permanentemente.
            </span>
          </template>
        </DeleteButton>
      </div>
    </section>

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

    <WorkoutFormSkeleton v-else-if="isLoading" />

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

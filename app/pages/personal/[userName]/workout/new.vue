<script lang="ts" setup>
import { computed, onMounted } from 'vue';
import { useEditWorkout } from '~/composables/useEditWorkout';
import type { CreateWorkoutPayload } from '~/services/workout';

definePageMeta({
  layout: 'personal',
});

const route = useRoute();
const router = useRouter();

const userName = computed(() => {
  const param = route.params.userName;
  return (Array.isArray(param) ? param[0] : param) || '';
});

const workoutsListPath = computed(() => `/personal/${userName.value}/workout`);

const { isLoading, isSaving, availableExercises, loadExercises, createWorkout } = useEditWorkout();

function goBackToList() {
  router.push(workoutsListPath.value);
}

async function handleCreateWorkout(payload: CreateWorkoutPayload) {
  const created = await createWorkout(payload);
  if (created) {
    router.push(workoutsListPath.value);
  }
}

onMounted(async () => {
  await loadExercises();
});
</script>

<template>
  <div class="flex flex-col w-full gap-6">
    <section
      data-testId="new-workout-header"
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

      <div class="flex flex-col gap-1 min-w-0">
        <h1 class="text-text-primary font-semibold text-3xl text-wrap line-clamp-1">
          Novo Treino
        </h1>
        <p class="text-text-secondary text-base">
          Monte o treino adicionando nome, descrição e os exercícios desejados.
        </p>
      </div>
    </section>

    <WorkoutFormSkeleton v-if="isLoading" />

    <WorkoutForm
      v-else
      mode="create"
      :availableExercises="availableExercises"
      :isSaving="isSaving"
      @submit="handleCreateWorkout"
      @cancel="goBackToList"
    />
  </div>
</template>

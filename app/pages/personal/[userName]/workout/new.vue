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
    <WorkoutPageHeader
      title="Novo Treino"
      subtitle="Monte o treino adicionando nome, descrição e os exercícios desejados."
      testId="new-workout-header"
      @back="goBackToList"
    />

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

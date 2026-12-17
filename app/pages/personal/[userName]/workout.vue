<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue';
import { getWorkouts, type WorkoutListItem } from '~/services/workout';
import { useSearchFilter } from '~/composables/useSearchFilter';

definePageMeta({
  layout: 'personal',
});

const isLoading = ref(false);
const workouts = ref<WorkoutListItem[]>([]);
const isEditModalOpen = ref(false);
const selectedWorkout = ref<WorkoutListItem | null>(null);

const {
  searchQuery,
  filteredItems: filteredWorkouts,
  clearSearch,
} = useSearchFilter(
  workouts,
  (workout, query) =>
    workout.name.toLowerCase().includes(query) ||
    Boolean(workout.description && workout.description.toLowerCase().includes(query))
);

const emptyDescription = computed(() => {
  const query = searchQuery.value.trim();
  return query
    ? `Não encontramos treinos correspondentes a "${query}".`
    : 'Você ainda não possui treinos cadastrados no seu perfil.';
});

function handleSelectWorkout(workout: WorkoutListItem) {
  selectedWorkout.value = workout;
  isEditModalOpen.value = true;
}

function handleWorkoutUpdated(updatedWorkout: WorkoutListItem) {
  workouts.value = workouts.value.map((workout) =>
    workout.id === updatedWorkout.id ? updatedWorkout : workout
  );
  selectedWorkout.value = updatedWorkout;
}

async function fetchWorkouts() {
  isLoading.value = true;
  try {
    const response = await getWorkouts();
    workouts.value = (response.data || []).map((workout) => ({
      id: workout.id,
      name: workout.name,
      description: workout.description,
      _count: workout._count,
    }));
  } catch (err: any) {
    const status = err?.response?.status ?? err?.statusCode;
    if (status !== 404) {
      console.error('Error fetching personal workouts:', err);
    }
    workouts.value = [];
  } finally {
    isLoading.value = false;
  }
}

onMounted(async () => {
  await fetchWorkouts();
});
</script>

<template>
  <div class="flex flex-col w-full gap-6">
    <PageHeader
      v-model="searchQuery"
      title="Treinos 🏋️‍♂️"
      subtitle="Visualize e edite os treinos cadastrados no seu perfil."
      :count="workouts.length"
      countLabel="Treinos"
      searchName="buscar-treino"
      searchLabel="Buscar treino"
      searchPlaceholder="Digite o nome ou a descrição do treino..."
    />

    <ListSection
      title="Treinos"
      :items="filteredWorkouts"
      :totalCount="workouts.length"
      itemLabel="treinos"
      :isLoading="isLoading"
      emptyTitle="Nenhum treino encontrado"
      :emptyDescription="emptyDescription"
      :emptyActionLabel="searchQuery.trim() ? 'Limpar busca' : undefined"
      counterTestId="workouts-counter"
      loadingTestId="workouts-loading-state"
      listTestId="workouts-list"
      emptyTestId="workouts-empty-state"
      emptyActionTestId="clear-search-button"
      @clearSearch="clearSearch"
    >
      <template #default="{ item }">
        <WorkoutCard
          :workout="item"
          @select="handleSelectWorkout"
        />
      </template>
    </ListSection>

    <EditWorkoutModal
      v-model="isEditModalOpen"
      :workout="selectedWorkout"
      @updated="handleWorkoutUpdated"
    />
  </div>
</template>

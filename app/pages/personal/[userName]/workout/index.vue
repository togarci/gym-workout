<script lang="ts" setup>
import { ref, shallowRef, computed, onMounted } from 'vue';
import { getWorkouts, type WorkoutListItem } from '~/services/workout';
import { getApiErrorMessage, getApiErrorStatus } from '~/utils/error';
import { useSearchFilter } from '~/composables/useSearchFilter';

definePageMeta({
  layout: 'personal',
});

const route = useRoute();
const router = useRouter();

const userName = computed(() => {
  const param = route.params.userName;
  return (Array.isArray(param) ? param[0] : param) || '';
});

const isLoading = ref(false);
const loadError = ref<string | null>(null);
const workouts = shallowRef<WorkoutListItem[]>([]);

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

function handleOpenCreateWorkout() {
  router.push(`/personal/${userName.value}/workout/new`);
}

function handleSelectWorkout(workout: WorkoutListItem) {
  router.push(`/personal/${userName.value}/workout/${workout.id}`);
}

async function fetchWorkouts() {
  isLoading.value = true;
  loadError.value = null;
  try {
    const response = await getWorkouts();
    workouts.value = (response.data || []).map((workout) => ({
      id: workout.id,
      name: workout.name,
      description: workout.description,
      _count: workout._count,
    }));
  } catch (err: unknown) {
    const status = getApiErrorStatus(err);
    if (status !== 404) {
      console.error('Error fetching personal workouts:', err);
      loadError.value = getApiErrorMessage(err, 'Não foi possível carregar os treinos.');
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
      subtitle="Visualize, crie e edite os treinos cadastrados no seu perfil."
      :count="workouts.length"
      countLabel="Treinos"
      searchName="buscar-treino"
      searchLabel="Buscar treino"
      searchPlaceholder="Digite o nome ou a descrição do treino..."
    >
      <template #actions>
        <button
          type="button"
          aria-label="Novo treino"
          data-testId="new-workout-button"
          class="rounded-full flex gap-1 items-center cursor-pointer bg-primary hover:bg-primary-hover glass-primary-sheen transition-all duration-200 ease-[var(--ease-spring)] active:scale-95 px-4 py-3 text-background font-bold text-lg"
          @click="handleOpenCreateWorkout"
        >
          + <FitSVG className="size-5 fill-background" />
        </button>
      </template>
    </PageHeader>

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
      @clear-search="clearSearch"
    >
      <template #default="{ item }">
        <WorkoutCard
          :workout="item"
          @select="handleSelectWorkout"
        />
      </template>
    </ListSection>
  </div>
</template>

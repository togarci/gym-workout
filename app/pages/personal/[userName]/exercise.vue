<script lang="ts" setup>
import { ref, computed, watch, onMounted } from 'vue';
import { getExercises, type Exercise } from '~/services/exercise';
import { getApiErrorStatus } from '~/utils/error';
import { useSearchFilter } from '~/composables/useSearchFilter';
import type { SelectOption } from '~/components/share/Select/index.vue';

definePageMeta({
  layout: 'personal',
});

const PAGE_SIZE = 24;

const isLoading = ref(false);
const exercises = ref<Exercise[]>([]);
const selectedMuscleGroup = ref<string>('');
const visibleCount = ref(PAGE_SIZE);
const isEditModalOpen = ref(false);
const selectedExercise = ref<Exercise | null>(null);

function normalizeText(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

const muscleGroups = computed(() => {
  const uniqueGroups = new Set<string>();
  for (const exercise of exercises.value) {
    const group = exercise.muscleGroup?.trim();
    if (group) uniqueGroups.add(group);
  }
  return Array.from(uniqueGroups).sort((a, b) => a.localeCompare(b, 'pt-BR'));
});

const muscleGroupModalOptions = computed<SelectOption[]>(() =>
  muscleGroups.value.map((group) => ({ label: group, value: group }))
);

const muscleGroupFilterOptions = computed<SelectOption[]>(() => [
  { label: 'Todos os grupos', value: '' },
  ...muscleGroupModalOptions.value,
]);

const exercisesByMuscleGroup = computed(() => {
  if (!selectedMuscleGroup.value) return exercises.value;
  return exercises.value.filter(
    (exercise) => exercise.muscleGroup?.trim() === selectedMuscleGroup.value
  );
});

const {
  searchQuery,
  filteredItems: filteredExercises,
  clearSearch,
} = useSearchFilter(exercisesByMuscleGroup, (exercise, query) => {
  const normalizedQuery = normalizeText(query);
  return (
    normalizeText(exercise.name).includes(normalizedQuery) ||
    Boolean(exercise.muscleGroup && normalizeText(exercise.muscleGroup).includes(normalizedQuery))
  );
});

watch([searchQuery, selectedMuscleGroup], () => {
  visibleCount.value = PAGE_SIZE;
});

const paginatedExercises = computed(() => filteredExercises.value.slice(0, visibleCount.value));

const hasMoreExercises = computed(() => filteredExercises.value.length > visibleCount.value);

const remainingExercisesCount = computed(() =>
  Math.max(0, filteredExercises.value.length - visibleCount.value)
);

const hasActiveFilters = computed(() =>
  Boolean(searchQuery.value.trim() || selectedMuscleGroup.value)
);

const emptyDescription = computed(() => {
  const query = searchQuery.value.trim();
  const group = selectedMuscleGroup.value;

  if (query && group) {
    return `Não encontramos exercícios correspondentes a "${query}" no grupo "${group}".`;
  }
  if (query) {
    return `Não encontramos exercícios correspondentes a "${query}".`;
  }
  if (group) {
    return `Não encontramos exercícios cadastrados no grupo muscular "${group}".`;
  }
  return 'Ainda não há exercícios cadastrados no catálogo.';
});

function clearFilters() {
  clearSearch();
  selectedMuscleGroup.value = '';
}

function handleLoadMore() {
  visibleCount.value += PAGE_SIZE;
}

function handleOpenCreateModal() {
  selectedExercise.value = null;
  isEditModalOpen.value = true;
}

function handleSelectExercise(exercise: Exercise) {
  selectedExercise.value = exercise;
  isEditModalOpen.value = true;
}

function handleExerciseCreated(newExercise: Exercise) {
  exercises.value = [newExercise, ...exercises.value];
}

function handleExerciseUpdated(updatedExercise: Exercise) {
  exercises.value = exercises.value.map((exercise) =>
    exercise.id === updatedExercise.id ? updatedExercise : exercise
  );
  selectedExercise.value = updatedExercise;
}

async function fetchExercises() {
  isLoading.value = true;
  try {
    const response = await getExercises();
    exercises.value = response.data || [];
  } catch (err: unknown) {
    const status = getApiErrorStatus(err);
    if (status !== 404) {
      console.error('Error fetching exercises:', err);
    }
    exercises.value = [];
  } finally {
    isLoading.value = false;
  }
}

onMounted(async () => {
  await fetchExercises();
});
</script>

<template>
  <div class="flex flex-col w-full gap-6">
    <PageHeader
      v-model="searchQuery"
      title="Exercícios 🏋️‍♂️"
      subtitle="Visualize, crie e edite os exercícios cadastrados no catálogo."
      :count="exercises.length"
      countLabel="Exercícios"
      searchName="buscar-exercicio"
      searchLabel="Buscar exercício"
      searchPlaceholder="Digite o nome ou o grupo muscular do exercício..."
    >
      <template #actions>
        <button
          type="button"
          aria-label="Novo exercício"
          data-testId="open-new-exercise-modal"
          class="rounded-full flex gap-1 items-center cursor-pointer bg-primary hover:bg-primary-hover glass-primary-sheen transition-all duration-200 ease-[var(--ease-spring)] active:scale-95 px-4 py-3 text-background font-bold text-lg"
          @click="handleOpenCreateModal"
        >
          + <ExerciseSVG className="size-5 fill-background" />
        </button>
      </template>

      <template #filters>
        <div class="w-full sm:max-w-xs">
          <Select
            v-model="selectedMuscleGroup"
            name="filtrar-grupo-muscular"
            label="Grupo muscular"
            placeholder="Todos os grupos"
            searchable
            searchPlaceholder="Buscar grupo muscular..."
            :options="muscleGroupFilterOptions"
          />
        </div>
      </template>
    </PageHeader>

    <ListSection
      title="Exercícios"
      :items="paginatedExercises"
      :totalCount="filteredExercises.length"
      itemLabel="exercícios"
      :isLoading="isLoading"
      emptyTitle="Nenhum exercício encontrado"
      :emptyDescription="emptyDescription"
      :emptyActionLabel="hasActiveFilters ? 'Limpar filtros' : undefined"
      counterTestId="exercises-counter"
      loadingTestId="exercises-loading-state"
      listTestId="exercises-list"
      emptyTestId="exercises-empty-state"
      emptyActionTestId="clear-search-button"
      @clear-search="clearFilters"
    >
      <template #default="{ item }">
        <ExerciseCard
          :exercise="item"
          @select="handleSelectExercise"
        />
      </template>

      <template #footer>
        <div
          v-if="hasMoreExercises"
          class="flex justify-center pt-2"
        >
          <Button
            type="button"
            variant="secondary"
            size="sm"
            data-testId="load-more-exercises-button"
            @click="handleLoadMore"
          >
            Carregar mais exercícios ({{ remainingExercisesCount }} restantes)
          </Button>
        </div>
      </template>
    </ListSection>

    <EditExerciseModal
      v-model="isEditModalOpen"
      :exercise="selectedExercise"
      :muscleGroupOptions="muscleGroupModalOptions"
      @created="handleExerciseCreated"
      @updated="handleExerciseUpdated"
    />
  </div>
</template>

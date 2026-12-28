<script lang="ts" setup>
import { computed, onMounted } from 'vue';
import { useWorkoutStore } from '~/stores/workout/index';
import { useLogout } from '~/composables/useLogout';
import { useStudentProgress } from '~/composables/useStudentProgress';

const route = useRoute();
const router = useRouter();
const workoutStore = useWorkoutStore();
const { logout } = useLogout();

const userName = computed(() => {
  const param = route.params.userName;
  return (Array.isArray(param) ? param[0] : param) || '';
});

const { completedWorkoutIds, syncWithWorkouts, getNextWorkoutId } = useStudentProgress(userName);

const nextWorkoutId = computed(() => getNextWorkoutId(workoutStore.workouts));
const completedWorkoutIdSet = computed(() => new Set(completedWorkoutIds.value));

async function loadWorkouts() {
  await workoutStore.fetchWorkouts();
  syncWithWorkouts(workoutStore.workouts);
}

onMounted(async () => {
  if (!userName.value) {
    router.push('/404');
    return;
  }

  await loadWorkouts();
});
</script>

<template>
  <div class="flex px-5 pt-20 pb-10 md:py-10 min-h-screen items-center flex-col gap-8">
    <div
      class="flex w-full md:bg-surface md:border md:border-border md:p-6 max-w-desktop rounded-2xl justify-between items-center gap-4"
    >
      <h1 class="text-text-primary font-semibold text-3xl text-wrap line-clamp-1">Olá, {{ userName }} 🏋️‍♂️</h1>

      <div class="flex gap-3">
        <ThemeToggle :isFixed="false" />

        <Button
          variant="primary"
          size="sm"
          data-testId="student-logout-button"
          @click="logout"
        >
          Sair
        </Button>
      </div>
    </div>

    <div
      class="flex-1 md:bg-surface md:border md:border-border md:p-6 rounded-2xl flex flex-col w-full max-w-desktop gap-5"
    >
      <template v-if="workoutStore.isLoading">
        <SelectWorkoutSkeleton
          v-for="i in 3"
          :key="i"
        />
      </template>

      <template v-else-if="workoutStore.error">
        <EmptyState
          title="Erro ao carregar treinos"
          :description="workoutStore.error"
          actionLabel="Tentar novamente"
          testId="student-workouts-error"
          @action="loadWorkouts"
        />
      </template>

      <template v-else-if="workoutStore.workouts.length > 0">
        <SelectWorkout
          v-for="workout in workoutStore.workouts"
          :key="workout.id"
          :workoutName="workout.name"
          :monthsTrained="workout.monthsSinceAssigned"
          :link="`/${userName}/${workout.id}`"
          :isCurrent="workout.id === nextWorkoutId"
          :isDone="completedWorkoutIdSet.has(workout.id)"
        />
      </template>

      <EmptyState
        v-else
        title="Nenhum treino encontrado"
        description="Você ainda não possui treinos atribuídos pelo seu personal."
        testId="student-workouts-empty"
      />
    </div>

    <span
      data-testId="student-workouts-count"
      class="text-text-secondary text-lg"
    >
      Treinos: {{ workoutStore.workouts.length }}
    </span>
  </div>
</template>

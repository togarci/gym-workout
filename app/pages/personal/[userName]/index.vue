<script lang="ts" setup>
import { ref, shallowRef, computed, onMounted } from 'vue';
import { getPersonalTeam } from '~/services/personal';
import { useSearchFilter } from '~/composables/useSearchFilter';
import { getApiErrorMessage } from '~/utils/error';
import type { PersonalStudent } from '~/types/student';

definePageMeta({
  layout: 'personal',
});

const route = useRoute();
const router = useRouter();

const userName = computed(() => {
  const param = route.params.userName;
  return (Array.isArray(param) ? param[0] : param) || 'Personal';
});

const isLoading = ref(false);
const loadError = ref<string | null>(null);
const students = shallowRef<PersonalStudent[]>([]);

const {
  searchQuery,
  filteredItems: filteredStudents,
  clearSearch,
} = useSearchFilter(
  students,
  (student, query) =>
    student.name.toLowerCase().includes(query) ||
    student.userName.toLowerCase().includes(query) ||
    student.email.toLowerCase().includes(query)
);

const emptyDescription = computed(() => {
  const query = searchQuery.value.trim();
  return query
    ? `Não encontramos alunos correspondentes a "${query}".`
    : 'Você ainda não possui alunos vinculados ao seu perfil.';
});

function handleOpenCreateStudent() {
  router.push(`/personal/${userName.value}/student/new`);
}

function handleSelectStudent(student: PersonalStudent) {
  router.push(`/personal/${userName.value}/student/${student.userId}`);
}

async function fetchTeam() {
  isLoading.value = true;
  loadError.value = null;
  try {
    const response = await getPersonalTeam();
    students.value = (response.data || []).map((member) => {
      const workouts = (member.workouts || [])
        .filter((item) => Boolean(item.workout))
        .map((item) => ({
          id: item.workout!.id,
          workoutUserId: item.id,
          name: item.workout!.name,
          description: item.workout!.description,
          assignedAt: item.assignedAt,
        }));

      return {
        id: member.id,
        userId: member.user.id,
        name: member.name || member.user.userName,
        userName: member.user.userName,
        email: member.user.email,
        workoutsCount: member.workouts?.length ?? 0,
        lastWorkout: workouts[0]?.name,
        workouts,
      };
    });
  } catch (err: unknown) {
    console.error('Error fetching personal team:', err);
    loadError.value = getApiErrorMessage(err, 'Não foi possível carregar os alunos.');
    students.value = [];
  } finally {
    isLoading.value = false;
  }
}

onMounted(async () => {
  await fetchTeam();
});
</script>

<template>
  <div class="flex flex-col w-full gap-6">
    <PageHeader
      v-model="searchQuery"
      :title="`Olá, ${userName} 🏋️‍♂️`"
      subtitle="Gerencie os alunos e acompanhe os treinos vinculados ao seu perfil."
      :count="students.length"
      countLabel="Alunos"
      searchName="buscar-aluno"
      searchLabel="Buscar aluno"
      searchPlaceholder="Digite o nome, usuário ou e-mail do aluno..."
    >
      <template #actions>
        <button
          type="button"
          aria-label="Novo aluno"
          data-testId="new-student-button"
          class="rounded-full flex gap-1 items-center cursor-pointer bg-primary hover:bg-primary-hover glass-primary-sheen transition-all duration-200 ease-[var(--ease-spring)] active:scale-95 px-4 py-3 text-background font-bold text-lg"
          @click="handleOpenCreateStudent"
        >
          + <UsersSVG className="size-5 fill-background" />
        </button>
      </template>
    </PageHeader>

    <ListSection
      title="Alunos"
      :items="filteredStudents"
      :totalCount="students.length"
      itemLabel="alunos"
      :isLoading="isLoading"
      emptyTitle="Nenhum aluno encontrado"
      :emptyDescription="emptyDescription"
      :emptyActionLabel="searchQuery.trim() ? 'Limpar busca' : undefined"
      counterTestId="students-counter"
      loadingTestId="students-loading-state"
      listTestId="students-list"
      emptyTestId="students-empty-state"
      emptyActionTestId="clear-search-button"
      @clear-search="clearSearch"
    >
      <template #default="{ item }">
        <StudentCard
          :student="item"
          @select="handleSelectStudent"
        />
      </template>
    </ListSection>
  </div>
</template>

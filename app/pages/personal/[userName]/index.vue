<script lang="ts" setup>
import { ref, shallowRef, computed, onMounted } from 'vue';
import { getPersonalTeam } from '~/services/personal';
import { useSearchFilter } from '~/composables/useSearchFilter';
import { getApiErrorMessage } from '~/utils/error';
import type {
  PersonalStudentMock,
  PersonalStudentWorkoutItem,
} from '~/types/student';

definePageMeta({
  layout: 'personal',
});

const route = useRoute();

const userName = computed(() => {
  const param = route.params.userName;
  return (Array.isArray(param) ? param[0] : param) || 'Personal';
});

const isLoading = ref(false);
const loadError = ref<string | null>(null);
const students = shallowRef<PersonalStudentMock[]>([]);
const isStudentModalOpen = ref(false);
const isNewStudentModalOpen = ref(false);
const selectedStudent = ref<PersonalStudentMock | null>(null);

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

function handleStudentCreated(newStudent: PersonalStudentMock) {
  students.value = [newStudent, ...students.value];
}

function handleSelectStudent(student: PersonalStudentMock) {
  selectedStudent.value = student;
  isStudentModalOpen.value = true;
}

function handleWorkoutDeleted(workoutUserId: number) {
  if (!selectedStudent.value) return;
  const targetStudentId = selectedStudent.value.id;

  students.value = students.value.map((student) => {
    if (student.id !== targetStudentId) return student;

    const updatedWorkouts = (student.workouts || []).filter(
      (workout) => (workout.workoutUserId ?? workout.id) !== workoutUserId
    );

    const updatedStudent: PersonalStudentMock = {
      ...student,
      workouts: updatedWorkouts,
      workoutsCount: updatedWorkouts.length,
      lastWorkout: updatedWorkouts[0]?.name,
    };

    selectedStudent.value = updatedStudent;
    return updatedStudent;
  });
}

function handleWorkoutsAssigned(newWorkouts: PersonalStudentWorkoutItem[]) {
  if (!selectedStudent.value || newWorkouts.length === 0) return;
  const targetStudentId = selectedStudent.value.id;

  students.value = students.value.map((student) => {
    if (student.id !== targetStudentId) return student;

    const updatedWorkouts = [...newWorkouts, ...(student.workouts || [])];

    const updatedStudent: PersonalStudentMock = {
      ...student,
      workouts: updatedWorkouts,
      workoutsCount: updatedWorkouts.length,
      lastWorkout: updatedWorkouts[0]?.name,
    };

    selectedStudent.value = updatedStudent;
    return updatedStudent;
  });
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
          data-testId="open-new-student-modal"
          class="rounded-2xl flex gap-0.5 items-center cursor-pointer bg-primary hover:bg-primary-hover transition-colors px-4 py-3 text-background font-bold text-xl"
          @click="isNewStudentModalOpen = true"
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

    <StudentDetailsModal
      v-model="isStudentModalOpen"
      :student="selectedStudent"
      @workout-deleted="handleWorkoutDeleted"
      @workouts-assigned="handleWorkoutsAssigned"
    />

    <NewStudentModal
      v-model="isNewStudentModalOpen"
      @created="handleStudentCreated"
    />
  </div>
</template>

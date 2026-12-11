<script lang="ts" setup>
import { ref, computed, onMounted } from 'vue';
import { getPersonalTeam } from '~/services/personal';
import type {
  PersonalStudentMock,
  PersonalStudentWorkoutItem,
} from '~/states/mockPersonalStudents';

definePageMeta({
  layout: 'personal',
});

const route = useRoute();

const userName = computed(() => {
  const param = route.params.userName;
  return (Array.isArray(param) ? param[0] : param) || 'Personal';
});

const searchQuery = ref('');
const isLoading = ref(false);
const students = ref<PersonalStudentMock[]>([]);
const isStudentModalOpen = ref(false);
const isNewStudentModalOpen = ref(false);
const selectedStudent = ref<PersonalStudentMock | null>(null);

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

const filteredStudents = computed(() => {
  const query = searchQuery.value.trim().toLowerCase();
  if (!query) {
    return students.value;
  }

  return students.value.filter(
    (student) =>
      student.name.toLowerCase().includes(query) ||
      student.userName.toLowerCase().includes(query) ||
      student.email.toLowerCase().includes(query)
  );
});

async function fetchTeam() {
  isLoading.value = true;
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
  } catch (err) {
    console.error('Error fetching personal team:', err);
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
    <PersonalHeader
      v-model="searchQuery"
      :userName="userName"
      :studentsCount="students.length"
      @addStudent="isNewStudentModalOpen = true"
    />

    <PersonalStudentsList
      :students="filteredStudents"
      :totalCount="students.length"
      :searchQuery="searchQuery"
      :isLoading="isLoading"
      @clearSearch="searchQuery = ''"
      @selectStudent="handleSelectStudent"
    />

    <StudentDetailsModal
      v-model="isStudentModalOpen"
      :student="selectedStudent"
      @workoutDeleted="handleWorkoutDeleted"
      @workoutsAssigned="handleWorkoutsAssigned"
    />

    <NewStudentModal
      v-model="isNewStudentModalOpen"
      @created="handleStudentCreated"
    />
  </div>
</template>

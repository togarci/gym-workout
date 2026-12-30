<script lang="ts" setup>
import { computed, onMounted } from 'vue';
import { useEditStudent } from '~/composables/useEditStudent';
import type { StudentFormSubmitPayload } from '~/types/student';

definePageMeta({
  layout: 'personal',
});

const route = useRoute();
const router = useRouter();

const userName = computed(() => {
  const param = route.params.userName;
  return (Array.isArray(param) ? param[0] : param) || '';
});

const studentsListPath = computed(() => `/personal/${userName.value}`);

const { isLoading, isSaving, availableWorkouts, loadWorkouts, createStudent } = useEditStudent();

function goBackToList() {
  router.push(studentsListPath.value);
}

async function handleCreateStudent(payload: StudentFormSubmitPayload) {
  const created = await createStudent(
    {
      name: payload.name,
      userName: payload.userName,
      email: payload.email,
      password: payload.password || '',
    },
    payload.workoutIds
  );

  if (created) {
    router.push(studentsListPath.value);
  }
}

onMounted(async () => {
  await loadWorkouts();
});
</script>

<template>
  <div class="flex flex-col w-full gap-6">
    <StudentPageHeader
      title="Novo Aluno"
      subtitle="Cadastre um novo aluno e vincule os treinos desejados."
      testId="new-student-header"
      @back="goBackToList"
    />

    <StudentFormSkeleton v-if="isLoading" />

    <StudentForm
      v-else
      mode="create"
      :availableWorkouts="availableWorkouts"
      :isSaving="isSaving"
      @submit="handleCreateStudent"
      @cancel="goBackToList"
    />
  </div>
</template>

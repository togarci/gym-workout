<script lang="ts" setup>
import { computed, onMounted, ref, watch } from 'vue';
import { useEditStudent } from '~/composables/useEditStudent';
import type { StudentDetail } from '~/services/user';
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

const studentId = computed(() => {
  const param = route.params.studentId;
  const raw = Array.isArray(param) ? param[0] : param;
  const parsed = Number(raw);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
});

const studentsListPath = computed(() => `/personal/${userName.value}`);

const studentDetail = ref<StudentDetail | null>(null);

const studentDisplayName = computed(
  () => studentDetail.value?.global?.name || studentDetail.value?.userName || null
);

const {
  isLoading,
  isSaving,
  isDeleting,
  loadError,
  availableWorkouts,
  resetLoadError,
  loadStudentData,
  saveStudent,
  removeStudent,
} = useEditStudent();

function goBackToList() {
  router.push(studentsListPath.value);
}

async function fetchStudentData(id: number) {
  const detail = await loadStudentData(id);
  studentDetail.value = detail;
}

async function syncStudent(id: number | null) {
  studentDetail.value = null;
  resetLoadError();

  if (!id) return;
  await fetchStudentData(id);
}

onMounted(async () => {
  await syncStudent(studentId.value);
});

watch(studentId, async (id) => {
  await syncStudent(id);
});

async function handleSaveStudent(payload: StudentFormSubmitPayload) {
  if (!studentId.value) return;

  const updated = await saveStudent(
    studentId.value,
    studentDetail.value?.global?.id ?? null,
    {
      name: payload.name,
      userName: payload.userName,
      email: payload.email,
    },
    payload.workoutDiff,
    payload.workoutIds
  );

  if (updated) {
    router.push(studentsListPath.value);
  }
}

async function handleDeleteStudent() {
  if (!studentId.value || isDeleting.value) return;

  const deleted = await removeStudent(studentId.value);
  if (deleted) {
    router.push(studentsListPath.value);
  }
}
</script>

<template>
  <div class="flex flex-col w-full gap-6">
    <StudentPageHeader
      title="Editar Aluno"
      :subtitle="studentDisplayName || 'Atualize as informações e os treinos do aluno.'"
      testId="edit-student-header"
      :showDelete="Boolean(studentDetail)"
      :studentName="studentDisplayName"
      :deleteDisabled="isDeleting || isSaving"
      @back="goBackToList"
      @delete="handleDeleteStudent"
    />

    <section
      v-if="!studentId"
      class="bg-surface border border-border rounded-2xl p-6 flex flex-col"
    >
      <EmptyState
        title="Aluno inválido"
        description="O identificador informado na URL não é válido."
        actionLabel="Voltar para alunos"
        testId="edit-student-invalid"
        actionTestId="back-to-students-button"
        @action="goBackToList"
      />
    </section>

    <StudentFormSkeleton v-else-if="isLoading || (!studentDetail && !loadError)" />

    <section
      v-else-if="loadError"
      class="bg-surface border border-border rounded-2xl p-6 flex flex-col"
    >
      <EmptyState
        :title="loadError"
        description="Verifique sua conexão ou tente carregar os dados novamente."
        testId="edit-student-error"
      >
        <template #action>
          <div class="flex flex-wrap items-center justify-center gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              data-testId="back-to-students-button"
              @click="goBackToList"
            >
              Voltar para alunos
            </Button>
            <Button
              type="button"
              size="sm"
              data-testId="retry-load-student-button"
              @click="studentId && fetchStudentData(studentId)"
            >
              Tentar novamente
            </Button>
          </div>
        </template>
      </EmptyState>
    </section>

    <StudentForm
      v-else-if="studentDetail"
      mode="edit"
      :initialStudent="studentDetail"
      :availableWorkouts="availableWorkouts"
      :isSaving="isSaving"
      :isDeleting="isDeleting"
      @submit="handleSaveStudent"
      @cancel="goBackToList"
    />
  </div>
</template>

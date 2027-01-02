<script lang="ts" setup>
import { computed, reactive, ref, watch } from 'vue';
import type { StudentDetail } from '~/services/user';
import type { WorkoutListItem } from '~/services/workout';
import type {
  PersonalStudentWorkoutItem,
  StudentFormMode,
  StudentFormSubmitPayload,
} from '~/types/student';
import {
  hasStudentFormErrors,
  validateCreateStudentForm,
  validateEditStudentForm,
  type NewStudentField,
  type NewStudentFormErrors,
  type NewStudentFormValues,
} from './schema';

const props = withDefaults(
  defineProps<{
    mode: StudentFormMode;
    initialStudent?: StudentDetail | null;
    availableWorkouts?: WorkoutListItem[];
    isSaving?: boolean;
    isDeleting?: boolean;
  }>(),
  {
    initialStudent: null,
    availableWorkouts: () => [],
    isSaving: false,
    isDeleting: false,
  }
);

const emits = defineEmits<{
  submit: [payload: StudentFormSubmitPayload];
  cancel: [];
}>();

const hasSubmitted = ref(false);
const assignedWorkouts = ref<PersonalStudentWorkoutItem[]>([]);
const initialWorkoutsMap = ref<Map<number, PersonalStudentWorkoutItem>>(new Map());
const initialWorkoutIds = ref<number[]>([]);

const form = reactive<NewStudentFormValues>({
  name: '',
  userName: '',
  email: '',
  password: '',
  confirmPassword: '',
});

const isEditMode = computed(() => props.mode === 'edit');

const submitButtonLabel = computed(() => {
  if (isEditMode.value) {
    return props.isSaving ? 'Salvando...' : 'Salvar alterações';
  }
  return props.isSaving ? 'Cadastrando...' : 'Cadastrar';
});

const validationErrors = computed<NewStudentFormErrors>(() => {
  if (isEditMode.value) {
    return validateEditStudentForm({
      name: form.name,
      userName: form.userName,
      email: form.email,
    });
  }
  return validateCreateStudentForm(form);
});

const hasValidationErrors = computed(() => hasStudentFormErrors(validationErrors.value));

const isSubmitDisabled = computed(() => {
  return props.isSaving || props.isDeleting || hasValidationErrors.value;
});

function getVisibleError(field: NewStudentField): string | undefined {
  if (hasSubmitted.value || form[field].length > 0) {
    return validationErrors.value[field];
  }
  return undefined;
}

function hydrateForm(detail: StudentDetail | null | undefined) {
  hasSubmitted.value = false;

  if (!detail) {
    form.name = '';
    form.userName = '';
    form.email = '';
    form.password = '';
    form.confirmPassword = '';
    assignedWorkouts.value = [];
    initialWorkoutsMap.value = new Map();
    initialWorkoutIds.value = [];
    return;
  }

  form.name = detail.global?.name || '';
  form.userName = detail.userName || '';
  form.email = detail.email || '';
  form.password = '';
  form.confirmPassword = '';

  const mappedWorkouts: PersonalStudentWorkoutItem[] = (detail.global?.workouts || [])
    .filter((item) => Boolean(item.workout))
    .map((item) => ({
      id: item.workout!.id,
      workoutUserId: item.id,
      sort: item.sort ?? 0,
      name: item.workout!.name,
      description: item.workout!.description,
      assignedAt: item.assignedAt,
    }))
    .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0));

  assignedWorkouts.value = mappedWorkouts;
  initialWorkoutsMap.value = new Map(mappedWorkouts.map((workout) => [workout.id, workout]));
  initialWorkoutIds.value = mappedWorkouts.map((workout) => workout.id);
}

watch(
  () => props.initialStudent,
  (detail) => {
    hydrateForm(detail);
  },
  { immediate: true }
);

function handleToggleWorkout(workout: WorkoutListItem) {
  const exists = assignedWorkouts.value.some((item) => item.id === workout.id);

  if (exists) {
    assignedWorkouts.value = assignedWorkouts.value.filter((item) => item.id !== workout.id);
    return;
  }

  const original = initialWorkoutsMap.value.get(workout.id);
  const nextItem: PersonalStudentWorkoutItem = original ?? {
    id: workout.id,
    name: workout.name,
    description: workout.description,
  };

  assignedWorkouts.value = [...assignedWorkouts.value, nextItem];
}

function handleRemoveWorkout(workoutId: number) {
  assignedWorkouts.value = assignedWorkouts.value.filter((item) => item.id !== workoutId);
}

function moveWorkout(index: number, direction: -1 | 1) {
  const targetIndex = index + direction;
  if (targetIndex < 0 || targetIndex >= assignedWorkouts.value.length) return;

  const updated = [...assignedWorkouts.value];
  const current = updated[index];
  const target = updated[targetIndex];
  if (!current || !target) return;

  updated[index] = target;
  updated[targetIndex] = current;
  assignedWorkouts.value = updated;
}

function submit() {
  hasSubmitted.value = true;
  if (isSubmitDisabled.value) return;

  const trimmedName = form.name.trim();
  const trimmedUserName = form.userName.trim();
  const trimmedEmail = form.email.trim();

  const currentWorkoutIds = assignedWorkouts.value.map((item) => item.id);
  const currentIdSet = new Set(currentWorkoutIds);

  const addedWorkoutIds = currentWorkoutIds.filter((id) => !initialWorkoutsMap.value.has(id));
  const removedWorkoutUserIds = Array.from(initialWorkoutsMap.value.values())
    .filter((item) => !currentIdSet.has(item.id) && item.workoutUserId !== undefined)
    .map((item) => item.workoutUserId!);
  const orderChanged =
    currentWorkoutIds.length !== initialWorkoutIds.value.length ||
    currentWorkoutIds.some((id, index) => id !== initialWorkoutIds.value[index]);

  emits('submit', {
    name: isEditMode.value ? trimmedName : trimmedName || undefined,
    userName: trimmedUserName,
    email: trimmedEmail,
    ...(isEditMode.value ? {} : { password: form.password }),
    workoutIds: currentWorkoutIds,
    workoutDiff: {
      addedWorkoutIds,
      removedWorkoutUserIds,
      orderChanged,
    },
  });
}
</script>

<template>
  <form
    data-testId="student-form"
    class="flex w-full flex-col gap-6"
    novalidate
    @submit.prevent="submit"
  >
    <section class="glass-surface rounded-[28px] px-4 py-5 sm:p-6 flex flex-col gap-4">
      <h2 class="text-lg font-semibold tracking-tight text-text-primary">Informações do Aluno</h2>

      <Input
        v-model="form.name"
        type="text"
        name="student-name"
        label="Nome"
        placeholder="Digite o nome do aluno"
        :error="getVisibleError('name')"
      />

      <Input
        v-model="form.userName"
        type="text"
        name="student-username"
        label="Nome de usuário"
        placeholder="ex: jNeto"
        :error="getVisibleError('userName')"
      />

      <Input
        v-model="form.email"
        type="email"
        name="student-email"
        label="E-mail"
        placeholder="Digite o e-mail do aluno"
        :error="getVisibleError('email')"
      />

      <template v-if="!isEditMode">
        <Input
          v-model="form.password"
          type="password"
          name="student-password"
          label="Senha"
          placeholder="Digite a senha"
          :error="getVisibleError('password')"
        />

        <Input
          v-model="form.confirmPassword"
          type="password"
          name="student-confirm-password"
          label="Confirmar senha"
          placeholder="Confirme a senha"
          :error="getVisibleError('confirmPassword')"
        />
      </template>
    </section>

    <StudentWorkoutsField
      :availableWorkouts="availableWorkouts"
      :assignedWorkouts="assignedWorkouts"
      :disabled="isSaving || isDeleting"
      @toggle-workout="handleToggleWorkout"
      @remove-workout="handleRemoveWorkout"
      @move-workout-up="moveWorkout($event, -1)"
      @move-workout-down="moveWorkout($event, 1)"
    />

    <div class="flex flex-col-reverse sm:flex-row sm:justify-end w-full gap-3">
      <Button
        type="button"
        variant="secondary"
        size="sm"
        data-testId="cancel-student-form-button"
        :disabled="isSaving || isDeleting"
        @click="emits('cancel')"
      >
        Cancelar
      </Button>
      <Button
        type="submit"
        size="sm"
        data-testId="submit-student-form-button"
        :disabled="isSubmitDisabled"
      >
        {{ submitButtonLabel }}
      </Button>
    </div>
  </form>
</template>

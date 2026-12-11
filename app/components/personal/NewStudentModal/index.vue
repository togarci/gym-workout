<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { ValidationError } from 'yup';
import { toast } from 'vue3-toastify';
import { createUser } from '~/services/user';
import type { PersonalStudentMock } from '~/states/mockPersonalStudents';
import newStudentFormSchema from './schema';

type NewStudentField = 'name' | 'userName' | 'email' | 'password' | 'confirmPassword';

const isOpen = defineModel<boolean>({ default: false });

const emits = defineEmits<{
  (e: 'created', student: PersonalStudentMock): void;
}>();

const isLoading = ref(false);

const form = reactive<Record<NewStudentField, string>>({
  name: '',
  userName: '',
  email: '',
  password: '',
  confirmPassword: '',
});

const validationErrors = computed<Partial<Record<NewStudentField, string>>>(() => {
  try {
    newStudentFormSchema.validateSync(form, { abortEarly: false });
    return {};
  } catch (error) {
    if (!(error instanceof ValidationError)) return {};

    return error.inner.reduce<Partial<Record<NewStudentField, string>>>((acc, item) => {
      const field = item.path as NewStudentField;
      if (field && !acc[field]) acc[field] = item.message;
      return acc;
    }, {});
  }
});

const visibleErrors = computed(() => {
  const result: Partial<Record<NewStudentField, string>> = {};
  (Object.keys(form) as NewStudentField[]).forEach((field) => {
    if (form[field].length > 0) result[field] = validationErrors.value[field];
  });
  return result;
});

const isSubmitDisabled = computed(() => {
  return Object.keys(validationErrors.value).length > 0 || isLoading.value;
});

function clearForm() {
  (Object.keys(form) as NewStudentField[]).forEach((field) => {
    form[field] = '';
  });
}

watch(isOpen, (open) => {
  if (!open) {
    clearForm();
  }
});

async function submit() {
  if (isSubmitDisabled.value) return;

  isLoading.value = true;
  try {
    const trimmedName = form.name.trim();
    const trimmedUserName = form.userName.trim();
    const trimmedEmail = form.email.trim();

    const createdUser = await createUser({
      name: trimmedName || undefined,
      userName: trimmedUserName,
      email: trimmedEmail,
      password: form.password,
    });

    const newStudent: PersonalStudentMock = {
      id: createdUser.global?.id ?? createdUser.id,
      name: createdUser.global?.name || trimmedName || createdUser.userName,
      userName: createdUser.userName,
      email: createdUser.email || trimmedEmail,
      workoutsCount: 0,
      lastWorkout: undefined,
      workouts: [],
    };

    toast.success('Aluno cadastrado com sucesso!');
    emits('created', newStudent);
    clearForm();
    isOpen.value = false;
  } catch (error: any) {
    const status = error?.response?.status ?? error?.statusCode;
    const message = error?.response?.data?.message || error?.data?.message || error?.message;

    toast.error(
      status === 409
        ? 'Já existe um usuário com este nome de usuário ou e-mail.'
        : message || 'Não foi possível cadastrar o aluno.'
    );
  } finally {
    isLoading.value = false;
  }
}
</script>

<template>
  <Modal
    v-model="isOpen"
    title="Novo Aluno"
  >
    <form
      data-testId="new-student-form"
      class="flex w-full flex-col gap-3 max-h-[75vh] overflow-y-auto px-1 pb-2"
      novalidate
      @submit.prevent="submit"
    >
      <Input
        v-model="form.name"
        type="text"
        name="student-name"
        label="Nome"
        placeholder="Digite o nome do aluno"
        :error="visibleErrors.name"
      />
      <Input
        v-model="form.userName"
        type="text"
        name="student-username"
        label="Nome de usuário"
        placeholder="ex: jNeto"
        :error="visibleErrors.userName"
      />
      <Input
        v-model="form.email"
        type="email"
        name="student-email"
        label="E-mail"
        placeholder="Digite o e-mail do aluno"
        :error="visibleErrors.email"
      />
      <Input
        v-model="form.password"
        type="password"
        name="student-password"
        label="Senha"
        placeholder="Digite a senha"
        :error="visibleErrors.password"
      />
      <Input
        v-model="form.confirmPassword"
        type="password"
        name="student-confirm-password"
        label="Confirmar senha"
        placeholder="Confirme a senha"
        :error="visibleErrors.confirmPassword"
      />

      <div class="flex w-full gap-2 pt-2">
        <Button
          type="button"
          variant="secondary"
          size="sm"
          isFull
          data-testId="cancel-new-student-button"
          @click="isOpen = false"
        >
          Cancelar
        </Button>
        <Button
          type="submit"
          size="sm"
          isFull
          data-testId="submit-new-student-button"
          :disabled="isSubmitDisabled"
        >
          {{ isLoading ? 'Cadastrando...' : 'Cadastrar' }}
        </Button>
      </div>
    </form>
  </Modal>
</template>

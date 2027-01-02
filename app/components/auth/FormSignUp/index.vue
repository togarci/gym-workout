<script lang="ts" setup>
import { computed, reactive, ref } from 'vue';
import { toast } from 'vue3-toastify';
import { registerUser } from '~/services/user';
import { getApiErrorMessage, getApiErrorStatus } from '~/utils/error';
import {
  hasSignUpFormErrors,
  validateSignUpForm,
  type SignUpField,
  type SignUpFormErrors,
  type SignUpFormValues,
} from './schema';

const router = useRouter();
const isLoading = ref<boolean>(false);

const form = reactive<SignUpFormValues>({
  name: '',
  userName: '',
  email: '',
  password: '',
  confirmPassword: '',
});

const validationErrors = computed(() => validateSignUpForm(form));

// Só exibe o erro de um campo depois que o usuário começou a preenchê-lo.
const visibleErrors = computed<SignUpFormErrors>(() => {
  const result: SignUpFormErrors = {};
  (Object.keys(form) as SignUpField[]).forEach((field) => {
    if (form[field].length > 0) result[field] = validationErrors.value[field];
  });
  return result;
});

const hasValidationErrors = computed(() => hasSignUpFormErrors(validationErrors.value));

const isSubmitDisabled = computed(() => {
  return hasValidationErrors.value || isLoading.value;
});

function clearForm() {
  (Object.keys(form) as SignUpField[]).forEach((field) => {
    form[field] = '';
  });
}

async function submitSignUp() {
  if (isSubmitDisabled.value) return;

  isLoading.value = true;
  try {
    await registerUser({
      name: form.name.trim() || undefined,
      userName: form.userName.trim(),
      email: form.email.trim(),
      password: form.password,
    });

    toast.success('Cadastro realizado com sucesso!');
    clearForm();
    router.push('/auth/signIn');
  } catch (error: unknown) {
    const status = getApiErrorStatus(error);
    toast.error(
      status === 409
        ? 'Já existe um usuário com este nome de usuário ou e-mail.'
        : getApiErrorMessage(error, 'Não foi possível realizar o cadastro.')
    );
  } finally {
    isLoading.value = false;
  }
}
</script>

<template>
  <form
    class="flex w-full max-w-desktop flex-col gap-4"
    novalidate
    @submit.prevent="submitSignUp"
  >
    <Input
      type="text"
      v-model="form.name"
      name="name"
      placeholder="Digite o seu nome"
      :error="visibleErrors.name"
    />
    <Input
      type="text"
      v-model="form.userName"
      name="userName"
      placeholder="Digite o nome de usuário"
      :error="visibleErrors.userName"
    />
    <Input
      type="email"
      v-model="form.email"
      name="email"
      placeholder="Digite o seu e-mail"
      :error="visibleErrors.email"
    />
    <Input
      type="password"
      v-model="form.password"
      name="password"
      placeholder="Digite a sua senha"
      :error="visibleErrors.password"
    />
    <Input
      type="password"
      v-model="form.confirmPassword"
      name="confirmPassword"
      placeholder="Confirme a sua senha"
      :error="visibleErrors.confirmPassword"
    />

    <NuxtLink
      class="w-full text-right text-sm font-medium text-text-secondary hover:text-primary transition-colors px-1"
      to="/auth/signIn"
    >
      Já tenho conta
    </NuxtLink>

    <Button
      type="submit"
      :disabled="isSubmitDisabled"
    >
      CADASTRAR
    </Button>
  </form>
</template>

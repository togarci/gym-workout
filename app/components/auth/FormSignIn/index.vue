<script lang="ts" setup>
import { computed, reactive, ref } from 'vue';
import { toast } from 'vue3-toastify';
import { loginUser } from '~/services/auth';
import { useUserStore } from '~/stores/user';
import { getApiErrorMessage } from '~/utils/error';
import {
  hasSignInFormErrors,
  validateSignInForm,
  type SignInField,
  type SignInFormErrors,
  type SignInFormValues,
} from './schema';

const router = useRouter();
const isPersonal = ref<boolean>(false);
const isLoading = ref<boolean>(false);
const userStore = useUserStore();

const form = reactive<SignInFormValues>({
  userName: '',
  password: '',
});

const validationErrors = computed(() => validateSignInForm(form));

const visibleErrors = computed<SignInFormErrors>(() => {
  const result: SignInFormErrors = {};
  (Object.keys(form) as SignInField[]).forEach((field) => {
    if (form[field].length > 0) result[field] = validationErrors.value[field];
  });
  return result;
});

const hasValidationErrors = computed(() => hasSignInFormErrors(validationErrors.value));

const isSubmitDisabled = computed(() => {
  return hasValidationErrors.value || isLoading.value;
});

function clearForm() {
  (Object.keys(form) as SignInField[]).forEach((field) => {
    form[field] = '';
  });
}

function goToSignUp() {
  router.push('/personal/auth/signUp');
}

async function submitSignIn() {
  if (isSubmitDisabled.value) return;

  isLoading.value = true;
  try {
    const response = await loginUser({
      userName: form.userName,
      password: form.password,
      personal: isPersonal.value,
    });

    if (response?.data) {
      userStore.setUser(response.data);

      const userNameCookie = useCookie<string | null>('userName');
      userNameCookie.value = response.data.userName;

      const isPersonalResponse = response.data.isPersonal;

      if (isPersonalResponse) {
        router.push(`/personal/${response.data.userName}`);
      } else {
        router.push(`/${response.data.userName}`);
      }
    }
  } catch (error: unknown) {
    toast.error(getApiErrorMessage(error, 'Usuário não encontrado'));
    clearForm();
  } finally {
    isLoading.value = false;
  }
}
</script>

<template>
  <div class="flex w-full max-w-desktop flex-col gap-4">
    <Input
      v-model="form.userName"
      type="text"
      name="userName"
      placeholder="Digite o nome de usuário"
      :error="visibleErrors.userName"
    />
    <Input
      v-model="form.password"
      type="password"
      name="password"
      placeholder="Digite a sua senha"
      :error="visibleErrors.password"
    />

    <label
      class="flex w-full items-center justify-between gap-3 px-4 py-3 rounded-2xl glass-well border border-border cursor-pointer select-none"
    >
      <span class="text-text-secondary text-sm font-medium">Sou Personal</span>
      <Switch v-model="isPersonal" />
    </label>

    <Button
      :disabled="isSubmitDisabled"
      @click="submitSignIn"
    >
      ENTRAR
    </Button>

    <Button
      v-if="isPersonal"
      variant="secondary"
      @click="goToSignUp"
    >
      CRIAR CONTA
    </Button>
  </div>
</template>

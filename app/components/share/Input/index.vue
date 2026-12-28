<script setup lang="ts">
import { ref, computed } from 'vue';

const { type = 'text', name } = defineProps<{
  label?: string;
  name?: string;
  placeholder?: string;
  error?: string | undefined;
  type?: HTMLInputElement['type'];
}>();

const model = defineModel<string | number | null>();

const fieldId = computed(() => name?.replaceAll(' ', '-'));
const showPassword = ref(false);

const inputType = computed(() => {
  if (type === 'password') {
    return showPassword.value ? 'text' : 'password';
  }
  return type;
});
</script>

<template>
  <div class="flex flex-col w-full gap-2">
    <label
      class="font-semibold text-lg px-1 text-text-primary"
      v-if="label"
      :for="fieldId"
      >{{ label }}</label
    >
    <div
      class="w-full flex bg-background gap-1.5 items-center rounded-2xl h-15 py-2 px-4 border-2 transition-colors focus-within:border-primary"
      :class="{ 'border-error focus-within:border-error': error, 'border-border': !error }"
    >
      <input
        :id="fieldId"
        :type="inputType"
        :name="name"
        v-model="model"
        data-testId="custom-text-input"
        :placeholder="placeholder"
        class="size-full bg-transparent text-text-primary placeholder:text-text-secondary/70 font-medium text-base"
      />
      <button
        v-if="type === 'password'"
        type="button"
        @click="showPassword = !showPassword"
        class="cursor-pointer focus:outline-none flex items-center justify-center"
        data-testId="toggle-password-visibility"
      >
        <CloseEye
          v-if="showPassword"
          className="size-6 fill-text-secondary hover:fill-text-primary transition-colors"
        />
        <EyeSVG
          v-else
          className="size-6 fill-text-secondary hover:fill-text-primary transition-colors"
        />
      </button>
    </div>

    <span class="text-error text-xs font-semibold">{{ error }}</span>
  </div>
</template>

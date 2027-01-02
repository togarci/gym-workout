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
  <div class="flex flex-col w-full gap-1.5">
    <label
      class="font-medium text-sm tracking-tight px-1 text-text-secondary"
      v-if="label"
      :for="fieldId"
      >{{ label }}</label
    >
    <div
      class="w-full flex glass-well gap-2 items-center rounded-2xl h-14 py-2 px-4 border transition-all duration-200 focus-within:border-primary focus-within:ring-2 focus-within:ring-primary/20"
      :class="{
        'border-error focus-within:border-error focus-within:ring-error/20': error,
        'border-border': !error,
      }"
    >
      <input
        :id="fieldId"
        :type="inputType"
        :name="name"
        v-model="model"
        data-testId="custom-text-input"
        :placeholder="placeholder"
        class="size-full bg-transparent text-text-primary placeholder:text-text-secondary/65 font-medium text-base outline-none focus:outline-none focus-visible:outline-none"
      />
      <button
        v-if="type === 'password'"
        type="button"
        @click="showPassword = !showPassword"
        class="cursor-pointer p-1.5 -mr-1 rounded-full hover:bg-surface-elevated focus-visible:outline-none flex items-center justify-center transition-colors"
        data-testId="toggle-password-visibility"
      >
        <CloseEye
          v-if="showPassword"
          className="size-5 fill-text-secondary hover:fill-text-primary transition-colors"
        />
        <EyeSVG
          v-else
          className="size-5 fill-text-secondary hover:fill-text-primary transition-colors"
        />
      </button>
    </div>

    <span
      v-if="error"
      class="text-error text-xs font-medium px-1"
      >{{ error }}</span
    >
  </div>
</template>

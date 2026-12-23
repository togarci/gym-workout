<script setup lang="ts">
import { ref, computed, nextTick, watch, onMounted, onBeforeUnmount } from 'vue';

export type SelectOption = {
  label: string;
  value: string | number;
  disabled?: boolean;
};

const props = withDefaults(
  defineProps<{
    label?: string;
    name?: string;
    placeholder?: string;
    error?: string | undefined;
    disabled?: boolean;
    searchable?: boolean;
    searchPlaceholder?: string;
    options: SelectOption[];
  }>(),
  {
    searchable: false,
    searchPlaceholder: 'Buscar...',
  }
);

const model = defineModel<string | number | null>();

const isOpen = ref(false);
const searchQuery = ref('');
const containerRef = ref<HTMLElement | null>(null);
const searchInputRef = ref<HTMLInputElement | null>(null);

const selectedOption = computed(() => props.options.find((option) => option.value === model.value));

function normalizeText(value: string) {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

const filteredOptions = computed(() => {
  if (!props.searchable) return props.options;
  const query = normalizeText(searchQuery.value.trim());
  if (!query) return props.options;
  return props.options.filter((option) => normalizeText(option.label).includes(query));
});

watch(isOpen, async (open) => {
  if (open && props.searchable) {
    await nextTick();
    searchInputRef.value?.focus();
  } else {
    searchQuery.value = '';
  }
});

function handleOpenOptions() {
  if (props.disabled) return;
  isOpen.value = !isOpen.value;
}

function selectOption(option: SelectOption) {
  if (option.disabled) return;
  model.value = option.value;
  isOpen.value = false;
}

function handleClickOutside(event: MouseEvent) {
  if (containerRef.value && !containerRef.value.contains(event.target as Node)) isOpen.value = false;
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') isOpen.value = false;
}

onMounted(() => document.addEventListener('click', handleClickOutside));
onBeforeUnmount(() => document.removeEventListener('click', handleClickOutside));
</script>

<template>
  <div
    ref="containerRef"
    class="flex flex-col w-full gap-2 relative"
    @keydown="handleKeydown"
  >
    <label
      v-if="label"
      class="font-semibold text-lg px-1 text-text-primary"
      :for="name?.replaceAll(' ', '-')"
      >{{ label }}</label
    >

    <button
      :id="name?.replaceAll(' ', '-')"
      type="button"
      role="combobox"
      aria-haspopup="listbox"
      :aria-expanded="isOpen"
      :disabled="disabled"
      data-testId="custom-select-trigger"
      class="w-full flex bg-background gap-1.5 items-center justify-between rounded-2xl h-15 py-2 px-4 border-2 transition-colors text-left font-medium text-base disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
      :class="{
        'border-error': error,
        'border-primary': !error && isOpen,
        'border-border': !error && !isOpen,
      }"
      @click="handleOpenOptions"
    >
      <input
        v-if="isOpen && searchable"
        ref="searchInputRef"
        v-model="searchQuery"
        type="text"
        data-testId="custom-select-search"
        :placeholder="searchPlaceholder"
        class="w-full min-w-0 bg-transparent text-text-primary placeholder:text-text-secondary/70 focus:outline-none text-base font-medium"
        @click.stop
        @keydown.space.stop
      />
      <span
        v-else
        class="truncate"
        :class="selectedOption ? 'text-text-primary' : 'text-text-secondary/70'"
        data-testId="custom-select-value"
      >
        {{ selectedOption?.label ?? placeholder }}
      </span>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 -960 960 960"
        class="size-6 shrink-0 fill-text-secondary transition-transform duration-200"
        :class="{ 'rotate-180': isOpen }"
      >
        <path d="M480-345 240-585l56-56 184 184 184-184 56 56z" />
      </svg>
    </button>

    <ul
      v-if="isOpen"
      role="listbox"
      data-testId="custom-select-options"
      class="absolute top-full left-0 right-0 mt-2 z-40 max-h-60 overflow-y-auto rounded-2xl bg-surface border border-border shadow-custom p-1"
    >
      <li
        v-for="option in filteredOptions"
        :key="option.value"
        role="option"
        data-testId="custom-select-option"
        :aria-selected="option.value === model"
        class="px-4 py-3 rounded-xl text-base font-medium transition-colors"
        :class="{
          'bg-primary/10 text-primary': option.value === model,
          'text-text-primary hover:bg-surface-elevated cursor-pointer': option.value !== model && !option.disabled,
          'text-text-secondary/50 cursor-not-allowed': option.disabled,
        }"
        @click="selectOption(option)"
      >
        {{ option.label }}
      </li>
      <SelectEmptyState
        v-if="filteredOptions.length === 0"
        :message="searchQuery.trim() ? 'Nenhum resultado encontrado' : 'Nenhuma opção disponível'"
      />
    </ul>

    <span class="text-error text-xs font-semibold">{{ error }}</span>
  </div>
</template>

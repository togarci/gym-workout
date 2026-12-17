<script lang="ts" setup>
withDefaults(
  defineProps<{
    title: string;
    subtitle?: string;
    count?: number;
    countLabel?: string;
    showSearch?: boolean;
    searchName?: string;
    searchLabel?: string;
    searchPlaceholder?: string;
  }>(),
  {
    showSearch: true,
    searchName: 'buscar',
    searchPlaceholder: 'Buscar...',
  }
);

const searchQuery = defineModel<string>({ default: '' });
</script>

<template>
  <section
    data-testId="page-header"
    class="bg-surface p-6 rounded-2xl shadow-custom border border-border flex flex-col gap-5"
  >
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div class="flex flex-col gap-1 min-w-0">
        <h1 class="text-text-primary font-semibold text-3xl text-wrap line-clamp-1">
          {{ title }}
        </h1>
        <p
          v-if="subtitle"
          class="text-text-secondary text-base"
        >
          {{ subtitle }}
        </p>
      </div>

      <div
        v-if="$slots.actions || $slots.badge || (count !== undefined && countLabel)"
        class="flex items-center gap-2 shrink-0"
      >
        <slot name="actions" />

        <slot name="badge">
          <div
            v-if="count !== undefined && countLabel"
            data-testId="page-header-count"
            class="bg-surface-elevated border border-border px-4 py-2.5 rounded-2xl flex flex-col items-center"
          >
            <span class="text-secondary font-bold text-lg">{{ count }}</span>
            <span class="text-text-secondary text-xs font-semibold">{{ countLabel }}</span>
          </div>
        </slot>
      </div>
    </div>

    <div
      v-if="showSearch || $slots.filters"
      class="flex flex-col gap-3"
    >
      <Input
        v-if="showSearch"
        v-model="searchQuery"
        :name="searchName"
        :label="searchLabel"
        :placeholder="searchPlaceholder"
      />

      <slot name="filters" />
    </div>
  </section>
</template>

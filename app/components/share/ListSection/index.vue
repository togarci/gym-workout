<script lang="ts" setup generic="T">
import { computed } from 'vue';

const props = withDefaults(
  defineProps<{
    title: string;
    items: T[];
    totalCount?: number;
    itemLabel?: string;
    isLoading?: boolean;
    skeletonCount?: number;
    gridClass?: string;
    emptyTitle?: string;
    emptyDescription?: string;
    emptyActionLabel?: string;
    keyField?: keyof T;
    counterTestId?: string;
    loadingTestId?: string;
    listTestId?: string;
    emptyTestId?: string;
    emptyActionTestId?: string;
  }>(),
  {
    itemLabel: 'itens',
    isLoading: false,
    skeletonCount: 4,
    gridClass: 'grid grid-cols-1 sm:grid-cols-2 gap-5',
    emptyTitle: 'Nenhum item encontrado',
    counterTestId: 'list-counter',
    loadingTestId: 'list-loading-state',
    listTestId: 'list-items',
    emptyTestId: 'empty-state',
    emptyActionTestId: 'empty-state-action',
  }
);

const emits = defineEmits<{
  (e: 'clearSearch'): void;
}>();

const resolvedTotalCount = computed(() => props.totalCount ?? props.items.length);

function getItemKey(item: T, index: number): string | number {
  if (props.keyField && item && typeof item === 'object') {
    const key = item[props.keyField];
    if (typeof key === 'string' || typeof key === 'number') {
      return key;
    }
  }
  if (item && typeof item === 'object' && 'id' in item) {
    const id = (item as Record<string, unknown>).id;
    if (typeof id === 'string' || typeof id === 'number') {
      return id;
    }
  }
  return index;
}
</script>

<template>
  <section class="glass-surface px-3.5 py-5 sm:p-6 rounded-[28px] flex-1 flex flex-col gap-5">
    <div class="flex flex-wrap items-center justify-between gap-2">
      <h2 class="text-text-primary font-semibold tracking-tight text-2xl">
        {{ title }}
      </h2>

      <div class="flex items-center gap-3">
        <slot name="header-extra" />

        <ListSectionCounterSkeleton v-if="isLoading" />
        <span
          v-else
          :data-testId="counterTestId"
          class="glass-pill rounded-full px-3 py-1 text-text-secondary text-xs font-medium tabular-nums"
        >
          Exibindo {{ items.length }} de {{ resolvedTotalCount }} {{ itemLabel }}
        </span>
      </div>
    </div>

    <div
      v-if="isLoading"
      :data-testId="loadingTestId"
      :class="gridClass"
    >
      <template
        v-for="i in skeletonCount"
        :key="i"
      >
        <slot name="skeleton">
          <EntityCardSkeleton />
        </slot>
      </template>
    </div>

    <template v-else-if="items.length > 0">
      <div
        :data-testId="listTestId"
        :class="gridClass"
      >
        <template
          v-for="(item, index) in items"
          :key="getItemKey(item, index)"
        >
          <slot
            :item="item"
            :index="index"
          />
        </template>
      </div>

      <slot name="footer" />
    </template>

    <slot
      v-else
      name="empty"
    >
      <EmptyState
        :title="emptyTitle"
        :description="emptyDescription"
        :actionLabel="emptyActionLabel"
        :testId="emptyTestId"
        :actionTestId="emptyActionTestId"
        @action="emits('clearSearch')"
      />
    </slot>
  </section>
</template>

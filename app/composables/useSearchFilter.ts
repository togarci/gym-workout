import { ref, computed, type MaybeRefOrGetter, toValue } from 'vue';

export function useSearchFilter<T>(
  items: MaybeRefOrGetter<T[]>,
  matcher: (item: T, normalizedQuery: string) => boolean
) {
  const searchQuery = ref('');

  const filteredItems = computed(() => {
    const source = toValue(items);
    const query = searchQuery.value.trim().toLowerCase();
    if (!query) return source;
    return source.filter((item) => matcher(item, query));
  });

  function clearSearch() {
    searchQuery.value = '';
  }

  return {
    searchQuery,
    filteredItems,
    clearSearch,
  };
}

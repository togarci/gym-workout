import { describe, it, expect } from 'vitest';
import { ref } from 'vue';
import { useSearchFilter } from './useSearchFilter';

describe('useSearchFilter', () => {
  const mockItems = ref([
    { id: 1, name: 'Lucas Mendes', email: 'lucas@email.com' },
    { id: 2, name: 'Mariana Costa', email: 'mariana@email.com' },
  ]);

  it('deve retornar todos os itens quando a busca estiver vazia', () => {
    const { filteredItems } = useSearchFilter(mockItems, (item, query) =>
      item.name.toLowerCase().includes(query)
    );

    expect(filteredItems.value).toHaveLength(2);
  });

  it('deve filtrar itens ignorando maiúsculas/minúsculas e espaços extras', () => {
    const { searchQuery, filteredItems } = useSearchFilter(
      mockItems,
      (item, query) =>
        item.name.toLowerCase().includes(query) || item.email.toLowerCase().includes(query)
    );

    searchQuery.value = '  MARIANA  ';
    expect(filteredItems.value).toHaveLength(1);
    expect(filteredItems.value[0]?.name).toBe('Mariana Costa');
  });

  it('deve limpar a busca ao chamar clearSearch', () => {
    const { searchQuery, filteredItems, clearSearch } = useSearchFilter(mockItems, (item, query) =>
      item.name.toLowerCase().includes(query)
    );

    searchQuery.value = 'inexistente';
    expect(filteredItems.value).toHaveLength(0);

    clearSearch();
    expect(searchQuery.value).toBe('');
    expect(filteredItems.value).toHaveLength(2);
  });
});

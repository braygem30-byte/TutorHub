
import { create } from 'zustand';

type FilterState = {
  search: string;
  selectedCategory: string;
  setSearch: (search: string) => void;
  setSelectedCategory: (category: string) => void;
  clearFilters: () => void;
};

export const useFilterStore = create<FilterState>((set) => ({
  search: '',
  selectedCategory: 'All',

  setSearch: (search) => set({ search }),

  setSelectedCategory: (selectedCategory) =>
    set({ selectedCategory }),

  clearFilters: () =>
    set({
      search: '',
      selectedCategory: 'All',
    }),
}));
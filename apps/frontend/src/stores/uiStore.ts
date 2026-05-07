import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type Theme = 'light' | 'dark' | 'system';

interface UiState {
  theme: Theme;
  isSearchOpen: boolean;
  searchQuery: string;
  isNewCardModalOpen: boolean;
  newCardColumnId: string | null;
  activeUsers: number;
}

interface UiActions {
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  setSearchQuery: (query: string) => void;
  openNewCardModal: (columnId?: string) => void;
  closeNewCardModal: () => void;
  setActiveUsers: (count: number) => void;
}

type UiStore = UiState & UiActions;

const applyTheme = (theme: Theme) => {
  const root = document.documentElement;
  root.classList.remove('light', 'dark');

  if (theme === 'system') {
    const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    root.classList.add(systemDark ? 'dark' : 'light');
  } else {
    root.classList.add(theme);
  }
};

export const useUiStore = create<UiStore>()(
  persist(
    (set, get) => ({
      theme: 'system',
      isSearchOpen: false,
      searchQuery: '',
      isNewCardModalOpen: false,
      newCardColumnId: null,
      activeUsers: 1, // Start with 1 (current user)

      setTheme: (theme) => {
        applyTheme(theme);
        set({ theme });
      },

      toggleTheme: () => {
        const { theme } = get();
        const newTheme = theme === 'dark' ? 'light' : 'dark';
        applyTheme(newTheme);
        set({ theme: newTheme });
      },

      openSearch: () => {
        set({ isSearchOpen: true, searchQuery: '' });
      },

      closeSearch: () => {
        set({ isSearchOpen: false, searchQuery: '' });
      },

      setSearchQuery: (query) => {
        set({ searchQuery: query });
      },

      openNewCardModal: (columnId) => {
        set({ isNewCardModalOpen: true, newCardColumnId: columnId || null });
      },

      closeNewCardModal: () => {
        set({ isNewCardModalOpen: false, newCardColumnId: null });
      },

      setActiveUsers: (count) => {
        set({ activeUsers: count });
      },
    }),
    {
      name: 'kanban-ui-storage',
      partialize: (state) => ({ theme: state.theme }),
      onRehydrateStorage: () => (state) => {
        if (state?.theme) {
          applyTheme(state.theme);
        }
      },
    }
  )
);

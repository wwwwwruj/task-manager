import { createSlice } from '@reduxjs/toolkit';

const getInitialTheme = () => {
  try {
    const saved = localStorage.getItem('tm_theme');
    if (saved) return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  } catch (e) {
    return 'light';
  }
};

const getInitialViewMode = () => {
  try {
    const saved = localStorage.getItem('tm_view_mode');
    return saved || 'list';
  } catch (e) {
    return 'list';
  }
};

const initialFilters = {
  search: "",
  project: "",
  status: "",
  priority: "",
  assigneeId: "",
  dateFilter: "all", // "все" | "сегодня" | "неделя" | "просрочено"
};

const initialState = {
  theme: getInitialTheme(),
  viewMode: getInitialViewMode(),
  filters: initialFilters,
  sortBy: "createdAt", // 'Созданный' | 'Обновленный' | 'Истекший срок'
  sortOrder: "desc",
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleTheme: (state) => {
      state.theme = state.theme === 'light' ? 'dark' : 'light';
      localStorage.setItem('tm_theme', state.theme);
    },
    setViewMode: (state, action) => {
      state.viewMode = action.payload;
      localStorage.setItem('tm_view_mode', action.payload);
    },
    setFilter: (state, action) => {
      const { key, value } = action.payload;
      state.filters[key] = value;
    },
    clearFilters: (state) => {
      state.filters = initialFilters;
    },
    setSorting: (state, action) => {
      const { sortBy, sortOrder } = action.payload;
      if (sortBy) state.sortBy = sortBy;
      if (sortOrder) state.sortOrder = sortOrder;
    }
  }
});

export const { toggleTheme, setViewMode, setFilter, clearFilters, setSorting } = uiSlice.actions;
export default uiSlice.reducer;

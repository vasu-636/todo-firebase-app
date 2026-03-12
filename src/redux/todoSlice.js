import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  todos: [],
  loading: false,
  error: null,
};

const todoSlice = createSlice({
  name: 'todos',
  initialState,
  reducers: {
    // Set todos from Firestore
    setTodos: (state, action) => {
      state.todos = action.payload;
    },

    // Add a new todo
    addTodo: (state, action) => {
      state.todos.push(action.payload);
    },

    // Update a todo (e.g., toggle completed status)
    updateTodo: (state, action) => {
      const { id, ...updates } = action.payload;
      const todo = state.todos.find((t) => t.id === id);
      if (todo) {
        Object.assign(todo, updates);
      }
    },

    // Delete a todo
    deleteTodo: (state, action) => {
      state.todos = state.todos.filter((t) => t.id !== action.payload);
    },

    // Set loading state
    setLoading: (state, action) => {
      state.loading = action.payload;
    },

    // Set error state
    setError: (state, action) => {
      state.error = action.payload;
    },

    // Clear all todos
    clearTodos: (state) => {
      state.todos = [];
    },
  },
});

export const { setTodos, addTodo, updateTodo, deleteTodo, setLoading, setError, clearTodos } =
  todoSlice.actions;

export default todoSlice.reducer;

import { configureStore } from '@reduxjs/toolkit';
import todoReducer from '../redux/todoSlice';

// Configure Redux store with todoSlice
export const store = configureStore({
  reducer: {
    todos: todoReducer,
  },
});

export default store;

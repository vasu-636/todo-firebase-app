import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { updateTodo, deleteTodo } from '../redux/todoSlice';
import { doc, updateDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase/firebaseConfig';

/**
 * TodoItem Component
 * Displays individual todo item with toggle and delete functionality
 */
const TodoItem = ({ todo, userId }) => {
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const dispatch = useDispatch();

  /**
   * Handle toggling todo completed status
   */
  const handleToggle = async () => {
    if (!userId) return;

    setUpdating(true);

    try {
      const todoRef = doc(db, 'users', userId, 'todos', todo.id);
      // Update completed status in Firestore
      await updateDoc(todoRef, {
        completed: !todo.completed,
      });

      // Update Redux store
      dispatch(
        updateTodo({
          id: todo.id,
          completed: !todo.completed,
        })
      );
    } catch (err) {
      console.error('Error updating todo:', err);
      alert('Failed to update todo');
    } finally {
      setUpdating(false);
    }
  };

  /**
   * Handle deleting todo
   */
  const handleDelete = async () => {
    if (!userId) return;

    if (!window.confirm('Are you sure you want to delete this task?')) {
      return;
    }

    setDeleting(true);

    try {
      const todoRef = doc(db, 'users', userId, 'todos', todo.id);
      // Delete todo from Firestore
      await deleteDoc(todoRef);

      // Update Redux store
      dispatch(deleteTodo(todo.id));
    } catch (err) {
      console.error('Error deleting todo:', err);
      alert('Failed to delete todo');
    } finally {
      setDeleting(false);
    }
  };

  // Format creation date
  const createdAt = todo.createdAt?.toDate?.() || new Date(todo.createdAt);
  const formattedDate = createdAt.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });

  // Get time since creation
  const now = new Date();
  const diff = now - createdAt;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  let timeAgo = 'Just now';
  if (minutes > 0 && minutes < 60) timeAgo = `${minutes}m ago`;
  else if (hours > 0 && hours < 24) timeAgo = `${hours}h ago`;
  else if (days > 0) timeAgo = `${days}d ago`;

  return (
    <div
      className="bg-white/95 backdrop-blur-md rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02] border border-white/20 overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="p-4 flex items-center gap-4">
        {/* Checkbox to toggle completion */}
        <button
          onClick={handleToggle}
          disabled={updating}
          className={`flex-shrink-0 w-7 h-7 rounded-full border-2 flex items-center justify-center transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed ${
            todo.completed
              ? 'bg-gradient-to-br from-green-400 to-emerald-500 border-green-400 shadow-lg shadow-green-400/30'
              : 'border-gray-300 hover:border-indigo-500 hover:shadow-lg hover:shadow-indigo-500/20 bg-white'
          }`}
        >
          {todo.completed && (
            <svg className="w-5 h-5 text-white animate-pulse" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                clipRule="evenodd"
              />
            </svg>
          )}
        </button>

        {/* Todo text and date */}
        <div className="flex-1 min-w-0">
          <p
            className={`break-words font-semibold text-base transition-all duration-200 ${
              todo.completed
                ? 'text-gray-400 line-through'
                : 'text-gray-800'
            }`}
          >
            {todo.text}
          </p>
          <div className="flex items-center gap-2 mt-2">
            <svg className="w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
            </svg>
            <p className="text-xs text-gray-500 font-medium">{timeAgo}</p>
            <span className="text-gray-300">•</span>
            <p className="text-xs text-gray-500">{formattedDate}</p>
          </div>
        </div>

        {/* Status badge */}
        {todo.completed && (
          <div className="px-3 py-1 bg-gradient-to-r from-green-100 to-emerald-100 text-green-700 text-xs font-semibold rounded-full flex items-center gap-1.5 animate-fadeIn">
            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
            </svg>
            Done
          </div>
        )}

        {/* Action buttons - show on hover */}
        <div className={`flex items-center gap-2 transition-all duration-200 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
          {/* Delete button */}
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="flex-shrink-0 p-2.5 text-red-500 hover:bg-red-50 rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transform hover:scale-110 active:scale-95"
            title="Delete task"
          >
            {deleting ? (
              <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                  clipRule="evenodd"
                />
              </svg>
            )}
          </button>
        </div>

        {/* Loading indicator */}
        {updating && (
          <div className="flex-shrink-0 p-2">
            <div className="animate-spin rounded-full h-5 w-5 border-t-2 border-b-2 border-indigo-500"></div>
          </div>
        )}
      </div>

      {/* Progress indicator for completed */}
      {todo.completed && (
        <div className="h-1 bg-gradient-to-r from-green-400 to-emerald-500"></div>
      )}
    </div>
  );
};

export default TodoItem;

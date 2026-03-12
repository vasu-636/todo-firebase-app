import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase/firebaseConfig';
import { signOut } from 'firebase/auth';
import {
  collection,
  addDoc,
  query,
  where,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { setTodos, setLoading, setError } from '../redux/todoSlice';
import TodoItem from '../components/TodoItem';

/**
 * Dashboard Page Component
 * Main todo management interface for authenticated users
 */
const Dashboard = () => {
  const [todoText, setTodoText] = useState('');
  const [addingTodo, setAddingTodo] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Get todos and loading state from Redux store
  const todos = useSelector((state) => state.todos.todos);
  const loading = useSelector((state) => state.todos.loading);
  const error = useSelector((state) => state.todos.error);

  // Get current user
  const user = auth.currentUser;
  const userId = user?.uid;

  /**
   * Load todos from Firestore when component mounts
   */
  useEffect(() => {
    if (!userId) return;

    dispatch(setLoading(true));

    try {
      // Create query to get todos for current user
      const q = query(collection(db, 'users', userId, 'todos'));

      // Subscribe to real-time updates
      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const todosData = [];
        querySnapshot.forEach((doc) => {
          todosData.push({
            id: doc.id,
            ...doc.data(),
          });
        });

        // Sort by creation date (newest first)
        todosData.sort((a, b) => {
          const dateA = a.createdAt?.toDate?.() || new Date(a.createdAt);
          const dateB = b.createdAt?.toDate?.() || new Date(b.createdAt);
          return dateB - dateA;
        });

        // Update Redux store with todos
        dispatch(setTodos(todosData));
        dispatch(setLoading(false));
      });

      return () => unsubscribe();
    } catch (err) {
      console.error('Error fetching todos:', err);
      dispatch(setError(err.message));
      dispatch(setLoading(false));
    }
  }, [userId, dispatch]);

  /**
   * Handle adding a new todo
   */
  const handleAddTodo = async (e) => {
    e.preventDefault();

    if (!todoText.trim()) {
      alert('Please enter a todo');
      return;
    }

    if (!userId) {
      alert('User not authenticated');
      return;
    }

    setAddingTodo(true);

    try {
      // Add new todo to Firestore
      await addDoc(collection(db, 'users', userId, 'todos'), {
        text: todoText,
        completed: false,
        createdAt: serverTimestamp(),
      });

      // Clear input field
      setTodoText('');
    } catch (err) {
      console.error('Error adding todo:', err);
      alert('Failed to add todo');
    } finally {
      setAddingTodo(false);
    }
  };

  /**
   * Handle user logout
   */
  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (err) {
      console.error('Error logging out:', err);
    }
  };

  // Calculate stats
  const totalTodos = todos.length;
  const completedTodos = todos.filter((t) => t.completed).length;
  const incompleteTodos = totalTodos - completedTodos;
  const completionPercentage = totalTodos === 0 ? 0 : Math.round((completedTodos / totalTodos) * 100);

  // Filter todos by search query
  const filteredTodos = todos.filter((todo) =>
    todo.text.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      {/* Animated background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 -right-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse"></div>
        <div className="absolute bottom-0 -left-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse delay-2000"></div>
      </div>

      {/* Main content */}
      <div className="relative py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          {/* Header with user info and logout */}
          <div className="mb-8">
            <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-xl p-6 border border-white/20">
              <div className="flex justify-between items-center">
                <div className="flex items-center gap-4">
                  {/* Avatar */}
                  <div className="w-14 h-14 bg-gradient-to-br from-indigo-600 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                    <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <div>
                    <h1 className="text-3xl font-bold text-gray-800">My Tasks</h1>
                    <p className="text-sm text-gray-600 mt-1">{user?.email}</p>
                  </div>
                </div>
                <button
                  onClick={handleLogout}
                  className="px-6 py-2 bg-gradient-to-r from-red-500 to-pink-500 text-white rounded-lg hover:from-red-600 hover:to-pink-600 font-semibold transition duration-200 shadow-lg transform hover:scale-105 active:scale-95 flex items-center gap-2"
                >
                  <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" />
                  </svg>
                  Logout
                </button>
              </div>
            </div>
          </div>

          {/* Progress bar */}
          {totalTodos > 0 && (
            <div className="mb-8 bg-white/95 backdrop-blur-md rounded-2xl shadow-xl p-6 border border-white/20">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-lg font-semibold text-gray-800">Progress</h2>
                <span className="text-2xl font-bold text-indigo-600">{completionPercentage}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden shadow-inner">
                <div
                  className="bg-gradient-to-r from-indigo-500 to-purple-600 h-full rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${completionPercentage}%` }}
                ></div>
              </div>
              <p className="text-sm text-gray-600 mt-2">
                {completedTodos} of {totalTodos} tasks completed
              </p>
            </div>
          )}

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {/* Total todos stat */}
            <div className="bg-gradient-to-br from-blue-500/90 to-blue-600/90 backdrop-blur-md rounded-2xl shadow-xl p-6 border border-white/10 text-white transform hover:scale-105 transition-transform duration-300">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-100 text-sm font-medium">Total Tasks</p>
                  <p className="text-4xl font-bold mt-2">{totalTodos}</p>
                </div>
                <svg className="w-12 h-12 opacity-30" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9z" />
                  <path fillRule="evenodd" d="M4 5a2 2 0 012-2 1 1 0 000-2H6a6 6 0 100 12H4a1 1 0 100 2 2 2 0 01-2-2V5zm15 0a1 1 0 000 2h.01a1 1 0 100-2H19z" clipRule="evenodd" />
                </svg>
              </div>
            </div>

            {/* Completed stat */}
            <div className="bg-gradient-to-br from-green-500/90 to-emerald-600/90 backdrop-blur-md rounded-2xl shadow-xl p-6 border border-white/10 text-white transform hover:scale-105 transition-transform duration-300">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-green-100 text-sm font-medium">Completed</p>
                  <p className="text-4xl font-bold mt-2">{completedTodos}</p>
                </div>
                <svg className="w-12 h-12 opacity-30" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M6.707 6.707a1 1 0 010 1.414L5.414 9l1.293 1.293a1 1 0 01-1.414 1.414l-2-2a1 1 0 010-1.414l2-2a1 1 0 011.414 0zm7.586 0a1 1 0 011.414 0l2 2a1 1 0 010 1.414l-2 2a1 1 0 11-1.414-1.414L14.586 9l-1.293-1.293a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </div>
            </div>

            {/* Pending stat */}
            <div className="bg-gradient-to-br from-orange-500/90 to-red-600/90 backdrop-blur-md rounded-2xl shadow-xl p-6 border border-white/10 text-white transform hover:scale-105 transition-transform duration-300">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-orange-100 text-sm font-medium">Pending</p>
                  <p className="text-4xl font-bold mt-2">{incompleteTodos}</p>
                </div>
                <svg className="w-12 h-12 opacity-30" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                </svg>
              </div>
            </div>
          </div>

          {/* Error message */}
          {error && (
            <div className="mb-6 p-4 bg-red-500/90 backdrop-blur-md border-l-4 border-red-300 text-white rounded-lg shadow-xl animate-shake flex items-center gap-3">
              <svg className="w-6 h-6 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
              <span>{error}</span>
            </div>
          )}

          {/* Add todo form */}
          <div className="mb-8">
            <form onSubmit={handleAddTodo} className="bg-white/95 backdrop-blur-md rounded-2xl shadow-xl p-6 border border-white/20">
              <label className="block text-sm font-semibold text-gray-700 mb-3">Add New Task</label>
              <div className="flex gap-3">
                <div className="flex-1 relative">
                  <input
                    type="text"
                    value={todoText}
                    onChange={(e) => setTodoText(e.target.value)}
                    placeholder="What needs to be done?"
                    disabled={addingTodo}
                    className="w-full px-5 py-3 border-2 border-gray-200 rounded-lg focus:border-indigo-500 focus:outline-none transition duration-200 disabled:bg-gray-50 bg-gray-50 focus:bg-white font-medium"
                  />
                  {todoText && (
                    <button
                      type="button"
                      onClick={() => setTodoText('')}
                      className="absolute right-3 top-3.5 text-gray-400 hover:text-gray-600 transition-colors"
                    >
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                      </svg>
                    </button>
                  )}
                </div>
                <button
                  type="submit"
                  disabled={addingTodo || !todoText.trim()}
                  className="px-8 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 font-semibold transition duration-200 shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105 active:scale-95 flex items-center gap-2 whitespace-nowrap"
                >
                  {addingTodo ? (
                    <>
                      <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Adding...
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 5a1 1 0 011 1v3h3a1 1 0 110 2h-3v3a1 1 0 11-2 0v-3H6a1 1 0 110-2h3V6a1 1 0 011-1z" clipRule="evenodd" />
                      </svg>
                      Add Task
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* Search box */}
          {todos.length > 0 && (
            <div className="mb-6">
              <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-xl p-4 border border-white/20">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Search tasks..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full px-5 py-3 pl-10 border-2 border-gray-200 rounded-lg focus:border-indigo-500 focus:outline-none transition duration-200 bg-gray-50 focus:bg-white font-medium"
                  />
                  <svg className="absolute left-3 top-3.5 w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>
            </div>
          )}

          {/* Loading state */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="relative w-16 h-16">
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full animate-spin"></div>
                <div className="absolute inset-1 bg-slate-900 rounded-full"></div>
              </div>
              <p className="text-white/80 mt-4 font-medium">Loading your tasks...</p>
            </div>
          ) : filteredTodos.length === 0 ? (
            /* Empty state */
            <div className="text-center py-16">
              <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-xl p-8 border border-white/20 max-w-md mx-auto">
                <svg className="w-20 h-20 text-gray-300 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <h3 className="text-xl font-semibold text-gray-800 mb-2">
                  {searchQuery ? 'No tasks found' : 'No tasks yet'}
                </h3>
                <p className="text-gray-600">
                  {searchQuery
                    ? `Try adjusting your search`
                    : `Create your first task to get started!`}
                </p>
              </div>
            </div>
          ) : (
            /* Todo list */
            <div className="space-y-3 pb-8">
              {filteredTodos.map((todo, index) => (
                <div key={todo.id} className="animate-fadeIn" style={{ animationDelay: `${index * 50}ms` }}>
                  <TodoItem todo={todo} userId={userId} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Add animation keyframes */}
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default Dashboard;

# Todo Firebase App - Complete React.js Todo Application

A full-featured Todo application built with React, Firebase, Redux Toolkit, React Router, and Tailwind CSS.

## Features

✨ **Authentication System**
- Email/Password Login & Registration
- Google Sign-In Integration
- Protected Dashboard Route
- Session Management with Firebase Auth

✅ **Todo CRUD Operations**
- Create new todos
- Read and display todos in real-time
- Update todo status (mark as completed)
- Delete todos
- Real-time synchronization with Firestore

🔄 **State Management**
- Redux Toolkit for global state management
- Firestore integration for persistent storage
- Real-time updates using Firestore listeners

🎨 **Modern UI/UX**
- Tailwind CSS styling
- Responsive design for all devices
- Clean and intuitive interface
- Loading states and error handling
- Stats dashboard (Total, Completed, Pending)

🛣️ **Routing**
- React Router DOM for client-side routing
- Protected routes for authenticated users
- Automatic redirects based on auth state

## Tech Stack

- **React 19** - UI library
- **Firebase** - Authentication & Firestore Database
- **Redux Toolkit** - State management
- **React Router DOM** - Client-side routing
- **Tailwind CSS** - Styling
- **Vite** - Build tool

## Project Structure

```
src/
├── app/
│   └── store.js                 # Redux store configuration
├── components/
│   └── TodoItem.jsx             # Individual todo item component
├── firebase/
│   └── firebaseConfig.js        # Firebase initialization & config
├── pages/
│   ├── Login.jsx               # Login page with email/password & Google Sign-In
│   ├── Register.jsx            # Registration page
│   └── Dashboard.jsx           # Main todo dashboard (protected)
├── redux/
│   └── todoSlice.js            # Redux Toolkit slice for todos
├── routes/
│   └── ProtectedRoute.jsx      # Route protection wrapper
├── App.jsx                     # Main app component with routing
├── main.jsx                    # Entry point
├── index.css                   # Global styles & Tailwind directives
└── App.css                     # App-specific styles
```

## Setup Instructions

### 1. **Install Dependencies**

```bash
npm install
```

This installs all required packages including:
- Firebase
- Redux Toolkit & React-Redux
- React Router DOM
- Tailwind CSS

### 2. **Firebase Configuration**

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project (or use existing one)
3. Enable Authentication:
   - Go to Authentication > Sign-in method
   - Enable Email/Password
   - Enable Google (and add your credentials)
4. Enable Firestore Database:
   - Go to Firestore Database
   - Create database in test mode (or configure security rules)
5. Get your Firebase config:
   - Go to Project Settings
   - Copy the web app config

6. Update `src/firebase/firebaseConfig.js` with your credentials:

```javascript
const firebaseConfig = {
  apiKey: 'YOUR_API_KEY',
  authDomain: 'YOUR_AUTH_DOMAIN',
  projectId: 'YOUR_PROJECT_ID',
  storageBucket: 'YOUR_STORAGE_BUCKET',
  messagingSenderId: 'YOUR_MESSAGING_SENDER_ID',
  appId: 'YOUR_APP_ID',
};
```

### 3. **Configure Firestore Security Rules**

For development/testing, update your Firestore rules to:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/todos/{document=**} {
      allow read, write: if request.auth.uid == userId;
    }
  }
}
```

### 4. **Run Development Server**

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

### 5. **Build for Production**

```bash
npm run build
```

## Usage

### Authentication Flow

1. **New Users**: Click "Create one" on the login page to register
   - Enter email and password (min 6 characters)
   - Confirm password
   - Account is created and you're redirected to dashboard

2. **Existing Users**: Sign in with email/password or Google
   - Click "Sign in with Google" for OAuth login
   - Or enter email and password

3. **Logout**: Click the "Logout" button on the dashboard

### Todo Management

1. **Add Todo**:
   - Type in the input field "What needs to be done?"
   - Click "Add" or press Enter

2. **Toggle Completion**:
   - Click the circle checkbox next to todo to mark as completed
   - Completed todos show with strikethrough and green checkmark

3. **Delete Todo**:
   - Click the trash icon to delete a todo
   - Confirm deletion when prompted

4. **View Stats**:
   - Dashboard displays total, completed, and pending todos
   - Updates in real-time as you make changes

## Code Features

### Redux Toolkit Integration

The `todoSlice.js` manages:
- `setTodos` - Load todos from Firestore
- `addTodo` - Add new todo to store
- `updateTodo` - Update todo status
- `deleteTodo` - Remove todo from store
- `setLoading/setError` - Handle async states

### Firebase Firestore Structure

```
users/
├── {userId}/
│   └── todos/
│       ├── {todoId}
│       │   ├── text (string)
│       │   ├── completed (boolean)
│       │   └── createdAt (timestamp)
```

### Protected Routes

The `ProtectedRoute` component:
- Checks Firebase auth state
- Redirects unauthenticated users to login
- Shows loading spinner while checking auth

### Real-time Sync

- Firestore listeners sync todos in real-time
- Redux store automatically updates across all components
- Dashboard displays changes instantly

## Security Features

✅ **Authentication**: Firebase handles secure authentication
✅ **Protected Routes**: Dashboard only accessible to authenticated users
✅ **Firestore Security Rules**: Users can only access their own todos
✅ **Password Protection**: Minimum 6 characters enforced
✅ **Session Management**: Auth state persists across page refreshes

## Performance Optimizations

⚡ **Lazy Loading**: Uses code splitting with React Router
⚡ **Real-time Updates**: Firestore listeners only subscribe when needed
⚡ **Memoization**: Components optimized with React.useMemo (where needed)
⚡ **Tailwind CSS**: Purges unused styles in production

## Troubleshooting

### "Firebase config error"
- Check that `firebaseConfig.js` has correct credentials
- Verify Firebase project is active in console

### "Authentication not working"
- Ensure Email/Password is enabled in Firebase Console
- Check that Firestore Database is created
- Verify security rules allow user access

### "Todos not loading"
- Check browser console for errors
- Verify Firestore Database exists
- Ensure user has correct permissions in Firestore rules

### "Google Sign-In not working"
- Add your domain to authorized JavaScript origins in Firebase Console
- For localhost: Add `http://localhost:5173`
- For production: Add your domain

## Development Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build locally
npm run preview

# Run ESLint
npm run lint
```

## Future Enhancements

- 🌙 Dark mode toggle
- 🏷️ Tags and categories
- 📅 Due dates for todos
- 🔍 Search and filter
- 📊 Statistics and charts
- 🎯 Priority levels
- 🌐 Multi-language support
- 📱 Mobile app with React Native

## License

This project is open source and available under the MIT License.

---

**Happy Todo-ing! 🎉**

import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth0 } from '@auth0/auth0-react';
import Login from './components/Login';
import Dashboard from './components/Dashboard';

const ProtectedRoute = ({ children }) => {
  const authRequired = import.meta.env.VITE_AUTH0_REQUIRE_LOGIN !== 'false';
  const { isAuthenticated, isLoading, error, user } = useAuth0();

  if (!authRequired) {
    return children;
  }

  useEffect(() => {
    if (error && error.message) {
      const errorMsg = error.message.toLowerCase();
      if (errorMsg.includes('invalid state') || errorMsg.includes('access_denied') || errorMsg.includes('unauthorized')) {
        console.log('Detected Auth0 error, clearing cache and redirecting...', error.message);
        localStorage.clear();
        sessionStorage.clear();
        setTimeout(() => {
          window.location.href = '/login';
        }, 1500);
      }
    }
  }, [error]);

  console.log('ProtectedRoute State:', { isAuthenticated, isLoading, error, user });

  if (isLoading) {
    return <div className="flex items-center justify-center h-screen bg-gray-900 text-white">Loading...</div>;
  }

  if (error) {
    console.error('Auth0 Error:', error);

    const isAutoRecoverable = error.message && (
      error.message.toLowerCase().includes('invalid state') ||
      error.message.toLowerCase().includes('access_denied') ||
      error.message.toLowerCase().includes('unauthorized')
    );

    return (
      <div className="flex flex-col items-center justify-center h-screen bg-gray-900 text-red-400">
        <h1 className="text-2xl font-bold mb-4">Auth Error</h1>
        <p>{error.message}</p>
        {isAutoRecoverable && (
          <p className="mt-4 text-yellow-400 animate-pulse">Clearing cache and redirecting...</p>
        )}
        <pre className="mt-4 p-4 bg-gray-800 rounded text-xs text-gray-300 max-w-lg overflow-auto">
          {JSON.stringify(error, null, 2)}
        </pre>
        <button
          onClick={() => window.location.origin ? window.location.assign(window.location.origin) : window.location.reload()}
          className="mt-6 py-2 px-4 bg-red-600 hover:bg-red-500 text-white rounded font-semibold transition-all"
        >
          Back to Home
        </button>
      </div>
    );
  }

  if (!isAuthenticated) {
    console.log('User not authenticated, redirecting to login');
    return <Navigate to="/login" />;
  }

  return children;
};

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
}

export default App;

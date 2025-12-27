/**
 * Fox Fuel Web Application
 * Week 9 - Performance Optimization
 *
 * Main app component with:
 * - Code splitting with React.lazy
 * - Protected routes
 * - Authentication state management
 * - Login/logout handling
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect, createContext, useContext, Suspense, lazy } from 'react';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import authService from './services/authService';
import { AssistantOverlay } from './components/assistant';

// Lazy-loaded components for code splitting
const Login = lazy(() => import('./components/pages/Login'));
const Dashboard = lazy(() => import('./components/pages/Dashboard'));
const Vehicles = lazy(() => import('./components/pages/Vehicles'));
const VehicleDetail = lazy(() => import('./components/pages/VehicleDetail'));
const Pairings = lazy(() => import('./components/pages/Pairings'));
const Projects = lazy(() => import('./components/pages/Projects'));
const Geotab = lazy(() => import('./components/pages/Geotab'));
const Analytics = lazy(() => import('./components/pages/Analytics'));
const Notifications = lazy(() => import('./components/pages/Notifications'));
const Predictions = lazy(() => import('./components/pages/Predictions'));

// Auth Context
const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

// Loading spinner component
function LoadingSpinner() {
  return (
    <div className="flex items-center justify-center h-full min-h-[200px]">
      <div className="text-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mx-auto"></div>
        <p className="mt-2 text-sm text-gray-500">Loading...</p>
      </div>
    </div>
  );
}

// Layout component for authenticated pages
function AuthenticatedLayout({ children }) {
  return (
    <div className="flex h-screen bg-gray-50">
      <NavBar />
      <main className="flex-1 overflow-y-auto">
        <Suspense fallback={<LoadingSpinner />}>
          {children}
        </Suspense>
      </main>
      {/* AI Assistant Overlay - available on all authenticated pages */}
      <AssistantOverlay />
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing auth on mount
    const checkAuth = async () => {
      if (authService.isAuthenticated()) {
        try {
          const currentUser = await authService.getCurrentUser();
          setUser(currentUser);
        } catch (error) {
          // Token invalid, clear auth
          authService.clearAuth();
        }
      }
      setLoading(false);
    };

    checkAuth();

    // Listen for logout events
    const handleLogout = () => {
      setUser(null);
    };

    window.addEventListener('auth:logout', handleLogout);
    return () => window.removeEventListener('auth:logout', handleLogout);
  }, []);

  const login = async (email, password) => {
    const result = await authService.login(email, password);
    setUser(result.user);
    return result;
  };

  const logout = async () => {
    await authService.logout();
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading Fox Fuel...</p>
        </div>
      </div>
    );
  }

  return (
    <AuthContext.Provider value={{ user, login, logout, isAuthenticated: !!user }}>
      <Router>
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />

            {/* Protected Routes */}
            <Route
              path="/"
              element={
                <ProtectedRoute>
                  <AuthenticatedLayout>
                    <Dashboard />
                  </AuthenticatedLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/vehicles"
              element={
                <ProtectedRoute>
                  <AuthenticatedLayout>
                    <Vehicles />
                  </AuthenticatedLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/vehicles/:id"
              element={
                <ProtectedRoute>
                  <AuthenticatedLayout>
                    <VehicleDetail />
                  </AuthenticatedLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/pairings"
              element={
                <ProtectedRoute>
                  <AuthenticatedLayout>
                    <Pairings />
                  </AuthenticatedLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/projects"
              element={
                <ProtectedRoute roles={['admin', 'manager']}>
                  <AuthenticatedLayout>
                    <Projects />
                  </AuthenticatedLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/geotab"
              element={
                <ProtectedRoute>
                  <AuthenticatedLayout>
                    <Geotab />
                  </AuthenticatedLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/analytics"
              element={
                <ProtectedRoute roles={['admin', 'manager']}>
                  <AuthenticatedLayout>
                    <Analytics />
                  </AuthenticatedLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/notifications"
              element={
                <ProtectedRoute>
                  <AuthenticatedLayout>
                    <Notifications />
                  </AuthenticatedLayout>
                </ProtectedRoute>
              }
            />
            <Route
              path="/predictions"
              element={
                <ProtectedRoute roles={['admin', 'manager']}>
                  <AuthenticatedLayout>
                    <Predictions />
                  </AuthenticatedLayout>
                </ProtectedRoute>
              }
            />

            {/* Catch-all redirect */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </Router>
    </AuthContext.Provider>
  );
}

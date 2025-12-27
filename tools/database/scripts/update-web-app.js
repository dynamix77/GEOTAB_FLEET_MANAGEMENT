const fs = require('fs');

const content = `/**
 * Fox Fuel Web Application
 * Week 8 - Security Hardening
 *
 * Main app component with:
 * - Protected routes
 * - Authentication state management
 * - Login/logout handling
 */

import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect, createContext, useContext } from 'react';
import NavBar from './components/NavBar';
import ProtectedRoute from './components/ProtectedRoute';
import Login from './components/pages/Login';
import Dashboard from './components/pages/Dashboard';
import Vehicles from './components/pages/Vehicles';
import VehicleDetail from './components/pages/VehicleDetail';
import Pairings from './components/pages/Pairings';
import Projects from './components/pages/Projects';
import Geotab from './components/pages/Geotab';
import Analytics from './components/pages/Analytics';
import Notifications from './components/pages/Notifications';
import Predictions from './components/pages/Predictions';
import authService from './services/authService';

// Auth Context
const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);

// Layout component for authenticated pages
function AuthenticatedLayout({ children }) {
  return (
    <div className="flex h-screen bg-gray-50">
      <NavBar />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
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
      </Router>
    </AuthContext.Provider>
  );
}
`;

fs.writeFileSync('C:/FoxFuel/fox-fuel-app/web/src/App.jsx', content);
console.log('Web App.jsx updated successfully');

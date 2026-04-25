import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import { HabitProvider } from './context/HabitContext';
import { EventProvider } from './context/EventContext';

import Sidebar from './components/Sidebar';
import Header from './components/Header';

import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import MyHabits from './pages/MyHabits';
import Analytics from './pages/Analytics';
import CalendarPage from './pages/Calendar';
import Settings from './pages/Settings';

// Protected Layout wrapper
function ProtectedLayout() {
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);

  if (!user) return <Navigate to="/login" replace />;

  return (
    <HabitProvider>
      <EventProvider>
        <div style={{
          minHeight: '100vh',
          background: '#ede8d8',
          padding: '16px',
          display: 'flex',
          alignItems: 'stretch',
        }}>
          <div style={{
            flex: 1,
            display: 'flex',
            border: '2px solid #1a1a1a',
            borderRadius: '20px',
            overflow: 'hidden',
            background: '#f5f0e1',
            boxShadow: '0 8px 40px rgba(0,0,0,0.12)',
          }}>
            <Sidebar collapsed={collapsed} setCollapsed={setCollapsed} />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>
              <Header />
              <main style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden', minWidth: 0, background: '#ede8d8' }}>
                <Outlet />
              </main>
            </div>
          </div>
        </div>
      </EventProvider>
    </HabitProvider>
  );
}

// Auth redirect wrapper
function AuthRoute({ children }) {
  const { user } = useAuth();
  if (user) return <Navigate to="/dashboard" replace />;
  return children;
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              background: 'var(--surface)',
              color: 'var(--text)',
              border: '1px solid var(--border)',
              borderRadius: '12px',
              fontSize: '14px',
              fontFamily: 'Inter, sans-serif',
              boxShadow: '0 8px 32px rgba(0,0,0,0.12)'
            }
          }}
        />
        <Routes>
          {/* Public Routes */}
          <Route path="/login" element={<AuthRoute><Login /></AuthRoute>} />
          <Route path="/signup" element={<AuthRoute><Signup /></AuthRoute>} />

          {/* Protected Routes */}
          <Route element={<ProtectedLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/habits" element={<MyHabits />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="/calendar" element={<CalendarPage />} />
            <Route path="/settings" element={<Settings />} />
          </Route>

          {/* Default Redirect */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';

/**
 * PROTECTED ROUTE WRAPPER
 * Intercepts navigation to ensure the user is authenticated and has the correct permissions.
 * @param allowedRoles - List of roles permitted to view this specific route (e.g. ['ADMIN'])
 * @param portal - The context of the portal (e.g. 'admin', 'student')
 */
const ProtectedRoute = ({ children, allowedRoles, portal }: { children: React.ReactNode, allowedRoles: string[], portal: string }) => {
  const token = localStorage.getItem('token');
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  // 1. Authentication Check: If no token exists, redirect to the specific portal's login
  if (!token) {
    const loginPath = portal === 'student' ? '/login' : `/${portal}/login`;
    return <Navigate to={loginPath} />;
  }
  
  // 2. Authorization Check: Ensure the user's role matches the portal requirements
  if (!allowedRoles.includes(user.role?.toUpperCase())) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-8">
        <div className="text-center p-12 bg-white rounded-[3rem] shadow-2xl border border-slate-100 max-w-md">
          <h2 className="text-3xl font-bold text-slate-900 mb-4">Access Denied</h2>
          <p className="text-slate-500 mb-8">Your account does not have permission to access the {portal} portal.</p>
          <button 
            onClick={() => { localStorage.clear(); window.location.href = portal === 'student' ? '/login' : `/${portal}/login`; }} 
            className="bg-primary text-white px-8 py-3 rounded-2xl font-bold transition-all hover:bg-primary-dark"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  // 3. Success: Render the protected content wrapped in the global Layout
  return <Layout>{children}</Layout>;
};

import { SearchProvider } from './context/SearchContext';

/**
 * MAIN APP COMPONENT
 * The root of the application, managing global providers and the central routing table.
 */
function App() {
  return (
    // Provide Global Search state to all components
    <SearchProvider>
      <Router>
        <Routes>
          {/* PUBLIC ROUTES: Accessible to anyone */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          
          {/* ADMIN PORTAL: Restricted to system administrators */}
          <Route path="/admin/login" element={<Login />} />
          <Route 
            path="/admin/*" 
            element={
              <ProtectedRoute allowedRoles={['ADMIN']} portal="admin">
                <Dashboard />
              </ProtectedRoute>
            } 
          />

          {/* LIBRARIAN PORTAL: Restricted to library staff */}
          <Route path="/librarian/login" element={<Login />} />
          <Route 
            path="/librarian/*" 
            element={
              <ProtectedRoute allowedRoles={['LIBRARIAN']} portal="librarian">
                <Dashboard />
              </ProtectedRoute>
            } 
          />

          {/* STUDENT PORTAL: Restricted to enrolled students */}
          <Route 
            path="/student/*" 
            element={
              <ProtectedRoute allowedRoles={['STUDENT']} portal="student">
                <Dashboard />
              </ProtectedRoute>
            } 
          />

          {/* ROOT REDIRECT: Intelligently sends users to their specific dashboard if logged in */}
          <Route path="/" element={<HomeRedirect />} />
        </Routes>
      </Router>
    </SearchProvider>
  );
}

/**
 * REDIRECT LOGIC
 * Handles the logic for users hitting the root URL ('/').
 */
const HomeRedirect = () => {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  if (!user.role) return <Navigate to="/login" />;
  
  // Send user to their respective /admin, /librarian, or /student base path
  return <Navigate to={`/${user.role.toLowerCase()}`} />;
};

export default App;

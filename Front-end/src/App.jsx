import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getMe } from './store/slices/authSlice';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';

// Auth Pages
import Login from './pages/Login';
import Register from './pages/Register';
import VerifyOTP from './pages/VerifyOTP';
import ForgotPassword from './pages/ForgotPassword';

// Student Pages
import Dashboard from './pages/Dashboard';
import CourseCatalog from './pages/CourseCatalog';
import MyEnrollments from './pages/MyEnrollments';
import Profile from './pages/Profile';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import ManageCourses from './pages/admin/ManageCourses';
import ManageStudents from './pages/admin/ManageStudents';
import ManageEnrollments from './pages/admin/ManageEnrollments';

// Shell layout wrapping authenticated pages
const AppShell = ({ sidebarOpen, onToggleSidebar }) => {
  const dispatch = useDispatch();
  const { token } = useSelector((state) => state.auth);

  useEffect(() => {
    if (token) dispatch(getMe());
  }, [token, dispatch]);

  return (
    <>
      <Navbar onToggleSidebar={onToggleSidebar} />
      <Sidebar isOpen={sidebarOpen} />
      <main style={{ marginLeft: sidebarOpen ? '260px' : '0', marginTop: '70px', minHeight: 'calc(100vh - 70px)', transition: 'margin-left 0.3s cubic-bezier(0.4, 0, 0.2, 1)' }}>
        <Outlet />
      </main>
    </>
  );
};

function App() {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-otp" element={<VerifyOTP />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />

        {/* Student Routes (authenticated, non-admin) */}
        <Route
          element={
            <ProtectedRoute>
              <AppShell sidebarOpen={sidebarOpen} onToggleSidebar={() => setSidebarOpen(o => !o)} />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="/courses" element={<CourseCatalog />} />
          <Route path="/my-enrollments" element={<MyEnrollments />} />
          <Route path="/profile" element={<Profile />} />
        </Route>

        {/* Admin Routes (authenticated, admin only) */}
        <Route
          element={
            <ProtectedRoute adminOnly>
              <AppShell sidebarOpen={sidebarOpen} onToggleSidebar={() => setSidebarOpen(o => !o)} />
            </ProtectedRoute>
          }
        >
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/courses" element={<ManageCourses />} />
          <Route path="/admin/students" element={<ManageStudents />} />
          <Route path="/admin/enrollments" element={<ManageEnrollments />} />
        </Route>

        {/* Catch all */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

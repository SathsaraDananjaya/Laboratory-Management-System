import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Signup from './pages/Signup';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';


import ProtectedRoute from './components/ProtectedRoute';
import AdminDashboard from './pages/Dashboard/AdminDashboard';
import AdminUserManagement from './pages/Dashboard/AdminUserManagement';
import AdminLabManagement from './pages/Dashboard/AdminLabManagement';
import AdminBookingManagement from './pages/Dashboard/AdminBookingManagement';
import AdminTimetableManagement from './pages/Dashboard/AdminTimetableManagement';
import AdminReports from './pages/Dashboard/AdminReports';
import LecturerDashboard from './pages/Dashboard/LecturerDashboard';
import StudentDashboard from './pages/Dashboard/StudentDashboard';
import StudentTimetable from './pages/Dashboard/StudentTimetable';
import StudentBooking from './pages/Dashboard/StudentBooking';
import LecturerTimetable from './pages/Dashboard/LecturerTimetable';
import LecturerBooking from './pages/Dashboard/LecturerBooking';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />


        <Route element={<ProtectedRoute allowedRole="admin" />}>
          <Route path="/dashboard/admin" element={<AdminDashboard />} />
          <Route path="/dashboard/admin/users" element={<AdminUserManagement />} />
          <Route path="/dashboard/admin/labs" element={<AdminLabManagement />} />
          <Route path="/dashboard/admin/bookings" element={<AdminBookingManagement />} />
          <Route path="/dashboard/admin/timetable" element={<AdminTimetableManagement />} />
          <Route path="/dashboard/admin/reports" element={<AdminReports />} />
        </Route>

        <Route element={<ProtectedRoute allowedRole="lecturer" />}>
          <Route path="/dashboard/lecturer" element={<LecturerDashboard />} />
          <Route path="/dashboard/lecturer/timetable" element={<LecturerTimetable />} />
          <Route path="/dashboard/lecturer/booking" element={<LecturerBooking />} />
        </Route>

        <Route element={<ProtectedRoute allowedRole="student" />}>
          <Route path="/dashboard/student" element={<StudentDashboard />} />
          <Route path="/dashboard/student/timetable" element={<StudentTimetable />} />
          <Route path="/dashboard/student/booking" element={<StudentBooking />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  );
}

export default App;

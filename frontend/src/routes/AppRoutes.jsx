import { Navigate, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute.jsx';
import MainLayout from '../components/layout/MainLayout.jsx';
import Login from '../pages/Login.jsx';
import Dashboard from '../pages/Dashboard.jsx';
import Members from '../pages/Members.jsx';
import Events from '../pages/Events.jsx';
import Announcements from '../pages/Announcements.jsx';
import Forum from '../pages/Forum.jsx';
import ThreadDetail from '../pages/ThreadDetail.jsx';
import Attendance from '../pages/Attendance.jsx';
import Roles from '../pages/Roles.jsx';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />
        <Route path="members" element={<Members />} />
        <Route path="events" element={<Events />} />
        <Route path="attendance" element={<Attendance />} />
        <Route path="attendance/:eventId" element={<Attendance />} />
        <Route path="announcements" element={<Announcements />} />
        <Route path="forum" element={<Forum />} />
        <Route path="forum/:threadId" element={<ThreadDetail />} />
        <Route
          path="roles"
          element={
            <ProtectedRoute permission="role:view">
              <Roles />
            </ProtectedRoute>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

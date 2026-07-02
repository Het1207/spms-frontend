import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ProtectedRoute } from './ProtectedRoute';
import { DashboardLayout } from '../layouts/DashboardLayout';

// Auth
import LoginPage from '../pages/auth/LoginPage';

// Dashboards
import AdminDashboard from '../pages/dashboard/AdminDashboard';
import FacultyDashboard from '../pages/dashboard/FacultyDashboard';
import StudentDashboard from '../pages/dashboard/StudentDashboard';

// Profile
import ProfilePage from '../pages/profile/ProfilePage';

// Admin
import ManageRoles from '../pages/admin/ManageRoles';
import ManageUsers from '../pages/admin/ManageUsers';
import RoleUserManagement from '../pages/admin/RoleUserManagement';

// Projects
import ProjectList from '../pages/projects/ProjectList';
import ProjectDetail from '../pages/projects/ProjectDetail';
import ProjectForm from '../pages/projects/ProjectForm';

// Tasks
import TaskList from '../pages/tasks/TaskList';
import TaskDetail from '../pages/tasks/TaskDetail';
import TaskForm from '../pages/tasks/TaskForm';

// Scores
import ScoresRemarks from '../pages/scores/ScoresRemarks';

// Reports
import Reports from '../pages/reports/Reports';

function DashboardRedirect() {
  const { role } = useAuth();
  if (role === 'Admin')   return <AdminDashboard />;
  if (role === 'Faculty') return <FacultyDashboard />;
  if (role === 'Student') return <StudentDashboard />;
  return <Navigate to="/login" replace />;
}

export default function AppRouter() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/" element={<Navigate to="/dashboard" replace />} />

      {/* Protected — any authenticated user */}
      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<DashboardRedirect />} />
          <Route path="/profile"   element={<ProfilePage />} />

          {/* Admin only */}
          <Route element={<ProtectedRoute allowedRoles={['Admin']} />}>
            <Route path="/admin/roles"      element={<ManageRoles />} />
            <Route path="/admin/users"      element={<ManageUsers />} />
            <Route path="/admin/role-users" element={<RoleUserManagement />} />
          </Route>

          {/* Admin + Faculty */}
          <Route element={<ProtectedRoute allowedRoles={['Admin', 'Faculty']} />}>
            <Route path="/projects"          element={<ProjectList />} />
            <Route path="/projects/new"      element={<ProjectForm />} />
            <Route path="/projects/:id/edit" element={<ProjectForm />} />
          </Route>

          {/* All roles */}
          <Route path="/projects/:id" element={<ProjectDetail />} />
          <Route path="/tasks"            element={<TaskList />} />
          <Route path="/tasks/new"        element={<TaskForm />} />
          <Route path="/tasks/:id"        element={<TaskDetail />} />
          <Route path="/tasks/:id/edit"   element={<TaskForm />} />
          <Route path="/scores"   element={<ScoresRemarks />} />
          <Route path="/reports"  element={<Reports />} />
        </Route>
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}

import { Navigate, Route, Routes } from 'react-router-dom';
import DashboardHome from '../pages/DashboardHome';
import LoginPage from '../pages/LoginPage';
import NotFoundPage from '../pages/NotFoundPage';
import UsuariosPage from '../pages/UsuariosPage';
import GestionPage from '../pages/GestionPage';
import DashboardLayout from '../layouts/DashboardLayout';
import MainLayout from '../layouts/MainLayout';
import ProtectedRoute from './ProtectedRoute';

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route
        path="/login"
        element={
          <MainLayout>
            <LoginPage />
          </MainLayout>
        }
      />
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardLayout>
              <DashboardHome />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/usuarios"
        element={
          <ProtectedRoute rolesPermitidos={['admin']}>
            <DashboardLayout tituloPanel="Gestión de usuarios">
              <UsuariosPage />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/gestion"
        element={
          <ProtectedRoute rolesPermitidos={['admin']}>
            <DashboardLayout tituloPanel="Gestión del negocio">
              <GestionPage />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default AppRoutes;

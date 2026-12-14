import { Navigate, Route, Routes } from 'react-router-dom';
import DashboardHome from '../pages/DashboardHome';
import LandingPage from '../pages/LandingPage';
import LoginPage from '../pages/LoginPage';
import NotFoundPage from '../pages/NotFoundPage';
import UsuariosPage from '../pages/UsuariosPage';
import GestionPage from '../pages/GestionPage';
import ProfesionalesPendientesPage from '../pages/ProfesionalesPendientesPage';
import RegistroPage from '../pages/RegistroPage';
import EstablecimientoDetallePage from '../pages/EstablecimientoDetallePage';
import DashboardLayout from '../layouts/DashboardLayout';
import MainLayout from '../layouts/MainLayout';
import ProtectedRoute from './ProtectedRoute';

function AppRoutes() {
  return (
    <Routes>
      <Route
        path="/"
        element={
          <MainLayout>
            <LandingPage />
          </MainLayout>
        }
      />
      <Route
        path="/login"
        element={
          <MainLayout>
            <LoginPage />
          </MainLayout>
        }
      />
      <Route path="/registro" element={<RegistroPage />} />
      <Route path="/register" element={<Navigate to="/registro" replace />} />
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
        path="/profesionales-pendientes"
        element={
          <ProtectedRoute rolesPermitidos={['admin']}>
            <DashboardLayout tituloPanel="Solicitudes profesionales">
              <ProfesionalesPendientesPage />
            </DashboardLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/establecimientos/:id"
        element={
          <ProtectedRoute rolesPermitidos={['cliente']}>
            <DashboardLayout tituloPanel="Establecimiento">
              <EstablecimientoDetallePage />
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

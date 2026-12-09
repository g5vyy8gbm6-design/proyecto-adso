import { Link } from 'react-router-dom';
import { useAuth } from '../context2/AuthContext';
import ClienteDashboard from './ClienteDashboard';

const PANEL_POR_ROL = {
  admin: {
    etiqueta: 'PANEL DEL NEGOCIO',
    titulo: 'Tu negocio, en un solo lugar.',
    descripcion: 'Administra tu establecimiento y acompaña a tu equipo desde Fresh Style.',
    icono: 'bi-shop',
  },
  cliente: {
    etiqueta: 'TU ESPACIO PERSONAL',
    titulo: 'Un momento para ti.',
    descripcion: 'Tu cuenta de Fresh Style ya está lista. Aquí podrás gestionar tu experiencia.',
    icono: 'bi-heart',
  },
  empleado: {
    etiqueta: 'PANEL PROFESIONAL',
    titulo: 'Tu talento tiene su espacio.',
    descripcion: 'Consulta el estado de tu perfil y mantente conectado con tu establecimiento.',
    icono: 'bi-scissors',
  },
};

export default function DashboardHome() {
  const { usuario } = useAuth();
  const rol = String(usuario?.rol || 'cliente').toLowerCase();
  const panel = PANEL_POR_ROL[rol] || PANEL_POR_ROL.cliente;
  const nombre = usuario?.nombre_usuario || usuario?.email || 'Usuario';
  const esProfesional = rol === 'empleado' || rol === 'profesional';
  const estadoAprobacion = usuario?.estado_aprobacion;

  if (rol === 'cliente') {
    return <ClienteDashboard />;
  }

  if (esProfesional && estadoAprobacion !== 'aprobado') {
    const rechazado = estadoAprobacion === 'rechazado';
    return (
      <section className="dashboard-welcome">
        <div className={`approval-state ${rechazado ? 'approval-rejected' : ''}`}>
          <span className="dashboard-icon"><i className={`bi ${rechazado ? 'bi-x-circle' : 'bi-hourglass-split'}`} /></span>
          <span className="eyebrow">{rechazado ? 'SOLICITUD NO APROBADA' : 'SOLICITUD EN REVISIÓN'}</span>
          <h1>{rechazado ? 'Aún no tienes acceso al panel.' : 'Tu perfil está en buenas manos.'}</h1>
          <p>
            {rechazado
              ? 'El administrador del establecimiento no aprobó tu solicitud. Comunícate con el negocio para conocer más.'
              : `Hola ${nombre}. El administrador de ${usuario?.establecimiento || 'tu establecimiento'} revisará tu solicitud. Te habilitaremos el panel profesional cuando sea aprobada.`}
          </p>
          <div className="approval-status">
            <span className="status-dot" />
            {rechazado ? 'Revisa tu solicitud con el establecimiento' : 'Pendiente de aprobación'}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="dashboard-page">
      <div className="dashboard-welcome">
        <div>
          <span className="eyebrow">{panel.etiqueta}</span>
          <h1>{panel.titulo}</h1>
          <p>{panel.descripcion}</p>
          <div className="welcome-user">
            <span className="welcome-avatar">{nombre.charAt(0).toUpperCase()}</span>
            <span>Hola, <strong>{nombre}</strong></span>
          </div>
        </div>
        <div className="welcome-art" aria-hidden="true">
          <span className="welcome-art-circle"><i className={`bi ${panel.icono}`} /></span>
          <span className="welcome-art-sparkle"><i className="bi bi-stars" /></span>
        </div>
      </div>

      {rol === 'admin' && (
        <div className="dashboard-card-grid">
          <article className="dashboard-card">
            <span className="dashboard-card-icon"><i className="bi bi-building" /></span>
            <span className="eyebrow">TU ESTABLECIMIENTO</span>
            <h2>Gestiona tu negocio</h2>
            <p>Organiza establecimientos, profesionales, horarios, servicios y reservas.</p>
            <Link to="/gestion" className="dashboard-card-link">Ir a gestión <i className="bi bi-arrow-up-right" /></Link>
          </article>
          <article className="dashboard-card">
            <span className="dashboard-card-icon"><i className="bi bi-person-check" /></span>
            <span className="eyebrow">TU EQUIPO</span>
            <h2>Solicitudes profesionales</h2>
            <p>Revisa las solicitudes de profesionales que quieren unirse a tu establecimiento.</p>
            <Link to="/profesionales-pendientes" className="dashboard-card-link">Revisar solicitudes <i className="bi bi-arrow-up-right" /></Link>
          </article>
        </div>
      )}

      {esProfesional && (
        <div className="dashboard-info-card">
          <span className="dashboard-card-icon"><i className="bi bi-scissors" /></span>
          <div>
            <span className="eyebrow">PERFIL PROFESIONAL</span>
            <h2>{usuario?.especialidad || 'Profesional Fresh Style'}</h2>
            <p>
              {usuario?.establecimiento
                ? `Establecimiento: ${usuario.establecimiento}`
                : 'Tu perfil profesional está activo.'}
            </p>
          </div>
          <span className="approved-badge"><i className="bi bi-check-circle-fill" /> Perfil aprobado</span>
        </div>
      )}
    </section>
  );
}

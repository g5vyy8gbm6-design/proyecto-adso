import axiosClient from './axiosClient';

const TOKEN_KEY = 'fs_token';
const USER_KEY = 'fs_user';

export const authService = {
  async iniciarSesion({ email, password }) {
    const data = await axiosClient.post('/auth/login', { email, password });

    if (data?.token) {
      localStorage.setItem(TOKEN_KEY, data.token);
    }
    if (data?.usuario) {
      localStorage.setItem(USER_KEY, JSON.stringify(data.usuario));
    }

    return data;
  },

  async registrarUsuario(datosUsuario) {
    return axiosClient.post('/auth/registro', datosUsuario);
  },

  async obtenerOpcionesRegistro() {
    return axiosClient.get('/auth/opciones-registro');
  },

  async listarEstablecimientos() {
    return axiosClient.get('/auth/establecimientos');
  },

  async obtenerEstablecimiento(idEstablecimiento) {
    return axiosClient.get(`/auth/establecimientos/${idEstablecimiento}`);
  },

  async obtenerMisEstablecimientos() {
    return axiosClient.get('/auth/mis-establecimientos');
  },

  async obtenerProfesionalesPendientes() {
    return axiosClient.get('/auth/profesionales-pendientes');
  },

  async obtenerProfesionalesAprobados() {
    return axiosClient.get('/auth/profesionales-aprobados');
  },

  async obtenerHorariosNegocio() {
    return axiosClient.get('/auth/horarios');
  },

  async guardarHorariosEmpleado(idEmpleado, registros) {
    return axiosClient.put(`/auth/empleados/${idEmpleado}/horarios`, { registros });
  },

  async obtenerGestionEstablecimientos() {
    return axiosClient.get('/auth/gestion/establecimientos');
  },
  async crearGestionEstablecimiento(datos) {
    return axiosClient.post('/auth/gestion/establecimientos', datos);
  },
  async actualizarGestionEstablecimiento(id, datos) {
    return axiosClient.put(`/auth/gestion/establecimientos/${id}`, datos);
  },
  async eliminarGestionEstablecimiento(id) {
    return axiosClient.delete(`/auth/gestion/establecimientos/${id}`);
  },
  async crearGestionEmpleado(datos) {
    return axiosClient.post('/auth/gestion/empleados', datos);
  },
  async actualizarGestionEmpleado(id, datos) {
    return axiosClient.put(`/auth/gestion/empleados/${id}`, datos);
  },
  async eliminarGestionEmpleado(id) {
    return axiosClient.delete(`/auth/gestion/empleados/${id}`);
  },
  async obtenerGestionServicios() {
    return axiosClient.get('/auth/gestion/servicios');
  },
  async crearGestionServicio(datos) {
    return axiosClient.post('/auth/gestion/servicios', datos);
  },
  async actualizarGestionServicio(id, datos) {
    return axiosClient.put(`/auth/gestion/servicios/${id}`, datos);
  },
  async eliminarGestionServicio(id) {
    return axiosClient.delete(`/auth/gestion/servicios/${id}`);
  },
  async obtenerGestionReservas() {
    return axiosClient.get('/auth/gestion/reservas');
  },
  async actualizarGestionReserva(id, datos) {
    return axiosClient.put(`/auth/gestion/reservas/${id}`, datos);
  },
  async eliminarGestionReserva(id) {
    return axiosClient.delete(`/auth/gestion/reservas/${id}`);
  },

  async actualizarEstadoProfesional(idEmpleado, estado) {
    return axiosClient.patch(`/auth/profesionales/${idEmpleado}/estado`, { estado });
  },

  async recuperarPassword(email) {
    return axiosClient.post('/auth/recuperar-password', { email });
  },

  async cambiarPassword({ passwordActual, nuevoPassword }) {
    return axiosClient.put('/auth/cambiar-password', {
      password_actual: passwordActual,
      nuevo_password: nuevoPassword,
    });
  },

  async obtenerPerfil() {
    const data = await axiosClient.get('/usuarios/perfil');
    if (data?.usuario) {
      localStorage.setItem(USER_KEY, JSON.stringify(data.usuario));
    }
    return data;
  },

  async obtenerPanelProfesional() {
    return axiosClient.get('/usuarios/panel-profesional');
  },

  async modificarPerfil(datosActualizados) {
    const data = await axiosClient.put('/usuarios/perfil', datosActualizados);
    if (data?.usuario) {
      localStorage.setItem(USER_KEY, JSON.stringify(data.usuario));
    }
    return data;
  },

  async consultarEstadoSancion() {
    return axiosClient.get('/usuarios/sancion');
  },

  cerrarSesion() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  },

  obtenerUsuarioLocal() {
    const raw = localStorage.getItem(USER_KEY);
    try {
      return raw ? JSON.parse(raw) : null;
    } catch {
      localStorage.removeItem(USER_KEY);
      return null;
    }
  },
};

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

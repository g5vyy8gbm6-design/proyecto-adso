/**
 * Contiene todas las peticiones HTTP del modulo de Autenticacion y perfiles de Fresh Style 
 * Gestionar login, registro, cierre de sesion, recuperacion y cambio de contraseña
 * consultar y actualizar el perfil del usuario y su estado de sancion por cancelaciones
 * sincronizar el token y los datos basicos del usuario en localStorage
 */

import axiosClient from "./axiosClient";

export const authService = {
/**
 * Iniciar sesion (POST /auth/login)
 * recibe email y password; el backend valida intentos_fallidos y bloqueado
 */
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

  /**
   * Registrar usuario (POST /auth/register)
   * Alineado con tabla usuarios + Cliente (nombre, apellido, teléfono, tipo_documento, rol)
   */
  async registrarUsuario(datosUsuario) {
    // Ejemplo de payload esperado:
    // {
    //   nombre_usuario,
    //   nom_cli,
    //   ape_cli,
    //   tel_cli,
    //   email,
    //   password,
    //   tipo_documento_id,
    //   rol: 'CLIENTE' // o 'ESTABLECIMIENTO'
    // }
    return axiosClient.post('/auth/register', datosUsuario);
  },

  /**
   * Recuperar contraseña (POST /auth/recuperar-password)
   * Dispara envío de correo vía SMTP en el backend.
   */
  async recuperarPassword(email) {
    return axiosClient.post('/auth/recuperar-password', { email });
  },

  /**
   * Cambiar contraseña (PUT /auth/cambiar-password)
   */
  async cambiarPassword({ passwordActual, nuevoPassword }) {
    return axiosClient.put('/auth/cambiar-password', {
      password_actual: passwordActual,
      nuevo_password: nuevoPassword,
    });
  },

  /**
   * Obtener perfil actual del usuario autenticado (GET /usuarios/perfil)
   */
  async obtenerPerfil() {
    const data = await axiosClient.get('/usuarios/perfil');
    if (data?.usuario) {
      localStorage.setItem(USER_KEY, JSON.stringify(data.usuario));
    }
    return data;
  },

  /**
   * Modificar perfil (PUT /usuarios/perfil)
   */
  async modificarPerfil(datosActualizados) {
    const data = await axiosClient.put('/usuarios/perfil', datosActualizados);
    if (data?.usuario) {
      localStorage.setItem(USER_KEY, JSON.stringify(data.usuario));
    }
    return data;
  },

  /**
   * Consultar estado de sanción activa por cancelaciones (GET /usuarios/sancion)
   */
  async consultarEstadoSancion() {
    return axiosClient.get('/usuarios/sancion');
  },

  /**
   * Cerrar sesión (POST /auth/logout + limpieza local)
   */
  async cerrarSesion() {
    try {
      await axiosClient.post('/auth/logout');
    } finally {
      localStorage.removeItem(TOKEN_KEY);
      localStorage.removeItem(USER_KEY);
    }
  },

  /**
   * Utilidad síncrona para hidratar el AuthContext al recargar la página
   */
  obtenerUsuarioLocal() {
    const raw = localStorage.getItem(USER_KEY);
    try {
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  },
};

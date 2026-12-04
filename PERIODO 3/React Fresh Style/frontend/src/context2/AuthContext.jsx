import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../api/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    setUsuario(authService.obtenerUsuarioLocal());
    setCargando(false);
  }, []);

  async function login(credenciales) {
    const respuesta = await authService.iniciarSesion(credenciales);
    setUsuario(respuesta.usuario);
    return respuesta;
  }

  function logout() {
    localStorage.removeItem('fs_token');
    localStorage.removeItem('fs_user');
    setUsuario(null);
  }

  const value = useMemo(() => ({
    usuario,
    perfil: null,
    cargando,
    estaAutenticado: Boolean(usuario),
    login,
    iniciarSesion: login,
    logout,
    cerrarSesion: logout,
  }), [usuario, cargando]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) {
    throw new Error('useAuth debe usarse dentro de un <AuthProvider>');
  }
  return contexto;
}

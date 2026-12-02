/**
 * Contexto global de autenticación: permite que cualquier componente
 * sepa si hay un usuario logueado, cuál es su rol o perfil (cliente,
 * empleado, administrador) y cerrar sesión sin pasar props a mano.
 */
import { createContext, useContext, useEffect, useState } from "react";
import { mockUsuarios } from "../data/mockUsuarios";
import { mockClientes } from "../data/mockClientes";
import { mockEmpleados } from "../data/mockEmpleados";

//  Creamos el contexto
const AuthContext = createContext(null);

// Busca el perfil relacionado según el rol en la tabla `usuarios`
function buscarPerfil(usuario) {
  if (!usuario) return null;

  if (usuario.rol === "cliente") {
    return mockClientes.find((c) => c.usuariosid_usuario === usuario.id_usuario) || null;
  }

  if (usuario.rol === "empleado") {
    return mockEmpleados.find((e) => e.usuariosid_usuario === usuario.id_usuario) || null;
  }

  return null; // Si es administrador o no tiene perfil extra
}

//  Proveedor que envuelve la app
export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [perfil, setPerfil] = useState(null);
  const [cargando, setCargando] = useState(true);

  // Al iniciar la app (o recargar con F5), recupera la sesión guardada
  useEffect(() => {
    const usuarioGuardado = localStorage.getItem("usuario");
    const tokenGuardado = localStorage.getItem("token");

    if (usuarioGuardado && tokenGuardado) {
      const parsed = JSON.parse(usuarioGuardado);
      setUsuario(parsed);
      setPerfil(buscarPerfil(parsed));
    }

    setCargando(false);
  }, []);

  // Inicia sesión validando contra `mockUsuarios`
  async function login(email, password) {
    const encontrado = mockUsuarios.find(
      (u) => u.email === email && u.password === password
    );

    if (!encontrado) {
      throw new Error("Correo o contraseña incorrectos");
    }

    if (encontrado.activo === 0 || encontrado.bloqueado === 1) {
      throw new Error("La cuenta está inactiva o bloqueada");
    }

    // Quitamos la contraseña antes de guardar en estado y localStorage
    const { password: _, ...usuarioSinPassword } = encontrado;
    const perfilRelacional = buscarPerfil(usuarioSinPassword);
    const token = `token_${usuarioSinPassword.id_usuario}`;

    localStorage.setItem("token", token);
    localStorage.setItem("usuario", JSON.stringify(usuarioSinPassword));

    setUsuario(usuarioSinPassword);
    setPerfil(perfilRelacional);
  }

  // Cierra sesión y limpia el localStorage
  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    setUsuario(null);
    setPerfil(null);
  }

  const value = {
    usuario,
    perfil,
    cargando,
    estaAutenticado: !!usuario,
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// 3) Hook para usar el contexto fácilmente en cualquier componente
export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) {
    throw new Error("useAuth debe usarse dentro de un <AuthProvider>");
  }
  return contexto;
}
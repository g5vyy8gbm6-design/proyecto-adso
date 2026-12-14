/**
 * Define las URLS (endpoints) relacionadas con autenticacion
 * y las conecta con su funcion controladora correspondiente
 */

// Framework del servidor
const express = require("express");
// Router: mini servidor de rutas que despues se monta en server.js
// con app.use("/api/auth", authRoutes)
const router = express.Router();

// Funciones controladoras con la logica real de cada endpoint
const {
    login,
    registrar,
    obtenerOpcionesRegistro,
    listarEstablecimientos,
    obtenerEstablecimiento,
    obtenerEstablecimientosAdministrados,
    obtenerProfesionalesPendientes,
    obtenerProfesionalesAprobados,
    actualizarEstadoProfesional,
    obtenerHorariosNegocio,
    guardarHorariosEmpleado,
    perfil,
} = require("../controllers/auth.controller");
// middleware que protege rutas exigiendo un token jwt valido
const verificarToken = require("../middlewares/verificarToken");
const gestion = require("../controllers/gestion.controller");

// POST /api/auth/login = iniciar sesion (ruta publica)
router.post("/login", login);
router.post("/registro", registrar);
router.get("/opciones-registro", obtenerOpcionesRegistro);
router.get("/establecimientos", listarEstablecimientos);
router.get("/establecimientos/:id", obtenerEstablecimiento);
router.get("/mis-establecimientos", verificarToken, obtenerEstablecimientosAdministrados);
router.get("/profesionales-pendientes", verificarToken, obtenerProfesionalesPendientes);
router.get("/profesionales-aprobados", verificarToken, obtenerProfesionalesAprobados);
router.patch("/profesionales/:id/estado", verificarToken, actualizarEstadoProfesional);
router.get("/horarios", verificarToken, obtenerHorariosNegocio);
router.put("/empleados/:id/horarios", verificarToken, guardarHorariosEmpleado);

router.get("/gestion/establecimientos", verificarToken, gestion.listarEstablecimientos);
router.post("/gestion/establecimientos", verificarToken, gestion.crearEstablecimiento);
router.put("/gestion/establecimientos/:id", verificarToken, gestion.actualizarEstablecimiento);
router.delete("/gestion/establecimientos/:id", verificarToken, gestion.eliminarEstablecimiento);
router.post("/gestion/empleados", verificarToken, gestion.crearEmpleado);
router.put("/gestion/empleados/:id", verificarToken, gestion.actualizarEmpleado);
router.delete("/gestion/empleados/:id", verificarToken, gestion.eliminarEmpleado);
router.get("/gestion/servicios", verificarToken, gestion.listarServicios);
router.post("/gestion/servicios", verificarToken, gestion.guardarServicio);
router.put("/gestion/servicios/:id", verificarToken, gestion.guardarServicio);
router.delete("/gestion/servicios/:id", verificarToken, gestion.eliminarServicio);
router.get("/gestion/reservas", verificarToken, gestion.listarReservas);
router.put("/gestion/reservas/:id", verificarToken, gestion.actualizarReserva);
router.delete("/gestion/reservas/:id", verificarToken, gestion.eliminarReserva);

// GET /api/auth/perfil = devuelve los datos del usuario logueado
// ruta protegida: pasa primero por verificarToken
router.get("/perfil", verificarToken, perfil);

module.exports = router;
const express = require("express");
const verificarToken = require("../middlewares/verificarToken");
const {
    listarUsuarios,
    actualizarEstado,
    desbloquearUsuario,
    obtenerPerfil,
    obtenerPanelProfesional,
    cambiarPerfil,
    cambiarPassword,
} = require("../controllers/usuarios.controller");

const router = express.Router();

router.use(verificarToken);
router.get("/", listarUsuarios);
router.patch("/:id/estado", actualizarEstado);
router.patch("/:id/desbloquear", desbloquearUsuario);
router.get("/panel-profesional", obtenerPanelProfesional);
router.get("/perfil", obtenerPerfil);
router.put("/perfil", cambiarPerfil);
router.put("/cambiar-password", cambiarPassword);

module.exports = router;

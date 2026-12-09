const express = require("express");
const verificarToken = require("../middlewares/verificarToken");
const { obtenerDisponibilidad, crearReserva } = require("../controllers/reserva.controller");

const router = express.Router();

router.use(verificarToken);
router.get("/disponibilidad", obtenerDisponibilidad);
router.post("/", crearReserva);

module.exports = router;

const pool = require("../config/db");

const INTERVALO_MINUTOS = 30;
const DIAS_SEMANA = ["Domingo", "Lunes", "Martes", "Miercoles", "Jueves", "Viernes", "Sabado"];

function errorHttp(status, message) {
    const error = new Error(message);
    error.status = status;
    return error;
}

function validarFecha(fecha) {
    if (typeof fecha !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
        return false;
    }

    const [anio, mes, dia] = fecha.split("-").map(Number);
    const fechaUtc = new Date(Date.UTC(anio, mes - 1, dia));
    return fechaUtc.getUTCFullYear() === anio &&
        fechaUtc.getUTCMonth() === mes - 1 &&
        fechaUtc.getUTCDate() === dia;
}

function minutosDesdeMedianoche(hora) {
    const coincidencia = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(String(hora || ""));
    if (!coincidencia) return null;
    return Number(coincidencia[1]) * 60 + Number(coincidencia[2]);
}

function horaDesdeMinutos(minutos) {
    const horas = String(Math.floor(minutos / 60)).padStart(2, "0");
    const minutosRestantes = String(minutos % 60).padStart(2, "0");
    return `${horas}:${minutosRestantes}`;
}

function obtenerDiaSemana(fecha) {
    const [anio, mes, dia] = fecha.split("-").map(Number);
    return DIAS_SEMANA[new Date(Date.UTC(anio, mes - 1, dia)).getUTCDay()];
}

function validarCliente(req, res) {
    if (String(req.usuario?.rol || "").toLowerCase() !== "cliente") {
        res.status(403).json({ mensaje: "Solo los clientes pueden reservar servicios." });
        return false;
    }
    return true;
}

async function consultarServicioDisponible(db, idServicio) {
    const [servicios] = await db.query(
        `SELECT s.id_servicio, s.servicio, s.precio, s.duracion_min, e.id_empleado,
                e.nom_empleado, e.ape_empleado, e.id_establecimiento, est.nom_est
         FROM servicio s
         INNER JOIN empleado e ON e.id_empleado = s.id_empleado
         INNER JOIN establecimiento est ON est.id_establecimiento = e.id_establecimiento
         WHERE s.id_servicio = ?
           AND e.estado_aprobacion = 'aprobado'
           AND est.estado = 1
         LIMIT 1`,
        [idServicio]
    );
    return servicios[0] || null;
}

async function obtenerDisponibilidad(req, res) {
    if (!validarCliente(req, res)) return;

    const idServicio = Number(req.query.id_servicio);
    const fecha = req.query.fecha;
    if (!Number.isInteger(idServicio) || idServicio < 1 || !validarFecha(fecha)) {
        return res.status(400).json({ mensaje: "Selecciona un servicio y una fecha válida." });
    }

    try {
        const [reloj] = await pool.query(
            "SELECT DATE_FORMAT(CURDATE(), '%Y-%m-%d') AS hoy, TIME_FORMAT(CURTIME(), '%H:%i') AS ahora"
        );
        if (fecha < reloj[0].hoy) {
            return res.status(400).json({ mensaje: "Selecciona una fecha de hoy en adelante." });
        }

        const servicio = await consultarServicioDisponible(pool, idServicio);
        if (!servicio) {
            return res.status(404).json({ mensaje: "El servicio no está disponible para reservar." });
        }

        const diaSemana = obtenerDiaSemana(fecha);
        const duracionMinutos = Math.max(10, Number(servicio.duracion_min) || 60);
        const [horarios] = await pool.query(
            `SELECT TIME_FORMAT(hora_inicio, '%H:%i') AS hora_inicio,
                    TIME_FORMAT(hora_fin, '%H:%i') AS hora_fin
             FROM horarios
             WHERE id_empleado = ? AND dia_semana = ? AND estado = 1
             ORDER BY hora_inicio`,
            [servicio.id_empleado, diaSemana]
        );
        const [reservas] = await pool.query(
            `SELECT TIME_FORMAT(r.hora_inicio, '%H:%i') AS hora_inicio,
                    TIME_FORMAT(r.hora_fin, '%H:%i') AS hora_fin
             FROM reserva r
             INNER JOIN servicio s ON s.id_servicio = r.id_servicio
             WHERE s.id_empleado = ? AND r.f_res = ?
               AND r.est_res IN ('pendiente', 'confirmada')`,
            [servicio.id_empleado, fecha]
        );

        const ahoraMinutos = fecha === reloj[0].hoy
            ? minutosDesdeMedianoche(reloj[0].ahora)
            : -1;
        const horasDisponibles = [];

        for (const horario of horarios) {
            const inicioHorario = minutosDesdeMedianoche(horario.hora_inicio);
            const finHorario = minutosDesdeMedianoche(horario.hora_fin);

            for (let inicio = inicioHorario; inicio + duracionMinutos <= finHorario; inicio += INTERVALO_MINUTOS) {
                const fin = inicio + duracionMinutos;
                const ocupado = reservas.some((reserva) => {
                    const inicioOcupado = minutosDesdeMedianoche(reserva.hora_inicio);
                    const finOcupado = minutosDesdeMedianoche(reserva.hora_fin);
                    return inicio < finOcupado && fin > inicioOcupado;
                });

                if (!ocupado && inicio > ahoraMinutos) {
                    horasDisponibles.push({
                        hora_inicio: horaDesdeMinutos(inicio),
                        hora_fin: horaDesdeMinutos(fin),
                    });
                }
            }
        }

        return res.json({
            fecha,
            duracion_minutos: duracionMinutos,
            intervalo_minutos: INTERVALO_MINUTOS,
            horas_disponibles: horasDisponibles,
        });
    } catch (error) {
        console.error("Error consultando disponibilidad de reservas:", error);
        return res.status(500).json({ mensaje: "No se pudo consultar la disponibilidad." });
    }
}

async function crearReserva(req, res) {
    if (!validarCliente(req, res)) return;

    const idServicio = Number(req.body?.id_servicio);
    const fecha = req.body?.fecha;
    const horaInicio = req.body?.hora_inicio;
    const inicioMinutos = minutosDesdeMedianoche(horaInicio);
    if (!Number.isInteger(idServicio) || idServicio < 1 ||
        !validarFecha(fecha) || inicioMinutos === null ||
        inicioMinutos % INTERVALO_MINUTOS !== 0) {
        return res.status(400).json({ mensaje: "Los datos de la reserva no son válidos." });
    }
    const diaSemana = obtenerDiaSemana(fecha);
    let conexion;

    try {
        conexion = await pool.getConnection();
        await conexion.beginTransaction();

        const [reloj] = await conexion.query(
            "SELECT DATE_FORMAT(CURDATE(), '%Y-%m-%d') AS hoy, TIME_FORMAT(CURTIME(), '%H:%i') AS ahora"
        );
        if (fecha < reloj[0].hoy ||
            (fecha === reloj[0].hoy && inicioMinutos <= minutosDesdeMedianoche(reloj[0].ahora))) {
            throw errorHttp(400, "La hora seleccionada ya pasó. Elige otro horario.");
        }

        const servicio = await consultarServicioDisponible(conexion, idServicio);
        if (!servicio) {
            throw errorHttp(404, "El servicio no está disponible para reservar.");
        }
        const duracionMinutos = Math.max(10, Number(servicio.duracion_min) || 60);
        if (inicioMinutos + duracionMinutos > 24 * 60) {
            throw errorHttp(400, "Los datos de la reserva no son válidos.");
        }
        const horaFin = horaDesdeMinutos(inicioMinutos + duracionMinutos);

        const [clientes] = await conexion.query(
            "SELECT id_cliente FROM cliente WHERE id_usuario = ? LIMIT 1",
            [req.usuario.id_usuario]
        );
        if (clientes.length === 0) {
            throw errorHttp(409, "Tu cuenta no tiene un perfil de cliente habilitado para reservar.");
        }

        const [horarios] = await conexion.query(
            `SELECT id_horario
             FROM horarios
             WHERE id_empleado = ? AND dia_semana = ? AND estado = 1
               AND hora_inicio <= ? AND hora_fin >= ?
             ORDER BY hora_inicio
             LIMIT 1
             FOR UPDATE`,
            [servicio.id_empleado, diaSemana, `${horaInicio}:00`, `${horaFin}:00`]
        );
        if (horarios.length === 0) {
            throw errorHttp(409, "Ese horario está fuera de las horas laborales del profesional.");
        }

        const [reservasOcupadas] = await conexion.query(
            `SELECT r.id_reserva
             FROM reserva r
             INNER JOIN servicio s ON s.id_servicio = r.id_servicio
             WHERE s.id_empleado = ? AND r.f_res = ?
               AND r.est_res IN ('pendiente', 'confirmada')
               AND r.hora_inicio < ? AND r.hora_fin > ?
             LIMIT 1`,
            [servicio.id_empleado, fecha, `${horaFin}:00`, `${horaInicio}:00`]
        );
        if (reservasOcupadas.length > 0) {
            throw errorHttp(409, "Ese horario acaba de ser reservado. Elige otra hora.");
        }

        const [resultado] = await conexion.query(
            `INSERT INTO reserva
                (cos_total, f_res, hora_inicio, hora_fin, id_cliente, id_servicio, est_res)
             VALUES (?, ?, ?, ?, ?, ?, 'pendiente')`,
            [servicio.precio, fecha, `${horaInicio}:00`, `${horaFin}:00`, clientes[0].id_cliente, idServicio]
        );

        await conexion.commit();
        return res.status(201).json({
            mensaje: "Tu solicitud de reserva fue enviada al establecimiento.",
            reserva: {
                id_reserva: resultado.insertId,
                servicio: servicio.servicio,
                establecimiento: servicio.nom_est,
                profesional: `${servicio.nom_empleado} ${servicio.ape_empleado}`,
                fecha,
                hora_inicio: horaInicio,
                hora_fin: horaFin,
                cos_total: servicio.precio,
                estado: "pendiente",
            },
        });
    } catch (error) {
        if (conexion) await conexion.rollback();
        if (error.status) {
            return res.status(error.status).json({ mensaje: error.message });
        }
        if (error.errno === 1644 || error.code === "ER_SIGNAL_EXCEPTION") {
            return res.status(409).json({
                mensaje: "Ese horario ya no está disponible o está fuera de las horas laborales.",
            });
        }
        console.error("Error creando reserva:", error);
        return res.status(500).json({ mensaje: "No se pudo crear la reserva." });
    } finally {
        if (conexion) conexion.release();
    }
}

module.exports = { obtenerDisponibilidad, crearReserva };

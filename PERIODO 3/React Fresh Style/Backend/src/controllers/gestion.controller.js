const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const pool = require("../config/db");

function exigirAdmin(req, res) {
    if (String(req.usuario?.rol || "").toLowerCase() !== "admin") {
        res.status(403).json({ mensaje: "Solo un administrador puede gestionar este contenido." });
        return false;
    }
    return true;
}

async function listarEstablecimientos(req, res) {
    if (!exigirAdmin(req, res)) return;
    try {
        const [establecimientos] = await pool.query(
            `SELECT est.* FROM establecimiento est
             WHERE NOT EXISTS (
                SELECT 1 FROM administrador_establecimiento own
                WHERE own.id_usuario = ?
             ) OR est.id_establecimiento IN (
                SELECT id_establecimiento FROM administrador_establecimiento
                WHERE id_usuario = ?
             )
             ORDER BY est.id_establecimiento`,
            [req.usuario.id_usuario, req.usuario.id_usuario]
        );
        return res.json({ establecimientos });
    } catch (error) {
        console.error("Error listando establecimientos:", error);
        return res.status(500).json({ mensaje: "No se pudieron cargar los establecimientos." });
    }
}

async function crearEstablecimiento(req, res) {
    if (!exigirAdmin(req, res)) return;
    const b = req.body || {};
    if (!String(b.nom_est || "").trim() || !String(b.direccion || "").trim()) {
        return res.status(400).json({ mensaje: "Nombre y dirección son obligatorios." });
    }
    const conexion = await pool.getConnection();
    try {
        await conexion.beginTransaction();
        const [resultado] = await conexion.query(
            `INSERT INTO establecimiento
             (nom_est, direccion, latitud, longitud, tel, descri, id_categoria, estado)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
            [b.nom_est.trim(), b.direccion.trim(), b.latitud ?? null, b.longitud ?? null,
             b.tel || "", b.descri || "", Number(b.id_categoria || 1), Number(b.estado ?? 1)]
        );
        await conexion.query(
            "INSERT INTO administrador_establecimiento (id_usuario, id_establecimiento) VALUES (?, ?)",
            [req.usuario.id_usuario, resultado.insertId]
        );
        await conexion.commit();
        const [filas] = await pool.query("SELECT * FROM establecimiento WHERE id_establecimiento = ?", [resultado.insertId]);
        return res.status(201).json({ establecimiento: filas[0] });
    } catch (error) {
        await conexion.rollback();
        console.error("Error creando establecimiento:", error);
        return res.status(500).json({ mensaje: "No se pudo registrar el establecimiento." });
    } finally {
        conexion.release();
    }
}

async function actualizarEstablecimiento(req, res) {
    if (!exigirAdmin(req, res)) return;
    const id = Number(req.params.id);
    const b = req.body || {};
    if (!Number.isInteger(id) || id < 1 ||
        !String(b.nom_est || "").trim() || !String(b.direccion || "").trim()) {
        return res.status(400).json({ mensaje: "Los datos del establecimiento no son válidos." });
    }
    try {
        const [resultado] = await pool.query(
            `UPDATE establecimiento SET nom_est=?, direccion=?, latitud=?, longitud=?,
             tel=?, descri=?, id_categoria=?, estado=? WHERE id_establecimiento=?`,
            [b.nom_est.trim(), b.direccion.trim(), b.latitud ?? null, b.longitud ?? null,
             b.tel || "", b.descri || "", Number(b.id_categoria || 1),
             Number(b.estado ?? 1), id]
        );
        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensaje: "No se encontró el establecimiento." });
        }
        const [filas] = await pool.query("SELECT * FROM establecimiento WHERE id_establecimiento=?", [id]);
        return res.json({ establecimiento: filas[0] });
    } catch (error) {
        console.error("Error actualizando establecimiento:", error);
        return res.status(500).json({ mensaje: "No se pudo actualizar el establecimiento." });
    }
}

async function eliminarEstablecimiento(req, res) {
    if (!exigirAdmin(req, res)) return;
    const id = Number(req.params.id);
    try {
        const [hijos] = await pool.query(
            "SELECT id_empleado FROM empleado WHERE id_establecimiento=? LIMIT 1",
            [id]
        );
        if (hijos.length) {
            return res.status(409).json({ mensaje: "Primero elimina o reasigna los profesionales del establecimiento." });
        }
        const [resultado] = await pool.query("DELETE FROM establecimiento WHERE id_establecimiento=?", [id]);
        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensaje: "No se encontró el establecimiento." });
        }
        return res.json({ mensaje: "Establecimiento eliminado." });
    } catch (error) {
        console.error("Error eliminando establecimiento:", error);
        return res.status(500).json({ mensaje: "No se pudo eliminar el establecimiento." });
    }
}

async function listarServicios(req, res) {
    if (!exigirAdmin(req, res)) return;
    try {
        const [servicios] = await pool.query(
            `SELECT s.* FROM servicio s
             INNER JOIN empleado e ON e.id_empleado=s.id_empleado
             WHERE NOT EXISTS (
                SELECT 1 FROM administrador_establecimiento own WHERE own.id_usuario=?
             ) OR e.id_establecimiento IN (
                SELECT id_establecimiento FROM administrador_establecimiento WHERE id_usuario=?
             )
             ORDER BY s.id_servicio`,
            [req.usuario.id_usuario, req.usuario.id_usuario]
        );
        return res.json({ servicios });
    } catch (error) {
        console.error("Error listando servicios:", error);
        return res.status(500).json({ mensaje: "No se pudieron cargar los servicios." });
    }
}

async function guardarServicio(req, res) {
    if (!exigirAdmin(req, res)) return;
    const id = Number(req.params.id || 0);
    const b = req.body || {};
    if (!String(b.servicio || "").trim() || !Number.isFinite(Number(b.precio)) ||
        !Number.isInteger(Number(b.id_empleado)) || Number(b.id_empleado) < 1) {
        return res.status(400).json({ mensaje: "Los datos del servicio no son válidos." });
    }
    try {
        if (id) {
            const [resultado] = await pool.query(
                "UPDATE servicio SET servicio=?, precio=?, duracion_min=?, id_empleado=? WHERE id_servicio=?",
                [b.servicio.trim(), Number(b.precio), Number(b.duracion_min || 60), Number(b.id_empleado), id]
            );
            if (resultado.affectedRows === 0) return res.status(404).json({ mensaje: "No se encontró el servicio." });
            const [filas] = await pool.query("SELECT * FROM servicio WHERE id_servicio=?", [id]);
            return res.json({ servicio: filas[0] });
        }
        const [resultado] = await pool.query(
            "INSERT INTO servicio (servicio, precio, duracion_min, id_empleado) VALUES (?, ?, ?, ?)",
            [b.servicio.trim(), Number(b.precio), Number(b.duracion_min || 60), Number(b.id_empleado)]
        );
        const [filas] = await pool.query("SELECT * FROM servicio WHERE id_servicio=?", [resultado.insertId]);
        return res.status(201).json({ servicio: filas[0] });
    } catch (error) {
        console.error("Error guardando servicio:", error);
        return res.status(500).json({ mensaje: "No se pudo guardar el servicio." });
    }
}

async function eliminarServicio(req, res) {
    if (!exigirAdmin(req, res)) return;
    const id = Number(req.params.id);
    try {
        const [reservas] = await pool.query("SELECT id_reserva FROM reserva WHERE id_servicio=? LIMIT 1", [id]);
        if (reservas.length) return res.status(409).json({ mensaje: "No puedes eliminar un servicio que tiene reservas." });
        const [resultado] = await pool.query("DELETE FROM servicio WHERE id_servicio=?", [id]);
        if (resultado.affectedRows === 0) return res.status(404).json({ mensaje: "No se encontró el servicio." });
        return res.json({ mensaje: "Servicio eliminado." });
    } catch (error) {
        console.error("Error eliminando servicio:", error);
        return res.status(500).json({ mensaje: "No se pudo eliminar el servicio." });
    }
}

async function listarReservas(req, res) {
    if (!exigirAdmin(req, res)) return;
    try {
        const [reservas] = await pool.query(
            `SELECT r.id_reserva, r.cos_total,
                    DATE_FORMAT(r.f_res,'%Y-%m-%d') AS f_res,
                    TIME_FORMAT(r.hora_inicio,'%H:%i') AS hora_inicio,
                    TIME_FORMAT(r.hora_fin,'%H:%i') AS hora_fin,
                    r.id_cliente, r.id_servicio, r.est_res
             FROM reserva r
             INNER JOIN servicio s ON s.id_servicio=r.id_servicio
             INNER JOIN empleado e ON e.id_empleado=s.id_empleado
             WHERE NOT EXISTS (
                SELECT 1 FROM administrador_establecimiento own WHERE own.id_usuario=?
             ) OR e.id_establecimiento IN (
                SELECT id_establecimiento FROM administrador_establecimiento WHERE id_usuario=?
             )
             ORDER BY r.f_res DESC, r.hora_inicio DESC`,
            [req.usuario.id_usuario, req.usuario.id_usuario]
        );
        return res.json({ reservas });
    } catch (error) {
        console.error("Error listando reservas:", error);
        return res.status(500).json({ mensaje: "No se pudieron cargar las reservas." });
    }
}

async function actualizarReserva(req, res) {
    if (!exigirAdmin(req, res)) return;
    const id = Number(req.params.id);
    const b = req.body || {};
    if (!Number.isInteger(id) || id < 1 ||
        !String(b.f_res || "").trim() || !String(b.hora_inicio || "").trim() ||
        !String(b.hora_fin || "").trim()) {
        return res.status(400).json({ mensaje: "Los datos de la reserva no son válidos." });
    }
    try {
        const [resultado] = await pool.query(
            `UPDATE reserva SET f_res=?, hora_inicio=?, hora_fin=?,
             cos_total=?, id_servicio=?, est_res=? WHERE id_reserva=?`,
            [b.f_res, `${b.hora_inicio}:00`, `${b.hora_fin}:00`, Number(b.cos_total || 0),
             Number(b.id_servicio), String(b.est_res || "pendiente"), id]
        );
        if (resultado.affectedRows === 0) return res.status(404).json({ mensaje: "No se encontró la reserva." });
        const [filas] = await pool.query(
            `SELECT r.*, DATE_FORMAT(r.f_res,'%Y-%m-%d') AS f_res,
             TIME_FORMAT(r.hora_inicio,'%H:%i') AS hora_inicio,
             TIME_FORMAT(r.hora_fin,'%H:%i') AS hora_fin
             FROM reserva r WHERE r.id_reserva=?`, [id]
        );
        return res.json({ reserva: filas[0] });
    } catch (error) {
        console.error("Error actualizando reserva:", error);
        return res.status(500).json({ mensaje: "No se pudo actualizar la reserva." });
    }
}

async function eliminarReserva(req, res) {
    if (!exigirAdmin(req, res)) return;
    const id = Number(req.params.id);
    try {
        const [resultado] = await pool.query("DELETE FROM reserva WHERE id_reserva=?", [id]);
        if (resultado.affectedRows === 0) return res.status(404).json({ mensaje: "No se encontró la reserva." });
        return res.json({ mensaje: "Reserva eliminada." });
    } catch (error) {
        console.error("Error eliminando reserva:", error);
        return res.status(500).json({ mensaje: "No se pudo eliminar la reserva." });
    }
}

async function crearEmpleado(req, res) {
    if (!exigirAdmin(req, res)) return;
    const b = req.body || {};
    const nombreUsuario = `${String(b.nom_empleado || "").trim().toLowerCase()}.${String(b.ape_empleado || "").trim().toLowerCase()}`.replace(/\s+/g, "");
    const email = String(b.cor_emp || "").trim().toLowerCase();
    const password = typeof b.password === "string" ? b.password : "";
    if (!String(b.nom_empleado || "").trim() || !String(b.ape_empleado || "").trim() ||
        !email || password.length < 8 || !Number.isInteger(Number(b.id_establecimiento))) {
        return res.status(400).json({ mensaje: "Completa los datos y usa una contraseña de al menos 8 caracteres." });
    }

    const conexion = await pool.getConnection();
    try {
        await conexion.beginTransaction();
        const [establecimiento] = await conexion.query(
            `SELECT est.id_establecimiento, est.plan_suscripcion
             FROM administrador_establecimiento own
             INNER JOIN establecimiento est ON est.id_establecimiento=own.id_establecimiento
             WHERE own.id_usuario=? AND est.id_establecimiento=?`,
            [req.usuario.id_usuario, Number(b.id_establecimiento)]
        );
        if (establecimiento.length === 0) {
            await conexion.rollback();
            return res.status(403).json({ mensaje: "No puedes registrar profesionales en este establecimiento." });
        }
        if (String(establecimiento[0].plan_suscripcion).toLowerCase() === "basico") {
            const [total] = await conexion.query(
                "SELECT COUNT(*) AS cantidad FROM empleado WHERE id_establecimiento=?",
                [Number(b.id_establecimiento)]
            );
            if (Number(total[0].cantidad) >= 3) {
                await conexion.rollback();
                return res.status(409).json({ mensaje: "El plan Básico permite hasta 3 profesionales. Elige el plan Pro para agregar más." });
            }
        }
        const passwordEncriptada = await bcrypt.hash(password, 10);
        const salt = crypto.randomBytes(16).toString("hex");
        const [usuario] = await conexion.query(
            "INSERT INTO usuarios (nombre_usuario, email, password, salt, rol) VALUES (?, ?, ?, ?, 'empleado')",
            [nombreUsuario, email, passwordEncriptada, salt]
        );
        const [empleado] = await conexion.query(
            `INSERT INTO empleado
             (nom_empleado, ape_empleado, tipo_documento, doc_emp, cor_emp, tel_emp,
              ser_emp, id_establecimiento, id_usuario, estado_aprobacion)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'aprobado')`,
            [b.nom_empleado.trim(), b.ape_empleado.trim(), b.tipo_documento || "CC",
             b.doc_emp || "", email, b.tel_emp || "", b.ser_emp || "",
             Number(b.id_establecimiento), usuario.insertId]
        );
        await conexion.commit();
        const [filas] = await pool.query("SELECT * FROM empleado WHERE id_empleado=?", [empleado.insertId]);
        return res.status(201).json({ empleado: filas[0] });
    } catch (error) {
        await conexion.rollback();
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({ mensaje: "El correo o nombre de usuario ya está registrado." });
        }
        console.error("Error creando profesional:", error);
        return res.status(500).json({ mensaje: "No se pudo registrar el profesional." });
    } finally {
        conexion.release();
    }
}

async function actualizarEmpleado(req, res) {
    if (!exigirAdmin(req, res)) return;
    const id = Number(req.params.id);
    const b = req.body || {};
    if (!Number.isInteger(id) || id < 1 ||
        !String(b.nom_empleado || "").trim() || !String(b.ape_empleado || "").trim()) {
        return res.status(400).json({ mensaje: "Los datos del profesional no son válidos." });
    }
    try {
        const [resultado] = await pool.query(
            `UPDATE empleado SET nom_empleado=?, ape_empleado=?, tipo_documento=?,
             doc_emp=?, cor_emp=?, tel_emp=?, ser_emp=?, id_establecimiento=?
             WHERE id_empleado=?`,
            [b.nom_empleado.trim(), b.ape_empleado.trim(), b.tipo_documento || "CC",
             b.doc_emp || "", b.cor_emp || "", b.tel_emp || "", b.ser_emp || "",
             Number(b.id_establecimiento), id]
        );
        if (resultado.affectedRows === 0) return res.status(404).json({ mensaje: "No se encontró el profesional." });
        const [filas] = await pool.query("SELECT * FROM empleado WHERE id_empleado=?", [id]);
        return res.json({ empleado: filas[0] });
    } catch (error) {
        console.error("Error actualizando profesional:", error);
        return res.status(500).json({ mensaje: "No se pudo actualizar el profesional." });
    }
}

async function eliminarEmpleado(req, res) {
    if (!exigirAdmin(req, res)) return;
    const id = Number(req.params.id);
    try {
        const [servicios] = await pool.query("SELECT id_servicio FROM servicio WHERE id_empleado=? LIMIT 1", [id]);
        if (servicios.length) return res.status(409).json({ mensaje: "Primero elimina los servicios asignados al profesional." });
        const [resultado] = await pool.query("DELETE FROM empleado WHERE id_empleado=?", [id]);
        if (resultado.affectedRows === 0) return res.status(404).json({ mensaje: "No se encontró el profesional." });
        return res.json({ mensaje: "Profesional eliminado." });
    } catch (error) {
        console.error("Error eliminando profesional:", error);
        return res.status(500).json({ mensaje: "No se pudo eliminar el profesional." });
    }
}

module.exports = {
    listarEstablecimientos,
    crearEstablecimiento,
    actualizarEstablecimiento,
    eliminarEstablecimiento,
    listarServicios,
    guardarServicio,
    eliminarServicio,
    listarReservas,
    actualizarReserva,
    eliminarReserva,
    crearEmpleado,
    actualizarEmpleado,
    eliminarEmpleado,
};

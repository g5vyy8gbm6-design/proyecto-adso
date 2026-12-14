const bcrypt = require("bcryptjs");
const pool = require("../config/db");

function exigirAdmin(req, res) {
    if (String(req.usuario?.rol || "").toLowerCase() !== "admin") {
        res.status(403).json({ mensaje: "Solo los administradores pueden gestionar usuarios." });
        return false;
    }
    return true;
}

async function listarUsuarios(req, res) {
    if (!exigirAdmin(req, res)) return;

    try {
        const [usuarios] = await pool.query(
            `SELECT id_usuario, nombre_usuario, email, rol, activo,
                    intentos_fallidos, bloqueado, ultimo_acceso, fecha_creacion
             FROM usuarios
             ORDER BY id_usuario`
        );
        return res.json({ usuarios });
    } catch (error) {
        console.error("Error listando usuarios:", error);
        return res.status(500).json({ mensaje: "No se pudieron cargar los usuarios." });
    }
}

async function actualizarEstado(req, res) {
    if (!exigirAdmin(req, res)) return;

    const idUsuario = Number(req.params.id);
    const activo = req.body?.activo;
    if (!Number.isInteger(idUsuario) || idUsuario < 1 ||
        ![0, 1, true, false].includes(activo)) {
        return res.status(400).json({ mensaje: "Los datos del usuario no son válidos." });
    }

    try {
        const [resultado] = await pool.query(
            "UPDATE usuarios SET activo = ? WHERE id_usuario = ?",
            [activo === true || activo === 1 ? 1 : 0, idUsuario]
        );
        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensaje: "No se encontró el usuario." });
        }
        return res.json({ mensaje: "Estado del usuario actualizado." });
    } catch (error) {
        console.error("Error actualizando el usuario:", error);
        return res.status(500).json({ mensaje: "No se pudo actualizar el usuario." });
    }
}

async function desbloquearUsuario(req, res) {
    if (!exigirAdmin(req, res)) return;

    const idUsuario = Number(req.params.id);
    if (!Number.isInteger(idUsuario) || idUsuario < 1) {
        return res.status(400).json({ mensaje: "El usuario indicado no es válido." });
    }

    try {
        const [resultado] = await pool.query(
            "UPDATE usuarios SET bloqueado = 0, intentos_fallidos = 0 WHERE id_usuario = ?",
            [idUsuario]
        );
        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensaje: "No se encontró el usuario." });
        }
        return res.json({ mensaje: "Usuario desbloqueado." });
    } catch (error) {
        console.error("Error desbloqueando el usuario:", error);
        return res.status(500).json({ mensaje: "No se pudo desbloquear el usuario." });
    }
}

async function obtenerPerfil(req, res) {
    try {
        const [usuarios] = await pool.query(
            `SELECT u.id_usuario, u.nombre_usuario, u.email, u.rol, u.activo,
                    u.bloqueado, u.intentos_fallidos, u.ultimo_acceso,
                    e.estado_aprobacion, e.ser_emp, e.id_establecimiento, est.nom_est
             FROM usuarios u
             LEFT JOIN empleado e ON e.id_usuario = u.id_usuario
             LEFT JOIN establecimiento est ON est.id_establecimiento = e.id_establecimiento
             WHERE u.id_usuario = ?
             LIMIT 1`,
            [req.usuario.id_usuario]
        );
        if (usuarios.length === 0) {
            return res.status(404).json({ mensaje: "No se encontró el perfil." });
        }

        const usuario = usuarios[0];
        return res.json({
            usuario: {
                id_usuario: usuario.id_usuario,
                nombre_usuario: usuario.nombre_usuario,
                email: usuario.email,
                rol: usuario.rol,
                estado_aprobacion: usuario.estado_aprobacion || null,
                especialidad: usuario.ser_emp || null,
                id_establecimiento: usuario.id_establecimiento || null,
                establecimiento: usuario.nom_est || null,
                activo: usuario.activo,
                bloqueado: usuario.bloqueado,
            },
        });
    } catch (error) {
        console.error("Error obteniendo el perfil:", error);
        return res.status(500).json({ mensaje: "No se pudo cargar el perfil." });
    }
}

async function obtenerPanelProfesional(req, res) {
    const rol = String(req.usuario?.rol || "").toLowerCase();
    if (!["empleado", "profesional"].includes(rol)) {
        return res.status(403).json({ mensaje: "Este panel es solo para profesionales." });
    }

    try {
        const [empleados] = await pool.query(
            `SELECT id_empleado, estado_aprobacion
             FROM empleado
             WHERE id_usuario = ?
             LIMIT 1`,
            [req.usuario.id_usuario]
        );
        if (empleados.length === 0) {
            return res.status(404).json({ mensaje: "No se encontró el perfil profesional." });
        }
        if (empleados[0].estado_aprobacion !== "aprobado") {
            return res.status(403).json({ mensaje: "El perfil profesional aún no está aprobado." });
        }

        const idEmpleado = empleados[0].id_empleado;
        const [horarios] = await pool.query(
            `SELECT dia_semana,
                    TIME_FORMAT(hora_inicio, '%H:%i') AS hora_inicio,
                    TIME_FORMAT(hora_fin, '%H:%i') AS hora_fin,
                    estado
             FROM horarios
             WHERE id_empleado = ?
             ORDER BY FIELD(dia_semana, 'Lunes', 'Martes', 'Miercoles',
                            'Jueves', 'Viernes', 'Sabado', 'Domingo')`,
            [idEmpleado]
        );
        const [reservas] = await pool.query(
            `SELECT r.id_reserva,
                    DATE_FORMAT(r.f_res, '%Y-%m-%d') AS f_res,
                    TIME_FORMAT(r.hora_inicio, '%H:%i') AS hora_inicio,
                    TIME_FORMAT(r.hora_fin, '%H:%i') AS hora_fin,
                    r.cos_total, r.est_res, s.servicio,
                    CONCAT_WS(' ', c.nom_cli, c.ape_cli) AS cliente,
                    est.nom_est AS establecimiento
             FROM reserva r
             INNER JOIN servicio s ON s.id_servicio = r.id_servicio
             INNER JOIN empleado e ON e.id_empleado = s.id_empleado
             INNER JOIN establecimiento est ON est.id_establecimiento = e.id_establecimiento
             LEFT JOIN cliente c ON c.id_cliente = r.id_cliente
             WHERE e.id_empleado = ?
             ORDER BY r.f_res, r.hora_inicio`,
            [idEmpleado]
        );

        return res.json({ horarios, reservas });
    } catch (error) {
        console.error("Error obteniendo el panel profesional:", error);
        return res.status(500).json({ mensaje: "No se pudo cargar el panel profesional." });
    }
}

async function modificarPerfil(req, res) {
    const nombreUsuario = typeof req.body?.nombre_usuario === "string"
        ? req.body.nombre_usuario.trim()
        : "";
    const email = typeof req.body?.email === "string"
        ? req.body.email.trim().toLowerCase()
        : "";

    if (!nombreUsuario || nombreUsuario.length > 50 ||
        !email || email.length > 100 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return res.status(400).json({ mensaje: "Los datos del perfil no son válidos." });
    }

    try {
        const [resultado] = await pool.query(
            "UPDATE usuarios SET nombre_usuario = ?, email = ? WHERE id_usuario = ?",
            [nombreUsuario, email, req.usuario.id_usuario]
        );
        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensaje: "No se encontró el perfil." });
        }
        return obtenerPerfil(req, res);
    } catch (error) {
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({ mensaje: "El nombre de usuario o correo ya está registrado." });
        }
        console.error("Error modificando el perfil:", error);
        return res.status(500).json({ mensaje: "No se pudo actualizar el perfil." });
    }
}

async function cambiarPassword(req, res) {
    const passwordActual = req.body?.password_actual;
    const nuevoPassword = req.body?.nuevo_password;
    if (typeof passwordActual !== "string" || typeof nuevoPassword !== "string" ||
        nuevoPassword.length < 8) {
        return res.status(400).json({ mensaje: "La nueva contraseña debe tener al menos 8 caracteres." });
    }

    try {
        const [usuarios] = await pool.query(
            "SELECT password, salt FROM usuarios WHERE id_usuario = ? LIMIT 1",
            [req.usuario.id_usuario]
        );
        if (usuarios.length === 0) {
            return res.status(404).json({ mensaje: "No se encontró el usuario." });
        }

        const usuario = usuarios[0];
        let coincide = false;
        if (/^\$2[aby]\$/.test(usuario.password)) {
            coincide = await bcrypt.compare(passwordActual, usuario.password);
        }
        if (!coincide) {
            return res.status(401).json({ mensaje: "La contraseña actual no es correcta." });
        }

        const passwordEncriptada = await bcrypt.hash(nuevoPassword, 10);
        await pool.query(
            "UPDATE usuarios SET password = ?, salt = ? WHERE id_usuario = ?",
            [passwordEncriptada, "", req.usuario.id_usuario]
        );
        return res.json({ mensaje: "Contraseña cambiada correctamente." });
    } catch (error) {
        console.error("Error cambiando la contraseña:", error);
        return res.status(500).json({ mensaje: "No se pudo cambiar la contraseña." });
    }
}

module.exports = {
    listarUsuarios,
    actualizarEstado,
    desbloquearUsuario,
    obtenerPerfil,
    obtenerPanelProfesional,
    cambiarPerfil: modificarPerfil,
    cambiarPassword,
};

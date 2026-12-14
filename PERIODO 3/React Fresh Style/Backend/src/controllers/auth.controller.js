/**
 * Aqui vive la logica de negocio del login: recibir email
 * y contraseña, buscar el usuario en mysql, comparar la contraseña
 * encriptada y devolver un token JWT si todo es correcto.
 * Las rutas (auth.routes.js) solo dicen "cuando llegue tal
 * peticion, llama a esta funcion"; la logica va aca (CRUD).
 */

// Libreria para encriptar y comparar la contraseña
const bcrypt = require("bcryptjs");
// Libreria para crear (firmar) tokens JWT de sesion
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
// pool para conexiones mysql configurado en config/db.js
const pool = require("../config/db");
// Carga las variables de .env (JWT_SECRET, JWT_EXPIRES_IN)
require("dotenv").config();

// post /api/auth/login
// Recibe {email, password} y devuelve {token, usuario} si son correctos
async function login(req, res) {
    try {
        // Extraemos el email y password del cuerpo (body) de la peticion,
        // que express.json() ya convirtio de JSON a objeto de javascript
        const { email, password } = req.body;

        // 1 validacion basica: que no llegue el formulario vacio
        if (typeof email !== "string" || !email.trim() ||
            typeof password !== "string" || !password) {
            return res.status(400).json({
                mensaje: "El correo y la contraseña son obligatorios" });
        }

        // 2 buscar el usuario por el email en la tabla usuarios
        // usamos "?" en la consulta (no concatenamos el email directo)
        // para evitar inyeccion SQL; mysql2 se encarga de escaparlo
        const [filas] = await pool.query(
            `SELECT u.id_usuario, u.nombre_usuario, u.email, u.password, u.salt, u.rol,
                    u.activo, u.bloqueado, u.intentos_fallidos,
                    e.estado_aprobacion, e.ser_emp, e.id_establecimiento, est.nom_est
             FROM usuarios u
             LEFT JOIN empleado e ON e.id_usuario = u.id_usuario
             LEFT JOIN establecimiento est ON est.id_establecimiento = e.id_establecimiento
             WHERE u.email = ? LIMIT 1`,
            [email.trim().toLowerCase()]
        );

        // Si no encuentro ninguna fila, el correo no existe
        if (filas.length === 0) {
            return res.status(401).json({
                mensaje: "Correo o contraseña incorrectos" });
        }

        // pool.query con SELECT siempre devuelve un arreglo de filas; como
        // buscamos por email (unico), nos quedamos con la primera y unica fila
        const usuario = filas[0];

        // si el usuario fue desactivado no dejamos iniciar sesion
        // aunque la contraseña sea correcta
        if (!Number(usuario.activo)) {
            return res.status(403).json({
                mensaje: "Este usuario esta desactivado. Contacte al administrador" });
        }

        if (Number(usuario.bloqueado)) {
            return res.status(403).json({
                mensaje: "Este usuario esta bloqueado. Contacte al administrador" });
        }

        /**
         * comparar la contraseña que envio el formulario con el hash
         * guardado en la base de datos. bcrypt.compare vuelve a aplicar
         * el mismo algoritmo y revisa si el resultado coincide; la
         * contraseña original nunca se puede desencriptar
         */
        const passwordCorrecta = /^\$2[aby]\$/.test(usuario.password)
            ? await bcrypt.compare(password, usuario.password)
            : verificarPasswordLegacy(password, usuario.password, usuario.salt);

        if (!passwordCorrecta) {
            await pool.query(
                `UPDATE usuarios
                 SET bloqueado = (intentos_fallidos >= 2),
                     intentos_fallidos = intentos_fallidos + 1
                 WHERE id_usuario = ?`,
                [usuario.id_usuario]
            );
            return res.status(401).json({
                mensaje: "Correo o contraseña incorrectos" });
        }

        await pool.query(
            `UPDATE usuarios
             SET intentos_fallidos = 0, ultimo_acceso = CURRENT_TIMESTAMP
             WHERE id_usuario = ?`,
            [usuario.id_usuario]
        );

        /**
         * generar el token JWT que el frontend guardara para
         * demostrar, en cada peticion futura, que ya inicio sesion
         */
        const token = jwt.sign(
            { id_usuario: usuario.id_usuario, email: usuario.email, rol: usuario.rol },
            process.env.JWT_SECRET, // firma secreta
            { expiresIn: process.env.JWT_EXPIRES_IN || "8h" } // tiempo de vida del token
        );

        /**
         * Responder token con los datos publicos del usuario
         * NUNCA se devuelve el hash de la contraseña al frontend
         */
        return res.json({
            token,
            usuario: {
                id_usuario: usuario.id_usuario,
                nombre_usuario: usuario.nombre_usuario,
                email: usuario.email,
                rol: usuario.rol,
                estado_aprobacion: usuario.estado_aprobacion || null,
                especialidad: usuario.ser_emp || null,
                id_establecimiento: usuario.id_establecimiento || null,
                establecimiento: usuario.nom_est || null,
            },
        });
    } catch (error) {
        // Cualquier error inesperado (por ejemplo mysql esta apagado)
        // cae aqui en vez de tumbar el servidor
        console.error("Error en login:", error);
        return res.status(500).json({
            mensaje: "Error del servidor al iniciar sesion"
        });
    }
}

async function registrar(req, res) {
    const {
        nombre_usuario,
        email,
        password,
        rol,
        nombre,
        apellido,
        telefono,
        tipo_documento,
        documento,
        id_establecimiento,
        servicio,
        nom_est,
        direccion,
        telefono_establecimiento,
        descripcion,
        id_categoria,
    } = req.body || {};

    const rolesPublicos = ["cliente", "admin", "empleado"];
    const rolNormalizado = typeof rol === "string" ? rol.trim().toLowerCase() : "";
    const camposComunes = [nombre_usuario, email, password, nombre, apellido, telefono, tipo_documento, documento];

    if (!rolesPublicos.includes(rolNormalizado) ||
        camposComunes.some((valor) => typeof valor !== "string" || !valor.trim())) {
        return res.status(400).json({ mensaje: "Completa los datos obligatorios del registro." });
    }

    if (nombre_usuario.trim().length > 50 || email.trim().length > 100 ||
        password.length < 8 || nombre.trim().length > 150 || apellido.trim().length > 150 ||
        telefono.trim().length > 20 || tipo_documento.trim().length > 20 ||
        documento.trim().length > 25) {
        return res.status(400).json({ mensaje: "Uno o más datos superan el tamaño permitido o la contraseña es muy corta." });
    }

    const emailNormalizado = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailNormalizado)) {
        return res.status(400).json({ mensaje: "Ingresa un correo electrónico válido." });
    }

    if (rolNormalizado === "admin" &&
        (typeof nom_est !== "string" || !nom_est.trim() ||
         typeof direccion !== "string" || !direccion.trim() ||
         !Number.isInteger(Number(id_categoria)))) {
        return res.status(400).json({ mensaje: "Completa los datos del establecimiento." });
    }

    if (rolNormalizado === "empleado" &&
        (!Number.isInteger(Number(id_establecimiento)) ||
         typeof servicio !== "string" || !servicio.trim())) {
        return res.status(400).json({ mensaje: "Selecciona un establecimiento e indica tu profesión." });
    }

    let conexion;
    try {
        conexion = await pool.getConnection();
        await conexion.beginTransaction();

        if (rolNormalizado === "admin") {
            const [categorias] = await conexion.query(
                "SELECT id_categoria FROM categoria_establecimiento WHERE id_categoria = ?",
                [Number(id_categoria)]
            );
            if (categorias.length === 0) {
                await conexion.rollback();
                return res.status(400).json({ mensaje: "Selecciona una categoría válida." });
            }
        } else if (rolNormalizado === "empleado") {
            const [establecimientos] = await conexion.query(
                "SELECT id_establecimiento FROM establecimiento WHERE id_establecimiento = ? AND estado = 1",
                [Number(id_establecimiento)]
            );
            if (establecimientos.length === 0) {
                await conexion.rollback();
                return res.status(400).json({ mensaje: "Selecciona un establecimiento activo." });
            }
        }

        const passwordEncriptada = await bcrypt.hash(password, 10);
        const salt = crypto.randomBytes(16).toString("hex");
        const [resultadoUsuario] = await conexion.query(
            `INSERT INTO usuarios (nombre_usuario, email, password, salt, rol)
             VALUES (?, ?, ?, ?, ?)`,
            [nombre_usuario.trim(), emailNormalizado, passwordEncriptada, salt, rolNormalizado]
        );
        const idUsuario = resultadoUsuario.insertId;
        const nombre = req.body.nombre.trim();
        const apellido = req.body.apellido.trim();
        const telefono = req.body.telefono.trim();
        const tipoDocumento = req.body.tipo_documento.trim();
        const documento = req.body.documento.trim();

        if (rolNormalizado === "cliente") {
            await conexion.query(
                `INSERT INTO cliente (nom_cli, ape_cli, tel_cli, cor_cli, tipo_documento, doc_cli, id_usuario)
                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                [nombre, apellido, telefono, emailNormalizado, tipoDocumento, documento, idUsuario]
            );
        } else if (rolNormalizado === "empleado") {
            await conexion.query(
                `INSERT INTO empleado
                    (nom_empleado, ape_empleado, tipo_documento, doc_emp, cor_emp, tel_emp,
                     ser_emp, id_establecimiento, id_usuario, estado_aprobacion)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'pendiente')`,
                [
                    nombre,
                    apellido,
                    tipoDocumento,
                    documento,
                    emailNormalizado,
                    telefono,
                    servicio.trim(),
                    Number(id_establecimiento),
                    idUsuario,
                ]
            );
        } else {
            const [resultadoEstablecimiento] = await conexion.query(
                `INSERT INTO establecimiento (nom_est, direccion, tel, descri, id_categoria, estado)
                 VALUES (?, ?, ?, ?, ?, 1)`,
                [
                    nom_est.trim(),
                    direccion.trim(),
                    typeof telefono_establecimiento === "string" && telefono_establecimiento.trim()
                        ? telefono_establecimiento.trim()
                        : telefono,
                    typeof descripcion === "string" ? descripcion.trim().slice(0, 300) : "",
                    Number(id_categoria),
                ]
            );
            await conexion.query(
                `INSERT INTO administrador_establecimiento (id_usuario, id_establecimiento)
                 VALUES (?, ?)`,
                [idUsuario, resultadoEstablecimiento.insertId]
            );
        }

        await conexion.commit();
        return res.status(201).json({
            mensaje: rolNormalizado === "empleado"
                ? "Registro enviado. El establecimiento debe aprobar tu solicitud antes de habilitar el panel."
                : "La cuenta se creó correctamente.",
            usuario: {
                id_usuario: idUsuario,
                nombre_usuario: nombre_usuario.trim(),
                email: emailNormalizado,
                rol: rolNormalizado,
                estado_aprobacion: rolNormalizado === "empleado" ? "pendiente" : null,
            },
        });
    } catch (error) {
        if (conexion) {
            await conexion.rollback();
        }
        if (error.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
                mensaje: "El correo, nombre de usuario o documento ya está registrado.",
            });
        }
        if (error.code === "ER_NO_REFERENCED_ROW_2") {
            return res.status(400).json({ mensaje: "La categoría o el establecimiento seleccionado no existe." });
        }
        console.error("Error en el registro:", error);
        return res.status(500).json({ mensaje: "Error del servidor al crear la cuenta." });
    } finally {
        if (conexion) {
            conexion.release();
        }
    }
}

async function obtenerOpcionesRegistro(req, res) {
    try {
        const [categorias] = await pool.query(
            "SELECT id_categoria, categoria FROM categoria_establecimiento ORDER BY categoria"
        );
        const [establecimientos] = await pool.query(
            `SELECT id_establecimiento, nom_est
             FROM establecimiento WHERE estado = 1 ORDER BY nom_est`
        );
        return res.json({ categorias, establecimientos });
    } catch (error) {
        console.error("Error consultando opciones de registro:", error);
        return res.status(500).json({ mensaje: "No se pudieron cargar las opciones de registro." });
    }
}

async function listarEstablecimientos(req, res) {
    try {
        const [establecimientos] = await pool.query(
            `SELECT est.id_establecimiento, est.nom_est, est.direccion, est.tel, est.descri,
                    cat.categoria,
                    COUNT(DISTINCT s.id_servicio) AS cantidad_servicios,
                    MIN(s.precio) AS precio_desde
             FROM establecimiento est
             LEFT JOIN categoria_establecimiento cat ON cat.id_categoria = est.id_categoria
             LEFT JOIN empleado e
                ON e.id_establecimiento = est.id_establecimiento
               AND e.estado_aprobacion = 'aprobado'
             LEFT JOIN servicio s ON s.id_empleado = e.id_empleado
             WHERE est.estado = 1
             GROUP BY est.id_establecimiento, est.nom_est, est.direccion, est.tel,
                      est.descri, cat.categoria
             ORDER BY est.nom_est`
        );
        return res.json({ establecimientos });
    } catch (error) {
        console.error("Error consultando establecimientos:", error);
        return res.status(500).json({ mensaje: "No se pudieron cargar los establecimientos." });
    }
}

async function obtenerEstablecimiento(req, res) {
    const idEstablecimiento = Number(req.params.id);
    if (!Number.isInteger(idEstablecimiento) || idEstablecimiento < 1) {
        return res.status(400).json({ mensaje: "El establecimiento indicado no es válido." });
    }

    try {
        const [establecimientos] = await pool.query(
            `SELECT est.id_establecimiento, est.nom_est, est.direccion, est.tel, est.descri,
                    cat.categoria
             FROM establecimiento est
             LEFT JOIN categoria_establecimiento cat ON cat.id_categoria = est.id_categoria
             WHERE est.id_establecimiento = ? AND est.estado = 1
             LIMIT 1`,
            [idEstablecimiento]
        );
        if (establecimientos.length === 0) {
            return res.status(404).json({ mensaje: "No se encontró el establecimiento." });
        }

        const [servicios] = await pool.query(
            `SELECT s.id_servicio, s.servicio, s.precio,
                    e.id_empleado, e.nom_empleado, e.ape_empleado, e.ser_emp
             FROM servicio s
             INNER JOIN empleado e ON e.id_empleado = s.id_empleado
             WHERE e.id_establecimiento = ? AND e.estado_aprobacion = 'aprobado'
             ORDER BY s.servicio`,
            [idEstablecimiento]
        );
        return res.json({ establecimiento: establecimientos[0], servicios });
    } catch (error) {
        console.error("Error consultando el detalle del establecimiento:", error);
        return res.status(500).json({ mensaje: "No se pudo cargar el establecimiento." });
    }
}

async function obtenerEstablecimientosAdministrados(req, res) {
    if (String(req.usuario?.rol).toLowerCase() !== "admin") {
        return res.status(403).json({ mensaje: "Solo los administradores de negocio pueden consultar esta información." });
    }

    try {
        const [establecimientos] = await pool.query(
            `SELECT est.id_establecimiento, est.nom_est, est.direccion, est.tel,
                    est.descri, est.id_categoria, est.estado, cat.categoria
             FROM administrador_establecimiento own
             INNER JOIN establecimiento est ON est.id_establecimiento = own.id_establecimiento
             LEFT JOIN categoria_establecimiento cat ON cat.id_categoria = est.id_categoria
             WHERE own.id_usuario = ?
             ORDER BY est.nom_est`,
            [req.usuario.id_usuario]
        );
        return res.json({ establecimientos });
    } catch (error) {
        console.error("Error consultando establecimientos administrados:", error);
        return res.status(500).json({ mensaje: "No se pudieron cargar tus establecimientos." });
    }
}

async function obtenerProfesionalesPendientes(req, res) {
    if (String(req.usuario?.rol).toLowerCase() !== "admin") {
        return res.status(403).json({ mensaje: "Solo un administrador puede revisar estas solicitudes." });
    }

    try {
        // Los administradores de negocio revisan sus locales; el administrador seed puede revisar todos.
        const [profesionales] = await pool.query(
            `SELECT e.id_empleado, e.nom_empleado, e.ape_empleado, e.cor_emp,
                    e.tel_emp, e.ser_emp, e.id_establecimiento, est.nom_est
             FROM empleado e
             INNER JOIN establecimiento est ON est.id_establecimiento = e.id_establecimiento
             WHERE e.estado_aprobacion = 'pendiente'
               AND (
                    NOT EXISTS (
                        SELECT 1 FROM administrador_establecimiento own
                        WHERE own.id_usuario = ?
                    )
                    OR e.id_establecimiento IN (
                        SELECT owned.id_establecimiento
                        FROM administrador_establecimiento owned
                        WHERE owned.id_usuario = ?
                    )
               )
             ORDER BY e.id_empleado DESC`,
            [req.usuario.id_usuario, req.usuario.id_usuario]
        );
        return res.json({ profesionales });
    } catch (error) {
        console.error("Error consultando profesionales pendientes:", error);
        return res.status(500).json({ mensaje: "No se pudieron cargar las solicitudes." });
    }
}

async function actualizarEstadoProfesional(req, res) {
    if (String(req.usuario?.rol).toLowerCase() !== "admin") {
        return res.status(403).json({ mensaje: "Solo un administrador puede revisar estas solicitudes." });
    }

    const idEmpleado = Number(req.params.id);
    const { estado } = req.body || {};
    if (!Number.isInteger(idEmpleado) || idEmpleado < 1 ||
        !["aprobado", "rechazado"].includes(estado)) {
        return res.status(400).json({ mensaje: "La solicitud o el estado indicados no son válidos." });
    }

    try {
        const [resultado] = await pool.query(
            `UPDATE empleado e
             SET e.estado_aprobacion = ?
             WHERE e.id_empleado = ? AND e.estado_aprobacion = 'pendiente'
               AND (
                    NOT EXISTS (
                        SELECT 1 FROM administrador_establecimiento own
                        WHERE own.id_usuario = ?
                    )
                    OR e.id_establecimiento IN (
                        SELECT owned.id_establecimiento
                        FROM administrador_establecimiento owned
                        WHERE owned.id_usuario = ?
                    )
               )`,
            [estado, idEmpleado, req.usuario.id_usuario, req.usuario.id_usuario]
        );
        if (resultado.affectedRows === 0) {
            return res.status(404).json({ mensaje: "No se encontró una solicitud pendiente de tu establecimiento." });
        }
        const mensaje = estado === "aprobado" ? "Solicitud aprobada." : "Solicitud rechazada.";
        return res.json({ mensaje });
    } catch (error) {
        console.error("Error actualizando la solicitud profesional:", error);
        return res.status(500).json({ mensaje: "No se pudo actualizar la solicitud." });
    }
}

function verificarPasswordLegacy(password, hash, salt) {
    if (typeof hash !== "string" || !/^[a-f\d]{64}$/i.test(hash) ||
        typeof salt !== "string" || !salt) {
        return false;
    }

    const hashCalculado = crypto.createHash("sha256")
        .update(`${salt}${password}`)
        .digest();

    return crypto.timingSafeEqual(hashCalculado, Buffer.from(hash, "hex"));
}

// GET /api/auth/perfil
// Ruta protegida de ejemplo: solo responde si el middleware
// verificarToken confirmo que el token es valido
async function perfil(req, res) {
    // req.usuario fue puesto por el middleware verificarToken
    return res.json({ usuario: req.usuario });
}

// Exportamos ambas funciones para que auth.routes.js pueda conectarlas
// con las urls correspondientes
module.exports = {
    login,
    registrar,
    obtenerOpcionesRegistro,
    listarEstablecimientos,
    obtenerEstablecimiento,
    obtenerEstablecimientosAdministrados,
    obtenerProfesionalesPendientes,
    actualizarEstadoProfesional,
    perfil,
};
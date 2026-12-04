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
            `SELECT id_usuario, nombre_usuario, email, password, salt, rol,
                    activo, bloqueado, intentos_fallidos
             FROM usuarios WHERE email = ? LIMIT 1`,
            [email.trim()]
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
module.exports = { login, perfil };
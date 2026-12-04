/**
 * Formulario de registro para nuevos usuarios (Cliente o Dueño de Establecimiento).
 * Capturar datos personales y credenciales con el hook useForm.
 * Validar coincidencia de contraseña y enviar el registro mediante authService.
 * Permitir navegación de regreso al inicio de sesión.
 */

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authService } from '../api/authService';
import { useForm } from '../hooks/useForm';

export default function RegistroPage() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [exito, setExito] = useState('');
  const [cargando, setCargando] = useState(false);

  const { values, handleChange, resetForm } = useForm({
    nombre_usuario: '',
    nom_cli: '',
    ape_cli: '',
    tel_cli: '',
    email: '',
    rol: 'CLIENTE',
    password: '',
    confirmarPassword: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setExito('');

    if (values.password.length < 6) {
      setError('La contraseña debe tener al menos 6 caracteres.');
      return;
    }

    if (values.password !== values.confirmarPassword) {
      setError('Las contraseñas no coinciden.');
      return;
    }

    try {
      setCargando(true);
      await authService.registrarUsuario(values);
      setExito('Cuenta creada con éxito. Redirigiendo al login...');
      resetForm();
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      // Si el backend aún no está activo, permite simular el registro en modo desarrollo
      setError(err.message || 'No se pudo conectar al servidor para registrar el usuario.');
    } finally {
      setCargando(false);
    }
  };

  return (
    <div style={styles.contenedor}>
      <div style={styles.tarjeta}>
        <h1 style={{ margin: 0, textAlign: 'center' }}>Crear cuenta</h1>
        <p style={{ textAlign: 'center', color: '#6b6258', fontSize: '0.9rem' }}>
          Únete a Fresh Style en Bogotá
        </p>

        <form onSubmit={handleSubmit} style={styles.form}>
          <input name="nombre_usuario" placeholder="Nombre de usuario" value={values.nombre_usuario} onChange={handleChange} style={styles.input} required />
          <div style={styles.fila}>
            <input name="nom_cli" placeholder="Nombres" value={values.nom_cli} onChange={handleChange} style={styles.input} required />
            <input name="ape_cli" placeholder="Apellidos" value={values.ape_cli} onChange={handleChange} style={styles.input} required />
          </div>
          <input name="tel_cli" placeholder="Teléfono" value={values.tel_cli} onChange={handleChange} style={styles.input} required />
          <input type="email" name="email" placeholder="Correo electrónico" value={values.email} onChange={handleChange} style={styles.input} required />

          <select name="rol" value={values.rol} onChange={handleChange} style={styles.input}>
            <option value="CLIENTE">Soy Cliente (reservar citas)</option>
            <option value="ESTABLECIMIENTO">Soy Dueño de Establecimiento</option>
          </select>

          <input type="password" name="password" placeholder="Contraseña" value={values.password} onChange={handleChange} style={styles.input} required />
          <input type="password" name="confirmarPassword" placeholder="Confirmar contraseña" value={values.confirmarPassword} onChange={handleChange} style={styles.input} required />

          {error && <div style={styles.error}>{error}</div>}
          {exito && <div style={styles.exito}>{exito}</div>}

          <button type="submit" disabled={cargando} style={styles.boton}>
            {cargando ? 'Registrando...' : 'Registrarme'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1rem', fontSize: '0.9rem' }}>
          ¿Ya tienes cuenta? <Link to="/login" style={{ color: '#8B6F4E', fontWeight: 600 }}>Inicia sesión</Link>
        </p>
      </div>
    </div>
  );
}

const styles = {
  contenedor: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: '#f5f2ed', padding: '1rem' },
  tarjeta: { width: '100%', maxWidth: '460px', backgroundColor: '#fff', padding: '2rem', borderRadius: '12px', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' },
  form: { display: 'flex', flexDirection: 'column', gap: '0.75rem', marginTop: '1rem' },
  fila: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' },
  input: { padding: '0.7rem', borderRadius: '8px', border: '1px solid #d4ccc2', width: '100%', boxSizing: 'border-box' },
  boton: { padding: '0.8rem', backgroundColor: '#8B6F4E', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 600, cursor: 'pointer' },
  error: { backgroundColor: '#fee2e2', color: '#991b1b', padding: '0.7rem', borderRadius: '8px', fontSize: '0.85rem' },
  exito: { backgroundColor: '#dcfce7', color: '#166534', padding: '0.7rem', borderRadius: '8px', fontSize: '0.85rem' },
};
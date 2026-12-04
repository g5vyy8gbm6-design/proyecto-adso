function EstadoBadge({ estado }) {
  const clave = String(estado || '').toLowerCase().trim();

  const configuracion = {
    pendiente: { clase: 'badge bg-warning text-dark', texto: 'Pendiente' },
    confirmada: { clase: 'badge bg-primary', texto: 'Confirmada' },
    completada: { clase: 'badge bg-success', texto: 'Completada' },
    cancelada: { clase: 'badge bg-danger', texto: 'Cancelada' },
    activo: { clase: 'badge bg-success', texto: 'Activo' },
    activa: { clase: 'badge bg-success', texto: 'Activa' },
    inactivo: { clase: 'badge bg-secondary', texto: 'Inactivo' },
    bloqueado: { clase: 'badge bg-danger', texto: 'Bloqueado' },
  };

  const actual = configuracion[clave] || {
    clase: 'badge bg-secondary',
    texto: estado || 'Sin estado',
  };

  return <span className={actual.clase}>{actual.texto}</span>;
}

export default EstadoBadge;

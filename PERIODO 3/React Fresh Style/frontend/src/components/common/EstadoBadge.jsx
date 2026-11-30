/**
 * insignia de estado reutilizable basada en Bootstrap para Fresh Style.
 * recibe un estado (como los de reservas, establecimientos, empleados o usuarios)
 * y devuelve un badge con el color y texto legible para identificar
 * rapidamente esu condicion actual en tablas tarjetas o paneles
 */

//muestra el estado de una reserva: "Pendiente", "Confirmada" 
// "Cancelada", "pendiente", "actio o inactiva").
function EstadoBadge({estado}) {
    const clave = String(estado || '').toLowerCase().trim // limpiar y estandarizar texto (cadenas de caracteres o strings)
    
    //crea un diccionario de estilos y textos que le dice al componente de que color ver
    const configuracion = {
        pendiente: { clase: 'badge bg-warning text-dark', texto: 'Pendiente' },
        confirmada: {clase: 'badge bd primary', texto: 'Confirmada'},
        completada: {clase: 'badge bg-success', texto: 'Completada'},    
        cancelada: {clase: 'badge bg-danger', texto: 'Cancelada'},
        activa: {clase: 'badge bg-success', texto: 'Activa'},
        inactivo: {clase: 'badge bg-secondary', texto: 'Inactivo'},
        bloqueado: {clase: 'badge bg-danger', texto: 'Bloqueado'},
};

//busca em la lista el color y texto que le configuraron al estado actual
const actual = configuracion[clave] || {
    clase: 'bg-secondary',
    etiqueta: estado || 'Sin estado',
};

//dibuja en pantalla la etiqueta de color que se eligieron en la const configuracion
return <span className={'badge ${actual.clase}'}>{actual.etiqueta}</span>;
}

//exportamos
export default EstadoBadge;

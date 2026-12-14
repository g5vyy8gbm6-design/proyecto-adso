import { useState } from 'react';

const DIAS_SEMANA = [
  'Lunes',
  'Martes',
  'Miercoles',
  'Jueves',
  'Viernes',
  'Sabado',
  'Domingo',
];

function normalizarHora(hora) {
  return String(hora || '').slice(0, 5);
}

function crearSemanaInicial(horariosEmpleado) {
  return DIAS_SEMANA.reduce((semana, dia) => {
    const horario = horariosEmpleado.find((item) => item.dia_semana === dia);
    const jornadaActiva = horariosEmpleado.find(
      (item) => item.dia_semana === dia && Number(item.estado ?? 1) === 1
    );

    semana[dia] = {
      trabaja: Boolean(jornadaActiva),
      hora_inicio: normalizarHora(horario?.hora_inicio) || '08:00',
      hora_fin: normalizarHora(horario?.hora_fin) || '17:00',
      id_horario: horario?.id_horario,
    };
    return semana;
  }, {});
}

function HorarioFormModal({
  mostrar,
  idEmpleado,
  empleadoNombre = 'Profesional',
  horariosEmpleado = [],
  onGuardar,
  onCerrar,
}) {
  const [semana, setSemana] = useState(() => crearSemanaInicial(horariosEmpleado));
  const [diaDescanso, setDiaDescanso] = useState(
    () => horariosEmpleado.find((horario) => Number(horario.estado) === 0)?.dia_semana || ''
  );
  const [error, setError] = useState('');

  if (!mostrar) return null;

  const diasLaborales = DIAS_SEMANA.filter(
    (dia) => dia !== diaDescanso && semana[dia].trabaja
  );

  const cambiarJornada = (dia, trabaja) => {
    setError('');
    setSemana((actual) => ({
      ...actual,
      [dia]: { ...actual[dia], trabaja },
    }));
  };

  const cambiarHora = (dia, campo, valor) => {
    setError('');
    setSemana((actual) => ({
      ...actual,
      [dia]: { ...actual[dia], [campo]: valor },
    }));
  };

  const guardarSemana = (event) => {
    event.preventDefault();

    if (!diaDescanso) {
      return;
    }

    if (diasLaborales.length === 0) {
      setError('Asigna al menos una jornada de trabajo además del día de descanso.');
      return;
    }

    const jornadaInvalida = diasLaborales.find(
      (dia) => !semana[dia].hora_inicio || !semana[dia].hora_fin ||
        semana[dia].hora_fin <= semana[dia].hora_inicio
    );
    if (jornadaInvalida) {
      setError(`Revisa las horas de inicio y fin del ${jornadaInvalida}.`);
      return;
    }

    const registros = DIAS_SEMANA
      .filter((dia) => dia === diaDescanso || semana[dia].trabaja)
      .map((dia) => ({
        ...(semana[dia].id_horario ? { id_horario: semana[dia].id_horario } : {}),
        id_empleado: Number(idEmpleado),
        dia_semana: dia,
        hora_inicio: semana[dia].hora_inicio,
        hora_fin: semana[dia].hora_fin,
        estado: dia === diaDescanso ? 0 : 1,
      }));

    onGuardar?.(registros);
  };

  return (
    <>
      <div className="modal-backdrop fade show" />
      <div
        className="modal fade show"
        style={{ display: 'block' }}
        tabIndex="-1"
        role="dialog"
        aria-modal="true"
        aria-labelledby="horario-semanal-titulo"
      >
        <div className="modal-dialog modal-dialog-centered modal-xl">
          <div className="modal-content">
            <div className="modal-header">
              <div>
                <h2 className="modal-title fs-5 fw-bold" id="horario-semanal-titulo">
                  Horario semanal
                </h2>
                <p className="text-muted small mb-0">{empleadoNombre}</p>
              </div>
              <button
                type="button"
                className="btn-close"
                aria-label="Cerrar"
                onClick={onCerrar}
              />
            </div>

            <form onSubmit={guardarSemana}>
              <div className="modal-body">
                <div className="weekly-schedule-guidance">
                  <i className="bi bi-calendar2-check" aria-hidden="true" />
                  <span>
                    Elige el día de descanso y configura cada jornada. Puedes cambiarlo cuando quieras. Se permiten hasta seis días de trabajo por semana.
                  </span>
                </div>

                <p className="weekly-schedule-summary" aria-live="polite">
                  {diaDescanso
                    ? `${diasLaborales.length} ${diasLaborales.length === 1 ? 'jornada' : 'jornadas'} asignadas · Descanso: ${diaDescanso}`
                    : 'No hay un día de descanso seleccionado.'}
                </p>

                <label className="weekly-schedule-rest-picker" htmlFor="dia-descanso-semanal">
                  <span>Día de descanso semanal</span>
                  <select
                    id="dia-descanso-semanal"
                    className="form-select"
                    value={diaDescanso}
                    aria-invalid={!diaDescanso}
                    onChange={(event) => {
                      setError('');
                      setDiaDescanso(event.target.value);
                    }}
                  >
                    <option value="">Selecciona un día de descanso</option>
                    {DIAS_SEMANA.map((dia) => (
                      <option key={dia} value={dia}>{dia}</option>
                    ))}
                  </select>
                </label>

                {!diaDescanso && (
                  <div className="weekly-schedule-rest-warning" id="weekly-schedule-rest-warning" role="alert">
                    <i className="bi bi-exclamation-triangle-fill" aria-hidden="true" />
                    <span>
                      ¡Explotación laboral! Debes asignar al menos un día de descanso semanal para guardar el horario.
                    </span>
                  </div>
                )}

                {error && <div className="alert alert-danger py-2 small" role="alert">{error}</div>}

                <div className="weekly-schedule-list">
                  <div className="weekly-schedule-heading" aria-hidden="true">
                    <span>Día</span>
                    <span>Jornada</span>
                    <span>Inicio</span>
                    <span>Fin</span>
                  </div>

                  {DIAS_SEMANA.map((dia) => {
                    const esDescanso = diaDescanso === dia;
                    const jornadaActiva = dia !== diaDescanso && semana[dia].trabaja;
                    const sufijo = dia.toLowerCase();

                    return (
                      <div
                        className={`weekly-schedule-row ${esDescanso ? 'is-rest-day' : ''}`}
                        key={dia}
                      >
                        <div className="weekly-schedule-day">
                          <strong>{dia}</strong>
                          {esDescanso && <span className="weekly-schedule-rest-badge">Descanso</span>}
                        </div>

                        {esDescanso ? (
                          <span className="weekly-schedule-toggle weekly-schedule-rest-note">
                            Día de descanso
                          </span>
                        ) : (
                          <label className="weekly-schedule-toggle" htmlFor={`trabaja-${sufijo}`}>
                            <input
                              id={`trabaja-${sufijo}`}
                              type="checkbox"
                              checked={jornadaActiva}
                              onChange={(event) => cambiarJornada(dia, event.target.checked)}
                            />
                            <span>Asignar jornada</span>
                          </label>
                        )}

                        <label className="weekly-schedule-time" htmlFor={`inicio-${sufijo}`}>
                          <span>Hora inicio</span>
                          <input
                            id={`inicio-${sufijo}`}
                            type="time"
                            className="form-control"
                            value={semana[dia].hora_inicio}
                            disabled={!jornadaActiva}
                            required={jornadaActiva}
                            onChange={(event) => cambiarHora(dia, 'hora_inicio', event.target.value)}
                          />
                        </label>

                        <label className="weekly-schedule-time" htmlFor={`fin-${sufijo}`}>
                          <span>Hora fin</span>
                          <input
                            id={`fin-${sufijo}`}
                            type="time"
                            className="form-control"
                            value={semana[dia].hora_fin}
                            disabled={!jornadaActiva}
                            required={jornadaActiva}
                            onChange={(event) => cambiarHora(dia, 'hora_fin', event.target.value)}
                          />
                        </label>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={onCerrar}>
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="btn text-white weekly-schedule-save"
                  disabled={!diaDescanso}
                >
                  Guardar horario semanal
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </>
  );
}

export default HorarioFormModal;

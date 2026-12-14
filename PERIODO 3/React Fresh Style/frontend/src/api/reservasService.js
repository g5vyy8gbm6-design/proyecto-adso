import axiosClient from './axiosClient';

export const reservasService = {
  obtenerDisponibilidad(idServicio, fecha) {
    return axiosClient.get('/reservas/disponibilidad', {
      params: { id_servicio: idServicio, fecha },
    });
  },

  crearReserva({ id_servicio, fecha, hora_inicio }) {
    return axiosClient.post('/reservas', { id_servicio, fecha, hora_inicio });
  },
};

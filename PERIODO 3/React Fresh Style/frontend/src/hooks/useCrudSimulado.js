/**
 * Hook personalizado para simular operaciones CRUD completas en memoria y localStorage
 * Carga datos iniciales o recupera registros guardados previamente en el navegador
 * permite crear, consultar por id, actualizar y eliminar registros de cualquier modulo (usuarios, servicios, establecimiento, empleados o reservas)
 * Persiste automaticamnete cada cambio en localStorage y ofrece un reinicio a los datos base
 */
import { useEffect, useState } from 'react';

export function useCrudSimulado(storageKey, datosIniciales = [], campoId = 'id') {
  // Inicializa el estado leyendo localStorage; si no hay nada guardado, usa datosIniciales
  const [items, setItems] = useState(() => {
    try {
      const guardado = localStorage.getItem(storageKey);
      return guardado ? JSON.parse(guardado) : datosIniciales;
    } catch {
      return datosIniciales;
    }
  });

  // Cada vez que cambie la lista de items, guarda una copia actualizada en localStorage
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(items));
    } catch (error) {
      console.error(`Error guardando ${storageKey} en localStorage:`, error);
    }
  }, [storageKey, items]);

  // CREATE: agrega un nuevo registro generando un ID consecutivo automático
  const crear = (nuevoRegistro) => {
    const idsExistentes = items.map((item) => Number(item[campoId]) || 0);
    const nuevoId = idsExistentes.length > 0 ? Math.max(...idsExistentes) + 1 : 1;

    const registroConId = {
      ...nuevoRegistro,
      [campoId]: nuevoRegistro[campoId] ?? nuevoId,
    };

    setItems((prev) => [...prev, registroConId]);
    return registroConId;
  };

  // READ (uno): busca un registro específico por su llave primaria
  const obtenerPorId = (id) => {
    return items.find((item) => item[campoId] === id) || null;
  };

  // UPDATE: actualiza solo los campos enviados del registro que coincida con el ID
  const actualizar = (id, cambios) => {
    setItems((prev) =>
      prev.map((item) =>
        item[campoId] === id ? { ...item, ...cambios } : item
      )
    );
  };

  // DELETE: elimina el registro cuyo ID coincida
  const eliminar = (id) => {
    setItems((prev) => prev.filter((item) => item[campoId] !== id));
  };

  // Restaura los datos de prueba originales (útil durante demos o pruebas)
  const resetear = () => {
    setItems(datosIniciales);
    localStorage.setItem(storageKey, JSON.stringify(datosIniciales));
  };

  return {
    items,
    crear,
    obtenerPorId,
    actualizar,
    eliminar,
    resetear,
  };
}
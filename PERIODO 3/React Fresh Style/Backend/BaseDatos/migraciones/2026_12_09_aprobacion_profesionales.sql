ALTER TABLE `empleado`
  ADD COLUMN `estado_aprobacion` varchar(20) NOT NULL DEFAULT 'aprobado'
  AFTER `id_establecimiento`;

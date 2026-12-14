ALTER TABLE servicio
  ADD COLUMN duracion_min int(11) NOT NULL DEFAULT 60
  AFTER precio;

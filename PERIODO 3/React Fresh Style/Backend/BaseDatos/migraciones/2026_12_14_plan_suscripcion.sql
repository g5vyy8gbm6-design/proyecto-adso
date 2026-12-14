ALTER TABLE establecimiento
  ADD COLUMN plan_suscripcion VARCHAR(20) NOT NULL DEFAULT 'basico'
  AFTER estado;

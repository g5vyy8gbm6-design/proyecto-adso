import { useEffect, useState } from 'react';

//crea una plantilla vacía para un formulario de registro o 
// edición de un empleado

const FORM_INICIAL = {
  nom_empleado: '',
  ape_empleado: '',
  tipo_documento: 'CC',
  doc_emp: '',
  cor_emp: '',
  tel_emp: '',
  ser_emp: '',
  id_establecimiento: '',
  id_usuario: '',
  estado_laboral: 'activo',
  password: '',
};
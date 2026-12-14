import { useState } from 'react';

export default function PasswordInput({
  id,
  label = 'contraseña',
  className = '',
  wrapperClassName = '',
  ...inputProps
}) {
  const [visible, setVisible] = useState(false);

  return (
    <span className={`password-input-wrap ${wrapperClassName}`.trim()}>
      <input
        {...inputProps}
        id={id}
        type={visible ? 'text' : 'password'}
        className={`password-input-control ${className}`.trim()}
      />
      <button
        type="button"
        className="password-visibility-toggle"
        aria-label={`${visible ? 'Ocultar' : 'Mostrar'} ${label}`}
        aria-pressed={visible}
        aria-controls={id}
        title={`${visible ? 'Ocultar' : 'Mostrar'} ${label}`}
        onClick={() => setVisible((actual) => !actual)}
      >
        <i className={`bi ${visible ? 'bi-eye-slash' : 'bi-eye'}`} aria-hidden="true" />
      </button>
    </span>
  );
}

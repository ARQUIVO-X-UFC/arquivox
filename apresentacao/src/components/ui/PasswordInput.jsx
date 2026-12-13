import { useState } from 'react';
import { FiEye, FiEyeOff } from 'react-icons/fi';

export default function PasswordInput({
  id,
  value,
  onChange,
  testId,
  toggleTestId,
  required = false,
  minLength,
  maxLength,
  autoComplete,
  placeholder,
}) {
  const [visivel, setVisivel] = useState(false);
  const rotuloToggle = visivel ? 'Ocultar senha' : 'Visualizar senha';

  return (
    <div className="campo-senha-wrap">
      <input
        id={id}
        type={visivel ? 'text' : 'password'}
        className="input campo-senha-input"
        data-testid={testId}
        value={value}
        onChange={onChange}
        required={required}
        minLength={minLength}
        maxLength={maxLength}
        autoComplete={autoComplete}
        placeholder={placeholder}
      />
      <button
        type="button"
        className="campo-senha-toggle"
        data-testid={toggleTestId}
        aria-label={rotuloToggle}
        aria-pressed={visivel}
        title={rotuloToggle}
        onClick={() => setVisivel((v) => !v)}
      >
        {visivel ? <FiEyeOff aria-hidden="true" /> : <FiEye aria-hidden="true" />}
      </button>
    </div>
  );
}

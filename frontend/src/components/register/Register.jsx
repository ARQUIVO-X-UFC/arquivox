import { FaUser, FaLock, FaEnvelope, FaEye, FaEyeSlash } from 'react-icons/fa';
import { useState } from 'react';
import './Register.css';

const Register = ({ onNavigate, onRegister }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

    if (!name || !email || !password || !confirmPassword) {
      setError('Por favor, preencha todos os campos.');
      return;
    }

    // Basic email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Por favor, insira um e-mail válido.');
      return;
    }

    if (password.length < 6) {
      setError('A senha deve conter no mínimo 6 caracteres.');
      return;
    }

    if (password !== confirmPassword) {
      setError('As senhas não coincidem.');
      return;
    }

    setLoading(true);

    // Simulate api request
    setTimeout(() => {
      setLoading(false);
      onRegister({ name, email, password });
    }, 1200);
  };

  return (
    <div className="register-card animate-fade-in-up">
      <div className="register-header">
        <div className="logo-glow"></div>
        <h2 className="brand-title">CRIAR <span className="highlight">CONTA</span></h2>
        <p className="brand-subtitle">Cadastre-se para acessar o sistema</p>
      </div>

      <form onSubmit={handleSubmit} className="register-form">
        {error && <div className="error-message animate-fade-in">{error}</div>}

        <div className="input-group">
          <label className="input-label">Nome Completo</label>
          <div className="input-wrapper">
            <input
              type="text"
              placeholder="Seu nome completo"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={error && !name ? 'input-error' : ''}
              disabled={loading}
              required
            />
            <FaUser className="input-icon" />
          </div>
        </div>

        <div className="input-group">
          <label className="input-label">E-mail</label>
          <div className="input-wrapper">
            <input
              type="email"
              placeholder="seu-email@dominio.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={error && !email ? 'input-error' : ''}
              disabled={loading}
              required
            />
            <FaEnvelope className="input-icon" />
          </div>
        </div>

        <div className="input-group">
          <label className="input-label">Senha</label>
          <div className="input-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Mínimo 6 caracteres"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={error && (!password || password.length < 6) ? 'input-error' : ''}
              disabled={loading}
              required
            />
            <div className="password-toggle" onClick={() => setShowPassword(!showPassword)}>
              {showPassword ? <FaEye /> : <FaEyeSlash />}
            </div>
            <FaLock className="input-icon" />
          </div>
        </div>

        <div className="input-group">
          <label className="input-label">Confirmar Senha</label>
          <div className="input-wrapper">
            <input
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Repita sua senha"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={error && password !== confirmPassword ? 'input-error' : ''}
              disabled={loading}
              required
            />
            <div className="password-toggle" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
              {showConfirmPassword ? <FaEye /> : <FaEyeSlash />}
            </div>
            <FaLock className="input-icon" />
          </div>
        </div>

        <button type="submit" className={`submit-btn ${loading ? 'btn-loading' : ''}`} disabled={loading}>
          {loading ? (
            <span className="spinner"></span>
          ) : (
            'Cadastrar Conta'
          )}
        </button>
      </form>

      <div className="register-footer">
        <p>
          Já tem uma conta?{' '}
          <a
            href="#login"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('login');
            }}
          >
            Acessar Sistema
          </a>
        </p>
      </div>
    </div>
  );
};

export default Register;

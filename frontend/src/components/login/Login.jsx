import { FaUser, FaLock, FaEye, FaEyeSlash } from 'react-icons/fa';
import { useState } from 'react';
import './Login.css';

const Login = ({ onNavigate, onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Por favor, preencha todos os campos.');
      return;
    }

    // Basic email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Por favor, insira um e-mail válido.');
      return;
    }

    setLoading(true);

    // Simulate api request
    setTimeout(() => {
      setLoading(false);
      onLogin(email, password);
    }, 1200);
  };

  const togglePasswordVisibility = () => {
    setShowPassword(prev => !prev);
  };

  return (
    <div className="login-card animate-fade-in-up">
      <div className="login-header">
        <div className="logo-glow"></div>
        <h2 className="brand-title">ARQUIVO <span className="highlight">X</span></h2>
        <p className="brand-subtitle">Acesse a central de inteligência</p>
      </div>

      <form onSubmit={handleSubmit} className="login-form">
        {error && <div className="error-message animate-fade-in">{error}</div>}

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
            <FaUser className="input-icon" />
          </div>
        </div>

        <div className="input-group">
          <label className="input-label">Senha</label>
          <div className="input-wrapper">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Sua senha secreta"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={error && !password ? 'input-error' : ''}
              disabled={loading}
              required
            />
            <div className="password-toggle" onClick={togglePasswordVisibility}>
              {showPassword ? <FaEye /> : <FaEyeSlash />}
            </div>
            <FaLock className="input-icon" />
          </div>
        </div>

        <div className="form-actions">
          <label className="remember-me">
            <input type="checkbox" disabled={loading} />
            <span>Lembrar de mim</span>
          </label>
          <a
            href="#forgot"
            className="forgot-link"
            onClick={(e) => {
              e.preventDefault();
              alert("Instruções de recuperação enviadas para o e-mail cadastrado.");
            }}
          >
            Esqueceu a senha?
          </a>
        </div>

        <button type="submit" className={`submit-btn ${loading ? 'btn-loading' : ''}`} disabled={loading}>
          {loading ? (
            <span className="spinner"></span>
          ) : (
            'Entrar no Painel'
          )}
        </button>
      </form>

      <div className="login-footer">
        <p>
          Não tem credenciais?{' '}
          <a
            href="#register"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('register');
            }}
          >
            Registrar Conta
          </a>
        </p>
      </div>
    </div>
  );
};

export default Login;

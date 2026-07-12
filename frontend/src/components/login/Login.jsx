import { useState } from 'react';
import AuthLayout from '../layout/AuthLayout';
import { getLoginResult, getForgotPasswordResult } from '../../lib/auth';
import './Login.css';

const DEMO_EMAIL = 'teste@teste.x';
const DEMO_PASSWORD = 'teste123';

const Login = ({ onNavigate, onLogin, users = [] }) => {
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');
    setSuccessMessage('');

    const result = getLoginResult({ users, email, password });

    if (!result.success) {
      setError(result.message);
      return;
    }

    setLoading(true);

    setTimeout(() => {
      setLoading(false);
      onLogin(result.user.email, password);
    }, 1200);
  };

  const handleForgotPassword = (event) => {
    event.preventDefault();
    setError('');
    setSuccessMessage('');

    const result = getForgotPasswordResult({ users, email });

    if (!result.success) {
      setError(result.message);
      return;
    }

    setSuccessMessage(result.message);
  };

  return (
    <AuthLayout
      leftTitle="Plataforma institucional de análise de licitações."
      leftSubtitle="Centralize editais, automatize o levantamento de preços e entregue resultados consolidados em tempo recorde."
    >
      <div className="auth-form-container animate-fade-in-up">
        
        <div className="form-header">
          <button 
            className="back-btn" 
            onClick={(e) => { e.preventDefault(); onNavigate('register'); }}
            type="button"
          >
            &larr; Voltar
          </button>
          <h2 className="form-title">Acessar plataforma</h2>
          <p className="form-subtitle">Entre com seu e-mail institucional.</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="error-message animate-fade-in">{error}</div>}
          {successMessage && <div className="success-message animate-fade-in">{successMessage}</div>}

          <div className="input-group">
            <label className="input-label">E-mail</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={error && !email ? 'input-error' : ''}
              disabled={loading}
              required
            />
          </div>

          <div className="input-group">
            <label className="input-label">Senha</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={error && !password ? 'input-error' : ''}
              disabled={loading}
              required
            />
          </div>

          <button type="submit" className={`submit-btn ${loading ? 'btn-loading' : ''}`} disabled={loading}>
            {loading ? (
              <span className="spinner"></span>
            ) : (
              'Entrar'
            )}
          </button>

          <button type="button" className="forgot-password-link" onClick={handleForgotPassword}>
            Esqueci minha senha
          </button>
        </form>

        <div className="form-footer">
          <p>
            Ainda não tem acesso?{' '}
            <a
              href="#register"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('register');
              }}
            >
              Criar conta
            </a>
          </p>
        </div>
      </div>
    </AuthLayout>
  );
};

export default Login;

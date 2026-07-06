import { useState } from 'react';
import AuthLayout from '../layout/AuthLayout';
import './Login.css';

const Login = ({ onNavigate, onLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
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

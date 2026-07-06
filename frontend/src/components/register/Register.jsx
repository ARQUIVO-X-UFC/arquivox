import { useState } from 'react';
import AuthLayout from '../layout/AuthLayout';
import '../login/Login.css'; // Reutilizar estilos base de formulário
import './Register.css';

const Register = ({ onNavigate, onRegister }) => {
  const [name, setName] = useState('');
  const [unit, setUnit] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();
    setError('');

    if (!name || !unit || !email || !password || !confirmPassword) {
      setError('Por favor, preencha todos os campos.');
      return;
    }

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

    // Simulação
    setTimeout(() => {
      setLoading(false);
      onRegister({ name, unit, email, password });
    }, 1200);
  };

  return (
    <AuthLayout
      leftTitle="Crie sua conta institucional."
      leftSubtitle="Solicite acesso para começar a importar editais e gerar levantamentos consolidados."
    >
      <div className="auth-form-container animate-fade-in-up">
        
        <div className="form-header">
          <button 
            className="back-btn" 
            onClick={(e) => { e.preventDefault(); onNavigate('login'); }}
            type="button"
          >
            &larr; Voltar
          </button>
          <h2 className="form-title">Criar conta</h2>
          <p className="form-subtitle">Preencha seus dados institucionais.</p>
        </div>

        <form onSubmit={handleSubmit} className="auth-form">
          {error && <div className="error-message animate-fade-in">{error}</div>}

          <div className="input-group">
            <label className="input-label">Nome completo</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={error && !name ? 'input-error' : ''}
              disabled={loading}
              required
            />
          </div>

          <div className="input-group">
            <label className="input-label">Órgão / Unidade</label>
            <input
              type="text"
              placeholder="Ex.: Pró-Reitoria de Administração"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className={error && !unit ? 'input-error' : ''}
              disabled={loading}
              required
            />
          </div>

          <div className="input-group">
            <label className="input-label">E-mail institucional</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={error && !email ? 'input-error' : ''}
              disabled={loading}
              required
            />
          </div>

          <div className="form-row">
            <div className="input-group half-width">
              <label className="input-label">Senha</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={error && (!password || password.length < 6) ? 'input-error' : ''}
                disabled={loading}
                required
              />
            </div>

            <div className="input-group half-width">
              <label className="input-label">Confirmar</label>
              <input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className={error && password !== confirmPassword ? 'input-error' : ''}
                disabled={loading}
                required
              />
            </div>
          </div>

          <button type="submit" className={`submit-btn ${loading ? 'btn-loading' : ''}`} disabled={loading}>
            {loading ? (
              <span className="spinner"></span>
            ) : (
              'Criar conta'
            )}
          </button>
        </form>

        <div className="form-footer">
          <p>
            Já possui conta?{' '}
            <a
              href="#login"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('login');
              }}
            >
              Entrar
            </a>
          </p>
        </div>
      </div>
    </AuthLayout>
  );
};

export default Register;

import { useState } from 'react'
import AuthLayout from '../layout/AuthLayout'
import api from '../../lib/api'
import './Login.css'

const DEMO_EMAIL = 'teste@teste.x'
const DEMO_PASSWORD = 'teste123'

const Login = ({ onNavigate, onLogin }) => {
  const [email, setEmail] = useState(DEMO_EMAIL);
  const [password, setPassword] = useState(DEMO_PASSWORD);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setSuccessMessage('')
    setLoading(true)

    try {
      const response = await api.post('/user/login', {
        email,
        password
      })
      
      const data = response.data
      
      // O Supabase retorna a sessão diretamente (data.access_token e data.user)
      localStorage.setItem('arquivox_token', data.access_token)
      localStorage.setItem('arquivox_user', JSON.stringify(data.user))
      
      onLogin(data.user)
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao realizar login')
    } finally {
      setLoading(false)
    }
  }

  const handleForgotPassword = (event) => {
    event.preventDefault()
    setError('')
    setSuccessMessage('')
    
    // Futuramente ligar com /user/reset-password
    setError('Funcionalidade de recuperação ainda não conectada à API real.')
  }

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

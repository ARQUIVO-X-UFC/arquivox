import { useState, useEffect } from 'react'
import AuthLayout from '../layout/AuthLayout'
import api from '../../lib/api'
import '../login/Login.css'
import './Register.css'

const Register = ({ onNavigate, onRegister }) => {
  const [name, setName] = useState('');
  const [unit, setUnit] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  
  const [orgaos, setOrgaos] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  
  useEffect(() => {
    // Carregar lista de órgãos
    api.get('/orgao/list')
      .then(res => {
        setOrgaos(res.data)
        if (res.data.length > 0) setUnit(res.data[0].id)
      })
      .catch(err => console.error("Erro ao carregar órgãos", err))
  }, [])

  const handleSubmit = async (event) => {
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

    setLoading(true)

    try {
      // Por padrão, quem se cadastra ganha role "demandante" e vincula a um orgao_id
      const response = await api.post('/user/register', {
        email,
        password,
        name,
        orgao_id: parseInt(unit) || 1, // fallback temporário
        role: 'demandante'
      })
      // Como o register não retorna token, fazemos o login automaticamente a seguir
      const loginRes = await api.post('/user/login', { email, password })
      const loginData = loginRes.data
      
      localStorage.setItem('arquivox_token', loginData.access_token)
      localStorage.setItem('arquivox_user', JSON.stringify(loginData.user))
      
      onRegister(loginData.user)
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao criar conta. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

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
            <label className="input-label">Setor Demandante</label>
            <select
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              className={error && !unit ? 'input-error' : ''}
              disabled={loading || orgaos.length === 0}
              required
            >
              <option value="" disabled>Selecione seu setor demandante</option>
              {orgaos.map(org => (
                <option key={org.id} value={org.id}>{org.nome}</option>
              ))}
            </select>
            {orgaos.length === 0 && <small style={{color: '#999', marginTop: '4px'}}>Nenhum setor cadastrado no banco ainda.</small>}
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

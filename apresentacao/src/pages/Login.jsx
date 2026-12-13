import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { useSessao } from '../state/SessaoContext.jsx';
import Button from '../components/ui/Button.jsx';
import PasswordInput from '../components/ui/PasswordInput.jsx';

export default function Login() {
  const { usuario, entrar, cadastrar } = useSessao();
  const navigate = useNavigate();

  const [aba, setAba] = useState('login');

  // Campos de login
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erroLogin, setErroLogin] = useState('');
  const [sucessoCadastro, setSucessoCadastro] = useState('');
  const [enviandoLogin, setEnviandoLogin] = useState(false);

  // Campos de cadastro
  const [cadNome, setCadNome] = useState('');
  const [cadEmail, setCadEmail] = useState('');
  const [cadSiape, setCadSiape] = useState('');
  const [cadCargo, setCadCargo] = useState('');
  const [cadSetor, setCadSetor] = useState('');
  const [cadSenha, setCadSenha] = useState('');
  const [cadConfirmarSenha, setCadConfirmarSenha] = useState('');
  const [erroCadastro, setErroCadastro] = useState('');
  const [enviandoCadastro, setEnviandoCadastro] = useState(false);

  if (usuario) {
    return <Navigate to="/levantamentos" replace />;
  }

  const alternarAba = (novaAba) => {
    setAba(novaAba);
    setErroLogin('');
    setErroCadastro('');
    if (novaAba === 'cadastro') {
      setSucessoCadastro('');
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setErroLogin('');
    setEnviandoLogin(true);
    try {
      await entrar(email, senha);
      navigate('/levantamentos');
    } catch (err) {
      setErroLogin(err?.mensagem || 'E-mail ou senha incorretos.');
    } finally {
      setEnviandoLogin(false);
    }
  };

  const handleCadastro = async (e) => {
    e.preventDefault();
    setErroCadastro('');

    const nomeTrim = cadNome.trim();
    const emailTrim = cadEmail.trim();
    const siapeTrim = cadSiape.trim();
    const cargoTrim = cadCargo.trim();
    const setorTrim = cadSetor.trim();

    if (nomeTrim.length < 3) {
      setErroCadastro('Informe seu nome completo (mínimo 3 caracteres).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrim)) {
      setErroCadastro('Informe um e-mail institucional válido.');
      return;
    }
    if (!/^\d{5,10}$/.test(siapeTrim)) {
      setErroCadastro('Informe uma matrícula SIAPE válida (5 a 10 dígitos numéricos).');
      return;
    }
    if (cargoTrim.length < 2) {
      setErroCadastro('Informe o seu cargo.');
      return;
    }
    if (setorTrim.length < 2) {
      setErroCadastro('Informe o setor ou coordenação.');
      return;
    }
    if (cadSenha.length < 6) {
      setErroCadastro('A senha deve ter pelo menos 6 caracteres.');
      return;
    }
    if (cadSenha !== cadConfirmarSenha) {
      setErroCadastro('A confirmação de senha não confere.');
      return;
    }

    setEnviandoCadastro(true);
    try {
      const novo = await cadastrar({
        nome: nomeTrim,
        email: emailTrim,
        siape: siapeTrim,
        cargo: cargoTrim,
        setor: setorTrim,
        senha: cadSenha,
      });
      setEmail(novo.email);
      setSenha('');
      setCadNome('');
      setCadEmail('');
      setCadSiape('');
      setCadCargo('');
      setCadSetor('');
      setCadSenha('');
      setCadConfirmarSenha('');
      setSucessoCadastro('Cadastro realizado com sucesso. Informe sua senha para entrar.');
      setAba('login');
    } catch (err) {
      setErroCadastro(err?.mensagem || 'Não foi possível concluir o cadastro.');
    } finally {
      setEnviandoCadastro(false);
    }
  };

  return (
    <main className="auth-shell">
      <section className="auth-institucional" aria-label="Informações institucionais">
        <div className="auth-institucional-conteudo">
          <div className="auth-orgao">Universidade Federal do Ceará · Campus Quixadá</div>

          <div className="auth-marca">
            <div className="auth-marca-icone" aria-hidden="true">
              AX
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '1.25rem', lineHeight: 1.2 }}>Arquivo X</div>
              <div style={{ fontSize: '0.875rem', color: '#e2e8f0' }}>
                Plano de Logística Sustentável · Eixo 3
              </div>
            </div>
          </div>

          <h1 className="auth-titulo">
            Assistente de Levantamento de Mercado Sustentável
          </h1>

          <p className="auth-descricao">
            Apoio técnico para servidores requisitantes na comparação de ofertas por Custo Total da
            Posse (CTP), Índice de Sustentabilidade (IS) e elaboração do Estudo Técnico Preliminar
            (ETP) em PDF.
          </p>

          <div className="auth-referencias">
            <span>
              <strong>Base legal:</strong> Lei nº 14.133/2021 (art. 18, §1º e §2º)
            </span>
            <span>
              <strong>Alinhamento:</strong> PLS UFC 2025-2027 · Objetivo 3.1 e Indicador 3.01.11
            </span>
          </div>
        </div>
      </section>

      <section className="auth-painel-form" aria-label="Autenticação">
        <div className="card auth-card">
          <div className="auth-abas" role="tablist" aria-label="Modo de acesso">
            <button
              type="button"
              role="tab"
              aria-selected={aba === 'login'}
              className={`auth-aba ${aba === 'login' ? 'ativa' : ''}`}
              data-testid="aba-login"
              onClick={() => alternarAba('login')}
            >
              Entrar
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={aba === 'cadastro'}
              className={`auth-aba ${aba === 'cadastro' ? 'ativa' : ''}`}
              data-testid="aba-cadastro"
              onClick={() => alternarAba('cadastro')}
            >
              Criar conta
            </button>
          </div>

          {aba === 'login' ? (
            <div>
              <h2 style={{ marginBottom: '4px', fontSize: '1.3rem' }}>Acessar o sistema</h2>
              <p className="texto-secundario" style={{ marginTop: 0, marginBottom: '20px', fontSize: '0.9375rem' }}>
                Utilize seu e-mail institucional e senha para continuar.
              </p>

              {sucessoCadastro && (
                <div className="alerta-sucesso" role="status" data-testid="cadastro-sucesso">
                  {sucessoCadastro}
                </div>
              )}

              <form onSubmit={handleLogin}>
                <div className="campo-grupo">
                  <label htmlFor="login-email">E-mail institucional</label>
                  <input
                    id="login-email"
                    type="email"
                    className="input"
                    data-testid="login-email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    autoComplete="username"
                  />
                </div>

                <div className="campo-grupo">
                  <label htmlFor="login-senha">Senha</label>
                  <PasswordInput
                    id="login-senha"
                    testId="login-senha"
                    toggleTestId="login-senha-toggle"
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    required
                    autoComplete="current-password"
                  />
                </div>

                {erroLogin && (
                  <p className="texto-erro" role="alert" data-testid="login-erro">
                    {erroLogin}
                  </p>
                )}

                <Button type="submit" data-testid="login-entrar" disabled={enviandoLogin} style={{ width: '100%' }}>
                  {enviandoLogin ? 'Entrando...' : 'Entrar'}
                </Button>
              </form>

              <p className="texto-secundario" style={{ textAlign: 'center', marginTop: '18px', marginBottom: 0, fontSize: '0.9375rem' }}>
                Ainda não possui acesso?{' '}
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ padding: '2px 6px', color: 'var(--cor-primaria)', textDecoration: 'underline' }}
                  onClick={() => alternarAba('cadastro')}
                >
                  Cadastre-se
                </button>
              </p>
            </div>
          ) : (
            <div>
              <h2 style={{ marginBottom: '4px', fontSize: '1.3rem' }}>Criar nova conta</h2>
              <p className="texto-secundario" style={{ marginTop: 0, marginBottom: '20px', fontSize: '0.9375rem' }}>
                Preencha seus dados institucionais para acessar o sistema.
              </p>

              <form onSubmit={handleCadastro}>
                <div className="campo-grupo">
                  <label htmlFor="cad-nome">Nome completo *</label>
                  <input
                    id="cad-nome"
                    type="text"
                    className="input"
                    data-testid="cadastro-nome"
                    value={cadNome}
                    onChange={(e) => setCadNome(e.target.value)}
                    required
                    minLength={3}
                    maxLength={100}
                    autoComplete="name"
                  />
                </div>

                <div className="campo-grupo">
                  <label htmlFor="cad-email">E-mail institucional *</label>
                  <input
                    id="cad-email"
                    type="email"
                    className="input"
                    data-testid="cadastro-email"
                    placeholder="servidor@quixada.ufc.br"
                    value={cadEmail}
                    onChange={(e) => setCadEmail(e.target.value)}
                    required
                    autoComplete="email"
                  />
                </div>

                <div className="auth-grade-dupla">
                  <div className="campo-grupo">
                    <label htmlFor="cad-siape">Matrícula SIAPE *</label>
                    <input
                      id="cad-siape"
                      type="text"
                      inputMode="numeric"
                      className="input"
                      data-testid="cadastro-siape"
                      placeholder="Ex.: 1234567"
                      value={cadSiape}
                      onChange={(e) => setCadSiape(e.target.value.replace(/\D/g, ''))}
                      required
                      minLength={5}
                      maxLength={10}
                    />
                  </div>

                  <div className="campo-grupo">
                    <label htmlFor="cad-cargo">Cargo *</label>
                    <input
                      id="cad-cargo"
                      type="text"
                      className="input"
                      data-testid="cadastro-cargo"
                      placeholder="Ex.: Técnico em TI"
                      value={cadCargo}
                      onChange={(e) => setCadCargo(e.target.value)}
                      required
                      maxLength={100}
                    />
                  </div>
                </div>

                <div className="campo-grupo">
                  <label htmlFor="cad-setor">Setor / Coordenação *</label>
                  <input
                    id="cad-setor"
                    type="text"
                    className="input"
                    data-testid="cadastro-setor"
                    placeholder="Ex.: Coordenação de TI — Campus Quixadá"
                    value={cadSetor}
                    onChange={(e) => setCadSetor(e.target.value)}
                    required
                    maxLength={120}
                  />
                </div>

                <div className="campo-grupo">
                  <label htmlFor="cad-senha">Senha *</label>
                  <PasswordInput
                    id="cad-senha"
                    testId="cadastro-senha"
                    toggleTestId="cadastro-senha-toggle"
                    value={cadSenha}
                    onChange={(e) => setCadSenha(e.target.value)}
                    required
                    minLength={6}
                    maxLength={64}
                    autoComplete="new-password"
                    placeholder="Mínimo de 6 caracteres"
                  />
                </div>

                <div className="campo-grupo">
                  <label htmlFor="cad-confirmar-senha">Confirmar senha *</label>
                  <PasswordInput
                    id="cad-confirmar-senha"
                    testId="cadastro-confirmar-senha"
                    toggleTestId="cadastro-confirmar-senha-toggle"
                    value={cadConfirmarSenha}
                    onChange={(e) => setCadConfirmarSenha(e.target.value)}
                    required
                    minLength={6}
                    maxLength={64}
                    autoComplete="new-password"
                  />
                </div>

                {erroCadastro && (
                  <p className="texto-erro" role="alert" data-testid="cadastro-erro">
                    {erroCadastro}
                  </p>
                )}

                <Button
                  type="submit"
                  data-testid="cadastro-enviar"
                  disabled={enviandoCadastro}
                  style={{ width: '100%' }}
                >
                  {enviandoCadastro ? 'Cadastrando...' : 'Criar conta'}
                </Button>
              </form>

              <p className="texto-secundario" style={{ textAlign: 'center', marginTop: '18px', marginBottom: 0, fontSize: '0.9375rem' }}>
                Já possui conta?{' '}
                <button
                  type="button"
                  className="btn btn-ghost"
                  style={{ padding: '2px 6px', color: 'var(--cor-primaria)', textDecoration: 'underline' }}
                  onClick={() => alternarAba('login')}
                >
                  Voltar ao login
                </button>
              </p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}

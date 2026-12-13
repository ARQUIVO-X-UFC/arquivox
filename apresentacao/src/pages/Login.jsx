import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { useSessao } from '../state/SessaoContext.jsx';
import Button from '../components/ui/Button.jsx';

function IlustracaoArquivoX() {
  return (
    <svg
      viewBox="0 0 420 240"
      width="100%"
      style={{ maxWidth: '400px', height: 'auto', display: 'block' }}
      role="img"
      aria-label="Fluxo do Arquivo X: lista de itens por CSV ou CATMAT, ranking por custo total e selo ambiental, e geração do ETP em PDF"
    >
      <rect x="8" y="16" width="404" height="208" rx="14" fill="rgba(255,255,255,0.1)" stroke="rgba(255,255,255,0.25)" strokeWidth="1.5" />

      {/* Cartão 1: Lista / CATMAT */}
      <rect x="26" y="42" width="108" height="156" rx="10" fill="#ffffff" />
      <rect x="38" y="56" width="52" height="10" rx="4" fill="#003366" />
      <rect x="38" y="76" width="84" height="8" rx="3" fill="#cbd5e0" />
      <rect x="38" y="92" width="74" height="8" rx="3" fill="#e2e8f0" />
      <rect x="38" y="114" width="84" height="8" rx="3" fill="#cbd5e0" />
      <rect x="38" y="130" width="66" height="8" rx="3" fill="#e2e8f0" />
      <rect x="38" y="158" width="84" height="24" rx="6" fill="#e8f0fe" />
      <text x="80" y="174" textAnchor="middle" fill="#003366" fontSize="10" fontWeight="700" fontFamily="Inter, sans-serif">
        CSV / CATMAT
      </text>

      {/* Seta 1 */}
      <path d="M140 120 H156 M151 114 L157 120 L151 126" stroke="#ffffff" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />

      {/* Cartão 2: Ranking CTP + Selo A */}
      <rect x="162" y="34" width="114" height="172" rx="10" fill="#ffffff" />
      <rect x="174" y="48" width="62" height="10" rx="4" fill="#003366" />
      <rect x="174" y="68" width="90" height="36" rx="6" fill="#e6f4ea" stroke="#2f855a" strokeWidth="1" />
      <circle cx="190" cy="86" r="10" fill="#2f855a" />
      <text x="190" y="90" textAnchor="middle" fill="#ffffff" fontSize="11" fontWeight="700" fontFamily="Inter, sans-serif">
        A
      </text>
      <rect x="206" y="78" width="48" height="7" rx="3" fill="#1e4620" />
      <rect x="206" y="90" width="36" height="6" rx="3" fill="#2f855a" opacity="0.6" />

      <rect x="174" y="114" width="90" height="26" rx="6" fill="#e8f0fe" />
      <circle cx="190" cy="127" r="8" fill="#003366" />
      <text x="190" y="131" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="700" fontFamily="Inter, sans-serif">
        B
      </text>
      <rect x="204" y="123" width="48" height="7" rx="3" fill="#4a5568" />

      <rect x="174" y="150" width="90" height="12" rx="6" fill="#e2e8f0" />
      <rect x="174" y="150" width="58" height="12" rx="6" fill="#003366" />
      <text x="219" y="186" textAnchor="middle" fill="#003366" fontSize="10" fontWeight="700" fontFamily="Inter, sans-serif">
        CTP + Selo IS
      </text>

      {/* Seta 2 */}
      <path d="M282 120 H298 M293 114 L299 120 L293 126" stroke="#ffffff" strokeWidth="2.2" fill="none" strokeLinecap="round" strokeLinejoin="round" />

      {/* Cartão 3: ETP PDF */}
      <rect x="304" y="42" width="90" height="156" rx="10" fill="#ffffff" />
      <rect x="316" y="56" width="42" height="10" rx="4" fill="#003366" />
      <rect x="316" y="76" width="66" height="7" rx="3" fill="#cbd5e0" />
      <rect x="316" y="90" width="58" height="7" rx="3" fill="#e2e8f0" />
      <rect x="316" y="104" width="66" height="7" rx="3" fill="#cbd5e0" />
      <rect x="316" y="118" width="48" height="7" rx="3" fill="#e2e8f0" />
      <rect x="316" y="158" width="66" height="24" rx="6" fill="#003366" />
      <text x="349" y="174" textAnchor="middle" fill="#ffffff" fontSize="10" fontWeight="700" fontFamily="Inter, sans-serif">
        ETP PDF
      </text>
    </svg>
  );
}

export default function Login() {
  const { usuario, entrar } = useSessao();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (usuario) {
    return <Navigate to="/levantamentos" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErro('');
    setEnviando(true);
    try {
      await entrar(email, senha);
      navigate('/levantamentos');
    } catch (err) {
      setErro(err?.mensagem || 'E-mail ou senha incorretos.');
    } finally {
      setEnviando(false);
    }
  };

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
      }}
    >
      <section
        style={{
          background: 'var(--cor-primaria)',
          color: '#ffffff',
          padding: '48px 40px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'flex-start',
          gap: '24px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              borderRadius: '8px',
              background: '#ffffff',
              color: 'var(--cor-primaria)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'var(--fonte-titulo)',
              fontWeight: 700,
              fontSize: '1.3rem',
            }}
          >
            AX
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: '1.25rem' }}>Arquivo X</div>
            <div style={{ fontSize: '0.875rem', opacity: 0.9 }}>UFC Campus Quixadá · Eixo 3 do PLS</div>
          </div>
        </div>

        <div style={{ maxWidth: '440px' }}>
          <h1 style={{ color: '#ffffff', fontSize: '1.65rem', marginBottom: '10px', lineHeight: 1.3 }}>
            Compras sustentáveis de TI com transparência
          </h1>
          <p style={{ margin: 0, lineHeight: 1.55, opacity: 0.95 }}>
            Compare ofertas pelo Custo Total da Posse e Índice de Sustentabilidade (PLS UFC) e gere o Estudo Técnico Preliminar em PDF.
          </p>
        </div>

        <IlustracaoArquivoX />
      </section>

      <section
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '32px 24px',
          background: 'var(--cor-fundo)',
        }}
      >
        <div className="card" style={{ width: '100%', maxWidth: '420px' }}>
          <h2 style={{ marginBottom: '4px', fontSize: '1.35rem' }}>Acessar o sistema</h2>
          <p className="texto-secundario" style={{ marginTop: 0, marginBottom: '20px', fontSize: '0.9375rem' }}>
            Entre com seu e-mail institucional para iniciar ou acompanhar levantamentos.
          </p>

          <form onSubmit={handleSubmit}>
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
              <input
                id="login-senha"
                type="password"
                className="input"
                data-testid="login-senha"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                required
                autoComplete="current-password"
              />
            </div>

            {erro && (
              <p className="texto-erro" role="alert" data-testid="login-erro">
                {erro}
              </p>
            )}

            <Button type="submit" data-testid="login-entrar" disabled={enviando} style={{ width: '100%' }}>
              {enviando ? 'Entrando...' : 'Entrar'}
            </Button>
          </form>
        </div>
      </section>
    </main>
  );
}

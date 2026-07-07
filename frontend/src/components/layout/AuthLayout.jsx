import './AuthLayout.css';

const AuthLayout = ({ leftTitle, leftSubtitle, children }) => {
  return (
    <div className="auth-layout animate-fade-in">
      <div className="auth-left">
        <div className="auth-left-content">
          <div className="auth-logo">
            <div className="logo-icon">AX</div>
            <div className="logo-text">
              <span>ARQUIVO X</span>
              <span className="logo-subtext">INTELIGÊNCIA EM DADOS</span>
            </div>
          </div>
          <div className="auth-text">
            <h1>{leftTitle}</h1>
            <p>{leftSubtitle}</p>
          </div>
          <div className="auth-footer">
            © 2026 Arquivo X - Governo Federal
          </div>
        </div>
      </div>
      <div className="auth-right">
        {children}
      </div>
    </div>
  );
};

export default AuthLayout;

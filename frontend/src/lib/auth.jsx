const Login = ({ onNavigate, onLogin, users = [] }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (event) => {
    event.preventDefault();

    if (!email || !password) {
      setError('Preencha todos os campos.');
      return;
    }

    const foundUser = users.find(
      (user) => user.email.toLowerCase() === email.toLowerCase()
    );

    if (!foundUser) {
      setError('Este e-mail não está cadastrado.');
      return;
    }

    if (foundUser.password !== password) {
      setError('Senha incorreta.');
      return;
    }

    onLogin(foundUser.email, password);
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* campos do formulário */}
    </form>
  );
};
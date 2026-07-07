import { useState } from 'react';
import './App.css';
import Login from './components/login/Login';
import Register from './components/register/Register';
import Home from './components/home/Home';

function App() {
  const [currentPage, setCurrentPage] = useState('login');
  const [user, setUser] = useState(null);
  
  // Simulated database of registered users
  const [users, setUsers] = useState([
    {
      name: 'Fox Mulder',
      email: 'mulder@arquivo.x',
      password: 'password123'
    },
    {
      name: 'Dana Scully',
      email: 'scully@arquivo.x',
      password: 'password123'
    }
  ]);

  const handleLogin = (email, password) => {
    // Look up user in simulated database
    const foundUser = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    
    if (foundUser) {
      setUser(foundUser);
      setCurrentPage('home');
    } else {
      // Create a temporary mock user for testing if they didn't register but typed something
      // to make it easy for testing any credentials, but let's notify them that they used a guest agent account
      const mockUser = {
        name: email.split('@')[0].toUpperCase(),
        email: email,
        password: password
      };
      
      setUser(mockUser);
      setCurrentPage('home');
      
      // Let the user know they logged in with guest access
      console.log('Login efetuado como agente temporário.');
    }
  };

  const handleRegister = (newUserData) => {
    // Add user to the list
    setUsers(prev => [...prev, newUserData]);
    
    // Automatically log in the user
    setUser(newUserData);
    setCurrentPage('home');
    
    alert(`Conta para Agente ${newUserData.name} criada com sucesso! Acessando painel...`);
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentPage('login');
  };

  const handleNavigation = (page) => {
    setCurrentPage(page);
  };

  const renderPage = () => {
    switch (currentPage) {
      case 'login':
        return (
          <Login 
            onNavigate={handleNavigation} 
            onLogin={handleLogin}
            users={users}
          />
        );
      case 'register':
        return (
          <Register 
            onNavigate={handleNavigation} 
            onRegister={handleRegister} 
          />
        );
      case 'home':
        return (
          <Home 
            user={user} 
            onLogout={handleLogout} 
          />
        );
      default:
        return (
          <Login 
            onNavigate={handleNavigation} 
            onLogin={handleLogin}
            users={users}
          />
        );
    }
  };

  return (
    <div className="App">
      <div className="page-container">
        <div className="page-wrapper">
          {renderPage()}
        </div>
      </div>
    </div>
  );
}

export default App;

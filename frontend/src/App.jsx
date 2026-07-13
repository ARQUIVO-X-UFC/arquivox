import { useState, useEffect } from 'react'
import './App.css';
import Login from './components/login/Login';
import Register from './components/register/Register';
import Home from './components/home/Home';

function App() {
  const [currentPage, setCurrentPage] = useState('login')
  const [user, setUser] = useState(null)

  useEffect(() => {
    // Auto login se tiver token
    const token = localStorage.getItem('arquivox_token')
    const savedUser = localStorage.getItem('arquivox_user')
    if (token && savedUser) {
      try {
        setUser(JSON.parse(savedUser))
        setCurrentPage('home')
      } catch (e) {
        // ignora
      }
    }
  }, [])

  const handleLogin = (loggedUser) => {
    setUser(loggedUser)
    setCurrentPage('home')
  }

  const handleRegister = (newUserData) => {
    setUser(newUserData)
    setCurrentPage('home')
  }

  const handleLogout = () => {
    localStorage.removeItem('arquivox_token')
    localStorage.removeItem('arquivox_user')
    setUser(null)
    setCurrentPage('login')
  }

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
          />
        )
      case 'register':
        return (
          <Register 
            onNavigate={handleNavigation} 
            onRegister={handleRegister} 
          />
        )
      case 'home':
        return (
          <Home 
            user={user} 
            onLogout={handleLogout} 
          />
        )
      default:
        return (
          <Login 
            onNavigate={handleNavigation} 
            onLogin={handleLogin}
          />
        )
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

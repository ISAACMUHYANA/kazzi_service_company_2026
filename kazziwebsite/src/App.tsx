
import { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './views/auth/Login';
import Dashboard from './views/dashboard/Dashboard';
import Users from './views/users/Users';
import Sites from './views/sites/Sites';
import Pages from './views/pages/Pages';
import Blog from './views/blog/Blog';
import { AuthController } from './controllers/AuthController';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(AuthController.isAuthenticated());
  
  useEffect(() => {
    // Re-check authentication status when component mounts
    setIsAuthenticated(AuthController.isAuthenticated());
    
    // Listen for storage changes (in case another tab updates the token)
    const handleStorageChange = () => {
      setIsAuthenticated(AuthController.isAuthenticated());
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    // Cleanup listener
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);
  
  return (
    <Router>
      <Routes>
        <Route path="/" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/dashboard" element={isAuthenticated ? <Dashboard /> : <Navigate to="/login" />} />
        <Route path="/users" element={isAuthenticated ? <Users /> : <Navigate to="/login" />} />
        <Route path="/sites" element={isAuthenticated ? <Sites /> : <Navigate to="/login" />} />
        <Route path="/pages" element={isAuthenticated ? <Pages /> : <Navigate to="/login" />} />
        <Route path="/blog" element={isAuthenticated ? <Blog /> : <Navigate to="/login" />} />
      </Routes>
    </Router>
  );
}

export default App;

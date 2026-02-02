import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './components/login';
import TheaterList from './components/theaterList';
import SeatSelection from './components/SeatSelection';
import './App.css';

function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);

  useEffect(() => {
    const storedToken = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    if (storedToken && storedUser) {
      setToken(storedToken);
      setUser(JSON.parse(storedUser));
    }
  }, []);

  const handleLogin = (userData, authToken) => {
    setUser(userData);
    setToken(authToken);
    localStorage.setItem('token', authToken);
    localStorage.setItem('user', JSON.stringify(userData));
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  return (
    <Router>
      <div className="App">
        <header className="app-header">
          <h1>CINEWALAA</h1>
          {user && (
            <div className="user-info">
              <span>Welcome, {user.username} ({user.role})</span>
              <button onClick={handleLogout} className="logout-btn">Logout</button>
            </div>
          )}
        </header>

        <Routes>
          <Route 
            path="/" 
            element={token ? <Navigate to="/theaters" replace /> : <Navigate to="/login" replace />} 
          />
          <Route 
            path="/login" 
            element={!token ? <Login onLogin={handleLogin} /> : <Navigate to="/theaters" replace />} 
          />
          <Route 
            path="/theaters" 
            element={token ? <TheaterList user={user} token={token} /> : <Navigate to="/login" replace />} 
          />
          <Route 
            path="/theaters/:theaterId/seats" 
            element={token ? <SeatSelection user={user} token={token} /> : <Navigate to="/login" replace />} 
          />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
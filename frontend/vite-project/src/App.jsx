import { useState } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Navbar from './Components/Navbar';
import Footer from './Components/Footer';
import ProtectedRoute from './Components/ProtectedRoute';
import Home from './pages/Home';
import Auth from './pages/Auth';
import Foods from './pages/Foods';
import Track from './pages/Track';
import AddFood from './pages/AddFood';
import Profile from './pages/Profile';
import Users from './pages/Users';
import './App.css';

function decodeToken(token) {
  if (!token || typeof token !== 'string') {
    return null;
  }
  try {
    let parts = token.split('.');
    if (parts.length !== 3) {
      return null;
    }
    let base64 = parts[1].replace(/-/g, '+').replace(/_/g, '/');
    let jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((char) => '%' + ('00' + char.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    let parsed = JSON.parse(jsonPayload);
    if (!parsed || !parsed.id) {
      return null;
    }
    return {
      id: parsed.id,
      role: parsed.role || 'User',
      email: parsed.email || '',
    };
  } catch {
    return null;
  }
}

function RouteNotice({ badge, title, message }) {
  return (
    <section className="route-status-section">
      <div className="container">
        <div className="route-status-card">
          <span className="badge badge-gold">{badge}</span>
          <h1>{title}</h1>
          <p>{message}</p>
          <Link to="/" className="btn btn-primary">
            Back to Home
          </Link>
        </div>
      </div>
    </section>
  );
}

function App() {
  let [token, setToken] = useState(() => localStorage.getItem('token') || '');
  let user = decodeToken(token);

  let handleLogin = (newToken) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
  };

  let handleLogout = () => {
    localStorage.removeItem('token');
    setToken('');
  };

  return (
    <BrowserRouter>
      <div className="app-shell">
        <Navbar user={user} onLogout={handleLogout} />
        <main className="app-main">
          <Routes>
            <Route path="/" element={<Home user={user} />} />
            <Route
              path="/auth"
              element={
                <Auth
                  user={user}
                  onLogin={handleLogin}
                  onLogout={handleLogout}
                />
              }
            />
            <Route
              path="/foods"
              element={
                <ProtectedRoute user={user}>
                  <Foods user={user} token={token} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/track"
              element={
                <ProtectedRoute user={user}>
                  <Track user={user} token={token} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/add-food"
              element={
                <ProtectedRoute user={user} requiredRole="admin">
                  <AddFood token={token} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute user={user}>
                  <Profile token={token} />
                </ProtectedRoute>
              }
            />
            <Route
              path="/users"
              element={
                <ProtectedRoute user={user} requiredRole="admin">
                  <Users token={token} />
                </ProtectedRoute>
              }
            />
            <Route
              path="*"
              element={
                <RouteNotice
                  badge="404"
                  title="Page Not Found"
                  message="The route you visited does not exist."
                />
              }
            />
          </Routes>
        </main>
        <Footer user={user} />
      </div>
    </BrowserRouter>
  );
}

export default App;

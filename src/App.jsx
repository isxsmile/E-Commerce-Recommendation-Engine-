import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Onboarding from './components/Onboarding';
import Storefront from './components/Storefront';
import Auth from './components/Auth';

function App() {
  const [token, setToken] = useState(null);
  const [userId, setUserId] = useState(null);
  const [hasIntent, setHasIntent] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedToken = localStorage.getItem('hybrid_token');
    const storedUserId = localStorage.getItem('hybrid_user_id');

    if (storedToken && storedUserId) {
      setToken(storedToken);
      setUserId(storedUserId);
      checkUserStatus(storedToken);
    } else {
      setLoading(false);
    }
  }, []);

  const checkUserStatus = async (authToken) => {
    try {
      const res = await axios.get('http://127.0.0.1:8000/user/status', {
        headers: { Authorization: `Bearer ${authToken}` }
      });
      setHasIntent(res.data.has_intent);
    } catch (err) {
      if (err.response?.status === 401) {
        handleLogout();
      }
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = (newToken, newUserId) => {
    localStorage.setItem('hybrid_token', newToken);
    localStorage.setItem('hybrid_user_id', newUserId);
    setToken(newToken);
    setUserId(newUserId);
    checkUserStatus(newToken);
  };

  const handleLogout = () => {
    localStorage.removeItem('hybrid_token');
    localStorage.removeItem('hybrid_user_id');
    setToken(null);
    setUserId(null);
    setHasIntent(false);
  };

  return (
    <div className="min-h-screen">
      <header className="glass-panel" style={{ padding: '20px', marginBottom: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '1.5rem', background: 'linear-gradient(90deg, #fff, #a0a0a0)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          HybridRec
        </h1>
        {token && (
          <div style={{ display: 'flex', gap: '10px' }}>
            <button
              onClick={handleLogout}
              className="btn"
              style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.2)' }}
            >
              Logout
            </button>
          </div>
        )}
      </header>

      <main style={{ maxWidth: '1200px', margin: '0 auto', padding: '0 20px' }}>
        {loading ? (
          <div style={{ textAlign: 'center', color: 'white', marginTop: '100px' }}>Checking Session...</div>
        ) : !token ? (
          <Auth onLogin={handleLogin} />
        ) : !hasIntent ? (
          <Onboarding token={token} onComplete={() => setHasIntent(true)} />
        ) : (
          <Storefront token={token} />
        )}
      </main>
    </div>
  );
}

export default App;

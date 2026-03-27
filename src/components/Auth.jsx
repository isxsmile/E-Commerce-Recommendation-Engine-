import React, { useState } from 'react';
import axios from 'axios';

const Auth = ({ onLogin }) => {
    const [isLogin, setIsLogin] = useState(true);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError(null);

        try {
            if (isLogin) {
                const formData = new URLSearchParams();
                formData.append('username', username);
                formData.append('password', password);

                const res = await axios.post('http://127.0.0.1:8000/token', formData, {
                    headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
                });

                onLogin(res.data.access_token, res.data.user_id);
            } else {
                await axios.post('http://127.0.0.1:8000/register', {
                    username,
                    password
                });
                setIsLogin(true);
                setError("Registration successful! Please log in.");
            }
        } catch (err) {
            setError(err.response?.data?.detail || "An error occurred");
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
            <div className="glass-panel animate-fade-in" style={{
                width: '100%',
                maxWidth: '420px',
                padding: '40px',
                borderRadius: '16px',
                boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)'
            }}>
                <div style={{ textAlign: 'center', marginBottom: '30px' }}>
                    <div style={{
                        width: '60px',
                        height: '60px',
                        borderRadius: '12px',
                        background: 'linear-gradient(135deg, var(--accent-color), #8b5cf6)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        margin: '0 auto 20px auto',
                        boxShadow: '0 4px 15px rgba(139, 92, 246, 0.4)'
                    }}>
                        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            {isLogin ? <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3" /> : <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M16 3.13a4 4 0 0 1 0 7.75M22 21v-2a4 4 0 0 0-3-3.87M9 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />}
                        </svg>
                    </div>
                    <h2 style={{ fontSize: '1.8rem', color: 'white', fontWeight: 'bold' }}>
                        {isLogin ? 'Welcome Back' : 'Create Account'}
                    </h2>
                    <p style={{ color: 'var(--text-secondary)', marginTop: '8px', fontSize: '0.95rem' }}>
                        {isLogin ? 'Enter your credentials to access your profile.' : 'Join to get AI-powered recommendations.'}
                    </p>
                </div>

                {error && <div style={{
                    color: '#ef4444',
                    background: 'rgba(239, 68, 68, 0.1)',
                    padding: '12px',
                    borderRadius: '8px',
                    marginBottom: '20px',
                    fontSize: '0.9rem',
                    border: '1px solid rgba(239, 68, 68, 0.2)',
                    textAlign: 'center'
                }}>{error}</div>}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    <div>
                        <input
                            type="text"
                            placeholder="Username"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            required
                            style={{
                                width: '100%',
                                padding: '14px 16px',
                                borderRadius: '10px',
                                background: 'rgba(0,0,0,0.3)',
                                color: 'white',
                                border: '1px solid rgba(255,255,255,0.1)',
                                fontSize: '1rem',
                                transition: 'all 0.2s ease',
                                outline: 'none'
                            }}
                            onFocus={(e) => e.target.style.borderColor = 'var(--accent-color)'}
                            onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                        />
                    </div>
                    <div>
                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            style={{
                                width: '100%',
                                padding: '14px 16px',
                                borderRadius: '10px',
                                background: 'rgba(0,0,0,0.3)',
                                color: 'white',
                                border: '1px solid rgba(255,255,255,0.1)',
                                fontSize: '1rem',
                                transition: 'all 0.2s ease',
                                outline: 'none'
                            }}
                            onFocus={(e) => e.target.style.borderColor = 'var(--accent-color)'}
                            onBlur={(e) => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                        />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{
                        padding: '14px',
                        marginTop: '10px',
                        borderRadius: '10px',
                        fontSize: '1.05rem',
                        fontWeight: '600',
                        letterSpacing: '0.5px'
                    }}>
                        {isLogin ? 'Login' : 'Create Account'}
                    </button>
                </form>

                <div style={{ textAlign: 'center', marginTop: '24px' }}>
                    <button
                        type="button"
                        onClick={() => { setIsLogin(!isLogin); setError(null); }}
                        style={{
                            background: 'none',
                            border: 'none',
                            color: 'var(--text-secondary)',
                            cursor: 'pointer',
                            fontSize: '0.95rem',
                            padding: '8px',
                            transition: 'color 0.2s ease'
                        }}
                        onMouseOver={(e) => e.currentTarget.style.color = 'white'}
                        onMouseOut={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
                    >
                        {isLogin ? <span>Don't have an account? <span style={{ color: 'var(--accent-color)', fontWeight: '600' }}>Register</span></span> : <span>Already have an account? <span style={{ color: 'var(--accent-color)', fontWeight: '600' }}>Login</span></span>}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Auth;

import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';

const ChatAssistant = ({ token, onRecommendationsUpdated }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'assistant', content: 'Hi! I am your AI Shopping Assistant. Tell me what you are looking for, and I will instantly steer your recommendations!' }
    ]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages, isOpen]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userText = input;
        setInput('');
        setMessages(prev => [...prev, { role: 'user', content: userText }]);
        setLoading(true);

        try {
            const res = await axios.post('http://127.0.0.1:8000/chat', {
                message: userText
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });

            setMessages(prev => [...prev, { role: 'assistant', content: res.data.response }]);
            if (onRecommendationsUpdated) {
                onRecommendationsUpdated("Profile updated via Chat Intent!");
            }
        } catch (err) {
            console.error(err);
            setMessages(prev => [...prev, { role: 'assistant', content: 'Sorry, I encountered an error processing your request.' }]);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ position: 'fixed', bottom: '30px', right: '30px', zIndex: 1000 }}>
            {isOpen ? (
                <div className="glass-panel" style={{
                    width: '350px', height: '480px', display: 'flex', flexDirection: 'column',
                    borderRadius: '16px', overflow: 'hidden', boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
                    border: '1px solid rgba(255,255,255,0.1)'
                }}>
                    <div style={{
                        background: 'linear-gradient(135deg, var(--accent-color), #8b5cf6)',
                        padding: '16px', color: 'white', display: 'flex', justifyContent: 'space-between', alignItems: 'center'
                    }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                            <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '600' }}>AI Shopper</h3>
                        </div>
                        <button onClick={() => setIsOpen(false)} style={{ background: 'transparent', border: 'none', color: 'white', cursor: 'pointer', fontSize: '1.5rem', lineHeight: 1 }}>×</button>
                    </div>

                    <div style={{ flex: 1, overflowY: 'auto', padding: '15px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                        {messages.map((msg, idx) => (
                            <div key={idx} style={{
                                alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                                background: msg.role === 'user' ? 'rgba(139, 92, 246, 0.4)' : 'rgba(0, 0, 0, 0.4)',
                                border: msg.role === 'user' ? '1px solid rgba(139, 92, 246, 0.6)' : '1px solid rgba(255, 255, 255, 0.1)',
                                padding: '12px 16px',
                                borderRadius: '14px',
                                borderBottomRightRadius: msg.role === 'user' ? '4px' : '14px',
                                borderBottomLeftRadius: msg.role === 'assistant' ? '4px' : '14px',
                                maxWidth: '85%',
                                fontSize: '0.95rem',
                                color: 'white',
                                lineHeight: '1.4'
                            }}>
                                {msg.content}
                            </div>
                        ))}
                        {loading && (
                            <div style={{ alignSelf: 'flex-start', background: 'rgba(0, 0, 0, 0.4)', border: '1px solid rgba(255, 255, 255, 0.1)', padding: '12px 16px', borderRadius: '14px', borderBottomLeftRadius: '4px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                                Vectorizing Intent...
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <form onSubmit={handleSend} style={{ display: 'flex', padding: '15px', background: 'rgba(0,0,0,0.3)', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                        <input
                            type="text"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            placeholder="I'm looking for..."
                            disabled={loading}
                            style={{ flex: 1, padding: '12px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.1)', background: 'rgba(0,0,0,0.4)', color: 'white', marginRight: '10px', outline: 'none' }}
                        />
                        <button type="submit" disabled={loading} className="btn" style={{
                            padding: '0 16px', borderRadius: '10px', background: 'white', color: 'black', fontWeight: 'bold'
                        }}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"></line><polygon points="22 2 15 22 11 13 2 9 22 2"></polygon></svg>
                        </button>
                    </form>
                </div>
            ) : (
                <button
                    onClick={() => setIsOpen(true)}
                    className="animate-fade-in"
                    style={{
                        width: '64px', height: '64px', borderRadius: '32px',
                        background: 'linear-gradient(135deg, var(--accent-color), #8b5cf6)',
                        border: 'none', color: 'white', cursor: 'pointer',
                        boxShadow: '0 8px 25px rgba(139, 92, 246, 0.5)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        transition: 'transform 0.2s ease'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
                    onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
                >
                    <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
                </button>
            )}
        </div>
    );
};

export default ChatAssistant;

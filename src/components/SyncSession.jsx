import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

const SyncSession = ({ token, onSyncRefresh }) => {
    const [sessionId, setSessionId] = useState('');
    const [joinCode, setJoinCode] = useState('');
    const ws = useRef(null);

    useEffect(() => {
        const fetchStatus = async () => {
            try {
                const res = await axios.get('http://127.0.0.1:8000/user/status', {
                    headers: { Authorization: `Bearer ${token}` }
                });
                if (res.data.sync_session_id) {
                    connectWs(res.data.sync_session_id);
                }
            } catch (err) { }
        };
        fetchStatus();
        return () => {
            if (ws.current) ws.current.close();
        };
    }, [token]);

    const connectWs = (code) => {
        setSessionId(code);
        if (ws.current) ws.current.close();

        ws.current = new WebSocket(`ws://127.0.0.1:8000/ws/${code}`);

        ws.current.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.action === 'refresh') {
                if (onSyncRefresh) onSyncRefresh('A partner updated the synchronized vector!');
            }
        };
    };

    const handleCreate = async () => {
        try {
            const res = await axios.post('http://127.0.0.1:8000/sync-session/create', {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            connectWs(res.data.session_id);
        } catch (e) {
            console.error(e);
        }
    };

    const handleJoin = async () => {
        if (!joinCode) return;
        try {
            const res = await axios.post('http://127.0.0.1:8000/sync-session/join', { session_id: joinCode }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            connectWs(res.data.session_id);
            setJoinCode('');
        } catch (e) {
            console.error(e);
            alert(e.response?.data?.detail || "Failed to join. Invalid Code.");
        }
    };

    const handleLeave = async () => {
        try {
            await axios.post('http://127.0.0.1:8000/sync-session/leave', {}, {
                headers: { Authorization: `Bearer ${token}` }
            });
            if (ws.current) ws.current.close();
            setSessionId('');
            if (onSyncRefresh) onSyncRefresh('Disconnected. Showing solo profile.');
        } catch (e) {
            console.error(e);
        }
    };

    return (
        <div style={{ background: 'rgba(139, 92, 246, 0.1)', border: '1px solid rgba(139, 92, 246, 0.4)', padding: '16px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '15px' }}>
            <div>
                <strong style={{ color: 'white', display: 'block', marginBottom: '4px' }}>Real-time Collaborative Shopping</strong>
                {sessionId ? (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                            Status: Active Session
                        </span>
                        <div style={{ background: 'rgba(0,0,0,0.5)', padding: '4px 10px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.2)', color: 'white', fontWeight: 'bold', letterSpacing: '2px', fontSize: '1.1rem' }}>
                            {sessionId}
                        </div>
                        <button
                            onClick={() => { navigator.clipboard.writeText(sessionId); alert('Code copied to clipboard!'); }}
                            style={{ background: 'transparent', border: '1px solid var(--accent-color)', color: 'var(--accent-color)', padding: '4px 8px', borderRadius: '6px', cursor: 'pointer', fontSize: '0.8rem' }}
                        >
                            Copy Code
                        </button>
                    </div>
                ) : (
                    <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                        Merge intent profiles with a friend!
                    </span>
                )}
            </div>

            <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                {!sessionId ? (
                    <>
                        <button onClick={handleCreate} className="btn" style={{ padding: '8px 16px', background: 'var(--accent-color)', color: 'white', border: 'none', borderRadius: '8px', fontSize: '0.9rem' }}>
                            New Session
                        </button>
                        <div style={{ width: '1px', height: '24px', background: 'rgba(255,255,255,0.2)' }} />
                        <div style={{ display: 'flex', gap: '8px' }}>
                            <input
                                value={joinCode} onChange={e => setJoinCode(e.target.value)}
                                placeholder="Code"
                                style={{ width: '75px', padding: '8px 12px', borderRadius: '8px', background: 'rgba(0,0,0,0.4)', color: 'white', border: '1px solid rgba(255,255,255,0.1)', fontSize: '0.9rem' }}
                            />
                            <button onClick={handleJoin} className="btn" style={{ padding: '8px 16px', background: 'rgba(139, 92, 246, 0.2)', color: 'white', border: '1px solid var(--accent-color)', borderRadius: '8px', fontSize: '0.9rem' }}>
                                Join
                            </button>
                        </div>
                    </>
                ) : (
                    <button onClick={handleLeave} className="btn" style={{ padding: '8px 16px', background: 'rgba(239, 68, 68, 0.15)', color: '#ef4444', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: '8px', fontSize: '0.9rem' }}>
                        Leave Session
                    </button>
                )}
            </div>
        </div>
    );
};

export default SyncSession;

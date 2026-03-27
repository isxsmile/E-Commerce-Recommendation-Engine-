import React, { useState, useEffect } from 'react';
import axios from 'axios';
import ChatAssistant from './ChatAssistant';
import SyncSession from './SyncSession';

const Storefront = ({ token }) => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState(null);

    const fetchRecommendations = async () => {
        setLoading(true);
        try {
            const res = await axios.get('http://127.0.0.1:8000/recommendations', {
                params: { top_k: 8, t: new Date().getTime() },
                headers: { Authorization: `Bearer ${token}` }
            });

            const enrichedItems = (res.data.items || []).map((meta, idx) => ({
                ...meta,
                id: res.data.ids[idx]
            }));

            setProducts(enrichedItems);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRecommendations();
    }, [token]);

    const showToast = (message) => {
        setToast(message);
        setTimeout(() => setToast(null), 3500);
    };

    const handleInteract = async (product) => {
        try {
            await axios.post('http://127.0.0.1:8000/interact', {
                item_id: product.id,
                interaction_type: 'click'
            }, {
                headers: { Authorization: `Bearer ${token}` }
            });
            showToast('Profile adapted based on click!');
            fetchRecommendations();
        } catch (err) {
            console.error(err);
        }
    };

    return (
        <div className="animate-fade-in">
            <div style={{ marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '20px' }}>
                <div style={{ flex: '1 1 300px' }}>
                    <h2 style={{ fontSize: '1.8rem', color: 'white', marginBottom: '8px' }}>Recommended for You</h2>
                    <p style={{ color: 'var(--text-secondary)' }}>
                        Click on items to simulate real-time adaptive profiling. The engine will exponentially update your vector and fetch new items.
                    </p>
                </div>

                <div style={{ flex: '1 1 450px' }}>
                    <SyncSession
                        token={token}
                        onSyncRefresh={(msg) => {
                            showToast(msg);
                            fetchRecommendations();
                        }}
                    />
                </div>
            </div>

            {loading ? (
                <div style={{ padding: '60px 0', color: 'var(--text-secondary)', textAlign: 'center' }}>
                    Querying Vector Space...
                </div>
            ) : (
                <div className="product-grid">
                    {products.map((p, i) => {
                        const tags = p.tags ? p.tags.split(', ') : [];
                        return (
                            <div
                                key={`${p.id}-${i}`}
                                className="glass-panel product-card"
                                onClick={() => handleInteract(p)}
                            >
                                <div className="product-image-placeholder">
                                    {p.title.substring(0, 2).toUpperCase()}
                                </div>
                                <div className="product-category">{p.category} • {p.brand}</div>
                                <h3 className="product-title">{p.title}</h3>

                                <div className="tag-list">
                                    {tags.slice(0, 3).map((t, idx) => (
                                        <span key={idx} className="tag">{t}</span>
                                    ))}
                                </div>

                                <div className="product-footer">
                                    <span className="product-price">${parseFloat(p.price).toFixed(2)}</span>
                                    <button className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>View</button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {toast && (
                <div className="toast-container">
                    <div className="toast">
                        {toast}
                    </div>
                </div>
            )}

            <ChatAssistant
                token={token}
                onRecommendationsUpdated={(msg) => {
                    showToast(msg || 'Recommendations updated via Chat!');
                    fetchRecommendations();
                }}
            />
        </div>
    );
};

export default Storefront;

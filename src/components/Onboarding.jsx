import React, { useState } from 'react';
import axios from 'axios';

const Onboarding = ({ token, onComplete }) => {
    const [interest, setInterest] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!interest) return;

        setLoading(true);

        try {
            await axios.get('http://127.0.0.1:8000/recommendations', {
                params: {
                    intent_text: interest,
                    top_k: 1
                },
                headers: { Authorization: `Bearer ${token}` }
            });
            onComplete();
        } catch (err) {
            console.error(err);
            alert('Failed to initialize vector profile');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="glass-panel animate-fade-in" style={{ maxWidth: '550px', margin: '80px auto' }}>
            <h2 style={{ fontSize: '1.75rem', marginBottom: '12px', color: 'white' }}>Welcome to HybridRec</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '32px', fontSize: '1.05rem', lineHeight: '1.6' }}>
                To overcome the <strong>User Cold-Start</strong> problem, please briefly describe what you are looking for today. Our NLP engine will vectorize your intent mapped to our catalog.
            </p>

            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: '24px' }}>
                    <label style={{ display: 'block', marginBottom: '10px', fontSize: '0.95rem', fontWeight: 500 }}>
                        What categories, brands, or features interest you?
                    </label>
                    <textarea
                        rows="4"
                        placeholder="e.g., I'm looking for high-end electronics like 4k monitors or mechanical keyboards. I also like running shoes."
                        value={interest}
                        onChange={(e) => setInterest(e.target.value)}
                        required
                        style={{ fontSize: '0.95rem', resize: 'vertical', width: '100%', padding: '12px', borderRadius: '8px', background: 'rgba(0,0,0,0.2)', color: 'white', border: '1px solid rgba(255,255,255,0.1)' }}
                    />
                </div>
                <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px' }} disabled={loading}>
                    {loading ? 'Embedding Intent...' : 'Encode Vector & Discover'}
                </button>
            </form>
        </div>
    );
};

export default Onboarding;

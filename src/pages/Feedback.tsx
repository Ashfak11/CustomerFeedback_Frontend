// src/pages/Feedback.tsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

export default function Feedback() {
    const [content, setContent] = useState('');
    const [mode, setMode] = useState<'add' | 'edit'>('add');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchFeedback = async () => {
            try {
                const res = await api.get('/feedback/me');
                if (res.data) {
                    setContent(res.data.content);
                    setMode('edit');
                } else {
                    setMode('add');
                }
            } catch (err: any) {
                if (err.response?.status === 404) {
                    setMode('add');
                } else {
                    setError('Failed to load feedback');
                }
            } finally {
                setLoading(false);
            }
        };
        fetchFeedback();
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setSuccess('');
        setSubmitting(true);
        try {
            if (mode === 'add') {
                await api.post('/feedback', { content });
                setMode('edit');
            } else {
                await api.put('/feedback', { content });
            }
            setSuccess('Feedback saved successfully!');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Something went wrong, please try again');
        } finally {
            setSubmitting(false);
        }
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        navigate('/login');
    };

    if (loading) return <div className="auth-container"><div className="feedback-card">Loading…</div></div>;

    return (
        <div className="feedback-container">
            <div className="feedback-card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <h2>My Feedback</h2>
                    <button onClick={handleLogout} className="logout-btn">Log Out</button>
                </div>
                <p className="subtitle">
                    You are in <span className="mode-badge">{mode === 'add' ? 'Add' : 'Edit'}</span> mode
                </p>
                {error && <div className="error">{error}</div>}
                {success && <div className="success">{success}</div>}
                <form onSubmit={handleSubmit}>
                    <textarea
                        placeholder="Write your feedback…"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        required
                    />
                    <button type="submit" className="btn-primary" disabled={submitting}>
                        {submitting ? 'Saving…' : (mode === 'add' ? 'Submit Feedback' : 'Update Feedback')}
                    </button>
                </form>
            </div>
        </div>
    );
}
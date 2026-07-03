// src/pages/AdminDashboard.tsx
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axios';

interface FeedbackItem {
    id: number;
    content: string;
    createdAt: string;
    username: string;
}

export default function AdminDashboard() {
    const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [actioningId, setActioningId] = useState<number | null>(null);
    const navigate = useNavigate();

    const fetchFeedbacks = async () => {
        try {
            const res = await api.get('/admin/feedback');
            setFeedbacks(res.data);
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to load');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchFeedbacks();
    }, []);

    const handleDelete = async (id: number) => {
        if (!window.confirm('Delete this feedback permanently?')) return;
        setError('');
        setActioningId(id);
        try {
            await api.delete(`/admin/feedback/${id}`);
            setFeedbacks(feedbacks.filter(f => f.id !== id));
        } catch (err: any) {
            setError(err.response?.data?.message || 'Delete failed — the item may have already been removed');
        } finally {
            setActioningId(null);
        }
    };

    const handleEdit = async (id: number, currentContent: string) => {
        const newContent = prompt('Edit feedback:', currentContent);
        if (newContent === null) return;
        if (newContent.trim() === '') return alert('Content cannot be empty');
        setError('');
        setActioningId(id);
        try {
            await api.put(`/admin/feedback/${id}`, { content: newContent });
            setFeedbacks(feedbacks.map(f => f.id === id ? { ...f, content: newContent } : f));
        } catch (err: any) {
            setError(err.response?.data?.message || 'Something went wrong, please try again');
        } finally {
            setActioningId(null);
        }
    };

    const handleView = (content: string) => {
        alert(content);
    };

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('role');
        navigate('/login');
    };

    if (loading) return <div className="admin-container"><div className="feedback-card">Loading…</div></div>;

    return (
        <div className="admin-container">
            <div className="admin-header">
                <h2>📋 Admin Dashboard</h2>
                <div className="admin-actions">
                    <span className="admin-badge">👤 Admin</span>
                    <button onClick={handleLogout} className="logout-btn">Log Out</button>
                </div>
            </div>
            {error && <div className="error">{error}</div>}
            <div className="table-wrapper">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th># ID</th>
                            <th>Feedback</th>
                            <th>Date</th>
                            <th style={{ minWidth: '140px' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {feedbacks.map((fb) => (
                            <tr key={fb.id}>
                                <td><code style={{ fontSize: '12px', background: '#f1f5f9', padding: '2px 8px', borderRadius: '6px' }}>{fb.id}</code></td>
                                <td>
                                    <div style={{ fontWeight: 500 }}>{fb.content}</div>
                                    <div style={{ fontSize: '12px', color: '#94a3b8', marginTop: '2px' }}>
                                        by <strong>{fb.username || 'unknown'}</strong>
                                    </div>
                                </td>
                                <td style={{ fontSize: '13px', color: '#475569' }}>
                                    {new Date(fb.createdAt).toLocaleString()}
                                </td>
                                <td>
                                    <div className="actions-cell">
                                        <button className="btn-warning btn-sm" onClick={() => handleView(fb.content)}>View</button>
                                        <button
                                            className="btn-warning btn-sm"
                                            onClick={() => handleEdit(fb.id, fb.content)}
                                            disabled={actioningId === fb.id}
                                        >
                                            {actioningId === fb.id ? '…' : 'Edit'}
                                        </button>
                                        <button
                                            className="btn-danger btn-sm"
                                            onClick={() => handleDelete(fb.id)}
                                            disabled={actioningId === fb.id}
                                        >
                                            {actioningId === fb.id ? '…' : 'Delete'}
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {feedbacks.length === 0 && (
                            <tr>
                                <td colSpan={4}>
                                    <div className="empty-state">
                                        <p>No feedbacks submitted yet.</p>
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
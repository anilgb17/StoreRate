import { useState, useEffect } from 'react';
import api from '../../api/axios';

export default function OwnerDashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        api.get('/owner/dashboard')
            .then(r => setData(r.data))
            .catch(err => setError(err.response?.data?.message || 'Failed to load dashboard'))
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="loading-wrap"><div className="spinner" /><span>Loading...</span></div>;
    if (error) return <div className="alert alert-error" style={{ maxWidth: 500, margin: '2rem auto' }}>{error}</div>;

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">My Store Dashboard</h1>
                <p className="page-subtitle">View ratings and feedback for your store</p>
            </div>

            {data && (
                <>
                    <div className="stats-grid">
                        <div className="stat-card">
                            <div className="stat-icon">🏪</div>
                            <div className="stat-value" style={{ fontSize: '1.4rem' }}>{data.store.name}</div>
                            <div className="stat-label">{data.store.address || 'Address not set'}</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon">⭐</div>
                            <div className="stat-value">{data.avgRating || '—'}</div>
                            <div className="stat-label">Average Rating</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-icon">👤</div>
                            <div className="stat-value">{data.ratings.length}</div>
                            <div className="stat-label">Total Raters</div>
                        </div>
                    </div>

                    <div className="page-header">
                        <h2 className="section-title">⭐ Users Who Rated Your Store</h2>
                    </div>

                    {data.ratings.length === 0 ? (
                        <div className="empty-state">
                            <h3>No ratings yet</h3>
                            <p>Once users submit ratings, they'll appear here</p>
                        </div>
                    ) : (
                        <div className="table-wrap">
                            <table>
                                <thead>
                                    <tr>
                                        <th>User Name</th>
                                        <th>Email</th>
                                        <th>Rating</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.ratings.map((r) => (
                                        <tr key={r.id}>
                                            <td>{r.user?.name || '—'}</td>
                                            <td>{r.user?.email || '—'}</td>
                                            <td>
                                                <span style={{ color: 'var(--accent)', fontWeight: 700 }}>
                                                    {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}
                                                </span>
                                                <span className="text-muted text-sm" style={{ marginLeft: '0.5rem' }}>({r.rating}/5)</span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

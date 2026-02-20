import { useState, useEffect } from 'react';
import api from '../../api/axios';

export default function AdminDashboard() {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get('/admin/stats')
            .then(r => setStats(r.data))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="loading-wrap"><div className="spinner" /><span>Loading...</span></div>;

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">Admin Dashboard</h1>
                <p className="page-subtitle">System overview and statistics</p>
            </div>

            <div className="stats-grid">
                <div className="stat-card">
                    <div className="stat-icon">👥</div>
                    <div className="stat-value">{stats?.totalUsers ?? '—'}</div>
                    <div className="stat-label">Total Users</div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon">🏪</div>
                    <div className="stat-value">{stats?.totalStores ?? '—'}</div>
                    <div className="stat-label">Total Stores</div>
                </div>
                <div className="stat-card">
                    <div className="stat-icon">⭐</div>
                    <div className="stat-value">{stats?.totalRatings ?? '—'}</div>
                    <div className="stat-label">Submitted Ratings</div>
                </div>
            </div>

            <div className="card">
                <p className="text-muted text-sm">
                    Use the navigation bar to manage <strong>Users</strong> and <strong>Stores</strong>. You can add new users with any role, view store ratings, and filter all data by name, email, address, or role.
                </p>
            </div>
        </div>
    );
}

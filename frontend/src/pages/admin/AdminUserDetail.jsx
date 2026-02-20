import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../api/axios';

export default function AdminUserDetail() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.get(`/admin/users/${id}`)
            .then(r => setUser(r.data))
            .catch(console.error)
            .finally(() => setLoading(false));
    }, [id]);

    if (loading) return <div className="loading-wrap"><div className="spinner" /><span>Loading...</span></div>;
    if (!user) return <div className="empty-state"><h3>User not found</h3></div>;

    const roleBadge = (role) => {
        if (role === 'admin') return <span className="badge badge-admin">Admin</span>;
        if (role === 'store_owner') return <span className="badge badge-owner">Store Owner</span>;
        return <span className="badge badge-user">User</span>;
    };

    return (
        <div>
            <div className="page-header flex items-center gap-3">
                <button className="btn btn-secondary btn-sm" onClick={() => navigate('/admin/users')}>← Back</button>
                <div>
                    <h1 className="page-title">User Detail</h1>
                    <p className="page-subtitle">View full user information</p>
                </div>
            </div>

            <div className="card" style={{ maxWidth: 600 }}>
                <div style={{ display: 'grid', gap: '1rem' }}>
                    {[
                        { label: 'Name', value: user.name },
                        { label: 'Email', value: user.email },
                        { label: 'Address', value: user.address || '—' },
                    ].map(({ label, value }) => (
                        <div key={label}>
                            <p className="form-label">{label}</p>
                            <p style={{ color: 'var(--text)', fontWeight: 500 }}>{value}</p>
                        </div>
                    ))}

                    <div>
                        <p className="form-label">Role</p>
                        {roleBadge(user.role)}
                    </div>

                    {user.role === 'store_owner' && (
                        <>
                            {user.storeName && (
                                <div>
                                    <p className="form-label">Store</p>
                                    <p style={{ color: 'var(--text)', fontWeight: 500 }}>{user.storeName}</p>
                                </div>
                            )}
                            <div>
                                <p className="form-label">Store Average Rating</p>
                                <p style={{ color: 'var(--accent)', fontWeight: 700, fontSize: '1.25rem' }}>
                                    {user.rating ? `⭐ ${user.rating}` : 'No ratings yet'}
                                </p>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

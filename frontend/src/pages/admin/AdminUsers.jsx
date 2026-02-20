import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

const SORTABLE = ['name', 'email', 'address', 'role'];

export default function AdminUsers() {
    const navigate = useNavigate();
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
    const [sort, setSort] = useState({ field: 'name', order: 'ASC' });

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const params = { ...filters, sortBy: sort.field, order: sort.order };
            const { data } = await api.get('/admin/users', { params });
            setUsers(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchUsers(); }, [sort]);

    const handleFilter = (e) => {
        e.preventDefault();
        fetchUsers();
    };

    const toggleSort = (field) => {
        setSort((s) => ({
            field,
            order: s.field === field && s.order === 'ASC' ? 'DESC' : 'ASC',
        }));
    };

    const SortIcon = ({ field }) => (
        <span className={`sort-icon ${sort.field === field ? 'active' : ''}`}>
            {sort.field === field ? (sort.order === 'ASC' ? '▲' : '▼') : '⇅'}
        </span>
    );

    const roleBadge = (role) => {
        if (role === 'admin') return <span className="badge badge-admin">Admin</span>;
        if (role === 'store_owner') return <span className="badge badge-owner">Store Owner</span>;
        return <span className="badge badge-user">User</span>;
    };

    return (
        <div>
            <div className="page-header flex items-center justify-between">
                <div>
                    <h1 className="page-title">Users</h1>
                    <p className="page-subtitle">Manage all platform users</p>
                </div>
                <button className="btn btn-primary" onClick={() => navigate('/admin/users/add')}>+ Add User</button>
            </div>

            <form className="filter-bar" onSubmit={handleFilter}>
                {['name', 'email', 'address'].map((f) => (
                    <input
                        key={f}
                        className="form-input"
                        placeholder={`Filter by ${f}`}
                        value={filters[f]}
                        onChange={(e) => setFilters((prev) => ({ ...prev, [f]: e.target.value }))}
                    />
                ))}
                <select
                    className="form-select"
                    style={{ maxWidth: 160 }}
                    value={filters.role}
                    onChange={(e) => setFilters((p) => ({ ...p, role: e.target.value }))}
                >
                    <option value="">All Roles</option>
                    <option value="admin">Admin</option>
                    <option value="user">User</option>
                    <option value="store_owner">Store Owner</option>
                </select>
                <button type="submit" className="btn btn-secondary">Filter</button>
                <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => { setFilters({ name: '', email: '', address: '', role: '' }); setTimeout(fetchUsers, 0); }}
                >
                    Clear
                </button>
            </form>

            {loading ? (
                <div className="loading-wrap"><div className="spinner" /><span>Loading...</span></div>
            ) : (
                <div className="table-wrap">
                    <table>
                        <thead>
                            <tr>
                                {SORTABLE.map((f) => (
                                    <th key={f} onClick={() => toggleSort(f)} className={sort.field === f ? 'sorted' : ''}>
                                        {f.charAt(0).toUpperCase() + f.slice(1).replace('_', ' ')} <SortIcon field={f} />
                                    </th>
                                ))}
                                <th>Rating</th>
                                <th>Details</th>
                            </tr>
                        </thead>
                        <tbody>
                            {users.length === 0 ? (
                                <tr><td colSpan={6} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No users found</td></tr>
                            ) : (
                                users.map((u) => (
                                    <tr key={u.id}>
                                        <td>{u.name}</td>
                                        <td>{u.email}</td>
                                        <td>{u.address || '—'}</td>
                                        <td>{roleBadge(u.role)}</td>
                                        <td>{u.rating ? <span style={{ color: 'var(--accent)' }}>⭐ {u.rating}</span> : '—'}</td>
                                        <td>
                                            <button
                                                className="btn btn-secondary btn-sm"
                                                onClick={() => navigate(`/admin/users/${u.id}`)}
                                            >
                                                View
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}

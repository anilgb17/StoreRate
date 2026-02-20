import { useState, useEffect } from 'react';
import api from '../../api/axios';

const SORTABLE = ['name', 'email', 'address'];

export default function AdminStores() {
    const [stores, setStores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ name: '', email: '', address: '' });
    const [sort, setSort] = useState({ field: 'name', order: 'ASC' });
    const [showAdd, setShowAdd] = useState(false);
    const [addForm, setAddForm] = useState({ name: '', email: '', address: '', owner_id: '' });
    const [addError, setAddError] = useState('');
    const [addSuccess, setAddSuccess] = useState('');
    const [storeOwners, setStoreOwners] = useState([]);


    const fetchStores = async () => {
        setLoading(true);
        try {
            const params = { ...filters, sortBy: sort.field, order: sort.order };
            const { data } = await api.get('/admin/stores', { params });
            setStores(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    // Load store_owner users for the dropdown
    useEffect(() => {
        api.get('/admin/users', { params: { role: 'store_owner' } })
            .then(r => setStoreOwners(r.data))
            .catch(console.error);
    }, []);

    useEffect(() => { fetchStores(); }, [sort]);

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

    const handleAddStore = async (e) => {
        e.preventDefault();
        setAddError('');
        setAddSuccess('');
        try {
            await api.post('/admin/stores', { ...addForm, owner_id: addForm.owner_id || null });
            setAddSuccess('Store added!');
            setAddForm({ name: '', email: '', address: '', owner_id: '' });
            fetchStores();
        } catch (err) {
            setAddError(err.response?.data?.message || 'Failed to add store');
        }
    };

    return (
        <div>
            <div className="page-header flex items-center justify-between">
                <div>
                    <h1 className="page-title">Stores</h1>
                    <p className="page-subtitle">Manage all registered stores</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowAdd(!showAdd)}>
                    {showAdd ? '✕ Cancel' : '+ Add Store'}
                </button>
            </div>

            {showAdd && (
                <div className="card mb-4" style={{ maxWidth: 480, marginBottom: '1.5rem' }}>
                    <h3 className="section-title">🏪 New Store</h3>
                    {addError && <div className="alert alert-error">{addError}</div>}
                    {addSuccess && <div className="alert alert-success">{addSuccess}</div>}
                    <form onSubmit={handleAddStore}>
                        {[
                            { name: 'name', label: 'Store Name', placeholder: 'Store name (required)' },
                            { name: 'email', label: 'Store Email', placeholder: 'store@example.com (required)' },
                            { name: 'address', label: 'Address', placeholder: 'Store address' },
                        ].map(({ name, label, placeholder }) => (
                            <div className="form-group" key={name}>
                                <label className="form-label">{label}</label>
                                <input
                                    className="form-input"
                                    name={name}
                                    value={addForm[name]}
                                    onChange={(e) => setAddForm(f => ({ ...f, [name]: e.target.value }))}
                                    placeholder={placeholder}
                                />
                            </div>
                        ))}
                        <div className="form-group">
                            <label className="form-label">Assign Store Owner <span className="text-muted text-sm">(optional)</span></label>
                            <select
                                className="form-select"
                                value={addForm.owner_id}
                                onChange={(e) => setAddForm(f => ({ ...f, owner_id: e.target.value }))}
                            >
                                <option value="">— No owner assigned —</option>
                                {storeOwners.map(o => (
                                    <option key={o.id} value={o.id}>{o.name} ({o.email})</option>
                                ))}
                            </select>
                            {storeOwners.length === 0 && (
                                <p className="text-muted text-sm" style={{ marginTop: '0.4rem' }}>No store_owner users yet. Add one via the Users page first.</p>
                            )}
                        </div>
                        <button type="submit" className="btn btn-primary">Add Store</button>
                    </form>
                </div>
            )}

            <form className="filter-bar" onSubmit={(e) => { e.preventDefault(); fetchStores(); }}>
                {SORTABLE.map((f) => (
                    <input
                        key={f}
                        className="form-input"
                        placeholder={`Filter by ${f}`}
                        value={filters[f]}
                        onChange={(e) => setFilters((prev) => ({ ...prev, [f]: e.target.value }))}
                    />
                ))}
                <button type="submit" className="btn btn-secondary">Filter</button>
                <button type="button" className="btn btn-secondary" onClick={() => { setFilters({ name: '', email: '', address: '' }); setTimeout(fetchStores, 0); }}>Clear</button>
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
                                        {f.charAt(0).toUpperCase() + f.slice(1)} <SortIcon field={f} />
                                    </th>
                                ))}
                                <th>Avg Rating</th>
                            </tr>
                        </thead>
                        <tbody>
                            {stores.length === 0 ? (
                                <tr><td colSpan={4} style={{ textAlign: 'center', color: 'var(--text-muted)' }}>No stores found</td></tr>
                            ) : (
                                stores.map((s) => (
                                    <tr key={s.id}>
                                        <td>{s.name}</td>
                                        <td>{s.email}</td>
                                        <td>{s.address || '—'}</td>
                                        <td>
                                            {s.avgRating
                                                ? <span style={{ color: 'var(--accent)', fontWeight: 600 }}>⭐ {s.avgRating}</span>
                                                : <span className="text-muted">No ratings</span>
                                            }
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

import { useState, useEffect } from 'react';
import api from '../../api/axios';

function Stars({ value, onChange, readOnly = false }) {
    const [hovered, setHovered] = useState(0);
    const display = hovered || value;
    return (
        <div className="stars">
            {[1, 2, 3, 4, 5].map((n) => (
                <span
                    key={n}
                    className={`star ${n <= display ? 'filled' : ''}`}
                    onClick={() => !readOnly && onChange && onChange(n)}
                    onMouseEnter={() => !readOnly && setHovered(n)}
                    onMouseLeave={() => !readOnly && setHovered(0)}
                    style={{ cursor: readOnly ? 'default' : 'pointer' }}
                >
                    ★
                </span>
            ))}
        </div>
    );
}

export default function UserStores() {
    const [stores, setStores] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({ name: '', address: '' });
    const [sort, setSort] = useState({ field: 'name', order: 'ASC' });
    const [pendingRatings, setPendingRatings] = useState({});
    const [submitting, setSubmitting] = useState({});
    const [messages, setMessages] = useState({});

    const fetchStores = async () => {
        setLoading(true);
        try {
            const params = { ...filters, sortBy: sort.field, order: sort.order };
            const { data } = await api.get('/stores', { params });
            setStores(data);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchStores(); }, [sort]);

    const handleSortToggle = (field) => {
        setSort((s) => ({
            field,
            order: s.field === field && s.order === 'ASC' ? 'DESC' : 'ASC',
        }));
    };

    const handleRatingSelect = (storeId, val) => {
        setPendingRatings((p) => ({ ...p, [storeId]: val }));
    };

    const handleSubmitRating = async (storeId) => {
        const rating = pendingRatings[storeId];
        if (!rating) return;
        setSubmitting((s) => ({ ...s, [storeId]: true }));
        try {
            await api.post('/ratings', { store_id: storeId, rating });
            setMessages((m) => ({ ...m, [storeId]: '✅ Rating submitted!' }));
            setTimeout(() => {
                setMessages((m) => ({ ...m, [storeId]: '' }));
                fetchStores();
            }, 1500);
        } catch (err) {
            setMessages((m) => ({ ...m, [storeId]: '❌ Failed to submit' }));
        } finally {
            setSubmitting((s) => ({ ...s, [storeId]: false }));
        }
    };

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">Browse Stores</h1>
                <p className="page-subtitle">Find and rate stores on the platform</p>
            </div>

            <form className="filter-bar" onSubmit={(e) => { e.preventDefault(); fetchStores(); }}>
                <input
                    className="form-input"
                    placeholder="Search by name"
                    value={filters.name}
                    onChange={(e) => setFilters((p) => ({ ...p, name: e.target.value }))}
                />
                <input
                    className="form-input"
                    placeholder="Search by address"
                    value={filters.address}
                    onChange={(e) => setFilters((p) => ({ ...p, address: e.target.value }))}
                />
                <select
                    className="form-select"
                    style={{ maxWidth: 180 }}
                    value={`${sort.field}-${sort.order}`}
                    onChange={(e) => {
                        const [field, order] = e.target.value.split('-');
                        setSort({ field, order });
                    }}
                >
                    <option value="name-ASC">Name A→Z</option>
                    <option value="name-DESC">Name Z→A</option>
                    <option value="address-ASC">Address A→Z</option>
                    <option value="address-DESC">Address Z→A</option>
                </select>
                <button type="submit" className="btn btn-secondary">Search</button>
                <button type="button" className="btn btn-secondary" onClick={() => { setFilters({ name: '', address: '' }); setTimeout(fetchStores, 0); }}>Clear</button>
            </form>

            {loading ? (
                <div className="loading-wrap"><div className="spinner" /><span>Loading stores...</span></div>
            ) : stores.length === 0 ? (
                <div className="empty-state">
                    <h3>No stores found</h3>
                    <p>Try adjusting your search filters</p>
                </div>
            ) : (
                <div className="stores-grid">
                    {stores.map((store) => {
                        const pending = pendingRatings[store.id] || store.userRating || 0;
                        return (
                            <div key={store.id} className="store-card">
                                <h3 className="store-name">{store.name}</h3>
                                <p className="store-address">📍 {store.address || 'Address not provided'}</p>

                                <div className="store-rating-row">
                                    <div className="avg-rating-pill">
                                        ⭐ {store.avgRating || 'Unrated'}
                                    </div>
                                    {store.userRating && (
                                        <div className="user-submitted">
                                            Your rating: <span>{store.userRating}★</span>
                                        </div>
                                    )}
                                </div>

                                <hr className="divider" />

                                <div>
                                    <p className="form-label mb-2">{store.userRating ? 'Update your rating:' : 'Submit your rating:'}</p>
                                    <Stars
                                        value={pending}
                                        onChange={(val) => handleRatingSelect(store.id, val)}
                                    />
                                    {messages[store.id] && (
                                        <p className="text-sm mt-1" style={{ color: messages[store.id].includes('✅') ? 'var(--success)' : 'var(--danger)' }}>
                                            {messages[store.id]}
                                        </p>
                                    )}
                                    {pendingRatings[store.id] && pendingRatings[store.id] !== store.userRating && (
                                        <button
                                            className="btn btn-primary btn-sm"
                                            style={{ marginTop: '0.75rem' }}
                                            onClick={() => handleSubmitRating(store.id)}
                                            disabled={submitting[store.id]}
                                        >
                                            {submitting[store.id] ? 'Submitting…' : store.userRating ? 'Update Rating' : 'Submit Rating'}
                                        </button>
                                    )}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

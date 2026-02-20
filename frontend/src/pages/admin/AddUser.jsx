import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../api/axios';

function validate(form) {
    const errs = {};
    if (!form.name || form.name.length < 20 || form.name.length > 60)
        errs.name = 'Name must be 20–60 characters';
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
        errs.email = 'Enter a valid email';
    if (form.address && form.address.length > 400)
        errs.address = 'Address max 400 chars';
    if (!form.password) {
        errs.password = 'Password required';
    } else if (form.password.length < 8 || form.password.length > 16) {
        errs.password = 'Password must be 8–16 characters';
    } else if (!/[A-Z]/.test(form.password)) {
        errs.password = 'Must contain at least one uppercase letter';
    } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(form.password)) {
        errs.password = 'Must contain at least one special character';
    }
    if (!form.role) errs.role = 'Role required';
    return errs;
}

export default function AddUser() {
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: '', email: '', address: '', password: '', role: 'user' });
    const [errors, setErrors] = useState({});
    const [apiError, setApiError] = useState('');
    const [success, setSuccess] = useState('');
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
        setErrors((er) => ({ ...er, [e.target.name]: '' }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const errs = validate(form);
        if (Object.keys(errs).length) { setErrors(errs); return; }
        setLoading(true);
        setApiError('');
        setSuccess('');
        try {
            await api.post('/admin/users', form);
            setSuccess('User created successfully!');
            setForm({ name: '', email: '', address: '', password: '', role: 'user' });
        } catch (err) {
            const msg = err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || 'Failed to create user';
            setApiError(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <div className="page-header flex items-center gap-3">
                <button className="btn btn-secondary btn-sm" onClick={() => navigate('/admin/users')}>← Back</button>
                <div>
                    <h1 className="page-title">Add User</h1>
                    <p className="page-subtitle">Create a new user with any role</p>
                </div>
            </div>

            <div className="card" style={{ maxWidth: 480 }}>
                {apiError && <div className="alert alert-error">{apiError}</div>}
                {success && <div className="alert alert-success">{success}</div>}

                <form onSubmit={handleSubmit}>
                    {[
                        { name: 'name', label: 'Full Name (20–60 chars)', type: 'text', placeholder: 'Full name (minimum 20 characters)' },
                        { name: 'email', label: 'Email', type: 'email', placeholder: 'user@example.com' },
                        { name: 'address', label: 'Address (max 400 chars)', type: 'text', placeholder: 'Street, City, Country' },
                        { name: 'password', label: 'Password (8-16 chars, 1 uppercase, 1 special)', type: 'password', placeholder: '••••••••' },
                    ].map(({ name, label, type, placeholder }) => (
                        <div className="form-group" key={name}>
                            <label className="form-label">{label}</label>
                            <input
                                id={`add-user-${name}`}
                                name={name}
                                type={type}
                                className={`form-input ${errors[name] ? 'error' : ''}`}
                                placeholder={placeholder}
                                value={form[name]}
                                onChange={handleChange}
                            />
                            {errors[name] && <p className="field-error">{errors[name]}</p>}
                        </div>
                    ))}

                    <div className="form-group">
                        <label className="form-label">Role</label>
                        <select
                            id="add-user-role"
                            name="role"
                            className={`form-select ${errors.role ? 'error' : ''}`}
                            value={form.role}
                            onChange={handleChange}
                        >
                            <option value="user">Normal User</option>
                            <option value="store_owner">Store Owner</option>
                            <option value="admin">Admin</option>
                        </select>
                        {errors.role && <p className="field-error">{errors.role}</p>}
                    </div>

                    <button id="add-user-submit" type="submit" className="btn btn-primary btn-full" disabled={loading}>
                        {loading ? 'Creating…' : 'Create User'}
                    </button>
                </form>
            </div>
        </div>
    );
}

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

function validate(form) {
    const errs = {};
    if (!form.name || form.name.length < 20 || form.name.length > 60)
        errs.name = 'Name must be 20–60 characters';
    if (!form.email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
        errs.email = 'Enter a valid email';
    if (!form.address || form.address.length > 400)
        errs.address = 'Address required, max 400 chars';
    if (!form.password) {
        errs.password = 'Password required';
    } else if (form.password.length < 8 || form.password.length > 16) {
        errs.password = 'Password must be 8–16 characters';
    } else if (!/[A-Z]/.test(form.password)) {
        errs.password = 'Password must have at least one uppercase letter';
    } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(form.password)) {
        errs.password = 'Password must have at least one special character';
    }
    return errs;
}

export default function Register() {
    const { register } = useAuth();
    const navigate = useNavigate();
    const [form, setForm] = useState({ name: '', email: '', address: '', password: '' });
    const [errors, setErrors] = useState({});
    const [apiError, setApiError] = useState('');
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
        try {
            await register(form);
            navigate('/stores');
        } catch (err) {
            const msg = err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || 'Registration failed';
            setApiError(msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">
                <div className="auth-logo">
                    <h1>⭐ StoreRate</h1>
                    <p>Create your account</p>
                </div>

                {apiError && <div className="alert alert-error">{apiError}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Full Name <span className="text-muted text-sm">(20–60 chars)</span></label>
                        <input
                            id="reg-name"
                            name="name"
                            className={`form-input ${errors.name ? 'error' : ''}`}
                            placeholder="Your full name (min 20 characters)"
                            value={form.name}
                            onChange={handleChange}
                        />
                        {errors.name && <p className="field-error">{errors.name}</p>}
                    </div>

                    <div className="form-group">
                        <label className="form-label">Email</label>
                        <input
                            id="reg-email"
                            name="email"
                            type="email"
                            className={`form-input ${errors.email ? 'error' : ''}`}
                            placeholder="you@example.com"
                            value={form.email}
                            onChange={handleChange}
                        />
                        {errors.email && <p className="field-error">{errors.email}</p>}
                    </div>

                    <div className="form-group">
                        <label className="form-label">Address <span className="text-muted text-sm">(max 400 chars)</span></label>
                        <input
                            id="reg-address"
                            name="address"
                            className={`form-input ${errors.address ? 'error' : ''}`}
                            placeholder="Your full address"
                            value={form.address}
                            onChange={handleChange}
                        />
                        {errors.address && <p className="field-error">{errors.address}</p>}
                    </div>

                    <div className="form-group">
                        <label className="form-label">Password <span className="text-muted text-sm">(8-16 chars, 1 uppercase, 1 special)</span></label>
                        <input
                            id="reg-password"
                            name="password"
                            type="password"
                            className={`form-input ${errors.password ? 'error' : ''}`}
                            placeholder="••••••••"
                            value={form.password}
                            onChange={handleChange}
                        />
                        {errors.password && <p className="field-error">{errors.password}</p>}
                    </div>

                    <button id="reg-submit" type="submit" className="btn btn-primary btn-full" disabled={loading}>
                        {loading ? 'Creating account…' : 'Create Account'}
                    </button>
                </form>

                <div className="auth-footer">
                    Already have an account? <Link to="/login">Sign in</Link>
                </div>
            </div>
        </div>
    );
}

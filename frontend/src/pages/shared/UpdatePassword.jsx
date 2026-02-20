import { useState } from 'react';
import api from '../../api/axios';

function validate(form) {
    const errs = {};
    if (!form.currentPassword) errs.currentPassword = 'Current password required';
    if (!form.newPassword) {
        errs.newPassword = 'New password required';
    } else if (form.newPassword.length < 8 || form.newPassword.length > 16) {
        errs.newPassword = 'Password must be 8–16 characters';
    } else if (!/[A-Z]/.test(form.newPassword)) {
        errs.newPassword = 'Must contain at least one uppercase letter';
    } else if (!/[!@#$%^&*(),.?":{}|<>]/.test(form.newPassword)) {
        errs.newPassword = 'Must contain at least one special character';
    }
    return errs;
}

export default function UpdatePassword() {
    const [form, setForm] = useState({ currentPassword: '', newPassword: '' });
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
            const { data } = await api.patch('/auth/password', form);
            setSuccess(data.message || 'Password updated successfully!');
            setForm({ currentPassword: '', newPassword: '' });
        } catch (err) {
            setApiError(err.response?.data?.message || 'Failed to update password');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">Update Password</h1>
                <p className="page-subtitle">Change your account password securely</p>
            </div>

            <div className="card" style={{ maxWidth: 420 }}>
                {apiError && <div className="alert alert-error">{apiError}</div>}
                {success && <div className="alert alert-success">{success}</div>}

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Current Password</label>
                        <input
                            id="current-password"
                            name="currentPassword"
                            type="password"
                            className={`form-input ${errors.currentPassword ? 'error' : ''}`}
                            placeholder="••••••••"
                            value={form.currentPassword}
                            onChange={handleChange}
                        />
                        {errors.currentPassword && <p className="field-error">{errors.currentPassword}</p>}
                    </div>

                    <div className="form-group">
                        <label className="form-label">New Password <span className="text-muted text-sm">(8-16 chars, 1 uppercase, 1 special)</span></label>
                        <input
                            id="new-password"
                            name="newPassword"
                            type="password"
                            className={`form-input ${errors.newPassword ? 'error' : ''}`}
                            placeholder="••••••••"
                            value={form.newPassword}
                            onChange={handleChange}
                        />
                        {errors.newPassword && <p className="field-error">{errors.newPassword}</p>}
                    </div>

                    <button id="update-password-submit" type="submit" className="btn btn-primary btn-full" disabled={loading}>
                        {loading ? 'Updating…' : 'Update Password'}
                    </button>
                </form>
            </div>
        </div>
    );
}

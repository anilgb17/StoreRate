import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const isActive = (path) => location.pathname.startsWith(path) ? 'active' : '';

    return (
        <nav className="navbar">
            <Link to="/" className="navbar-brand">⭐ StoreRate</Link>
            <div className="navbar-nav">
                {user?.role === 'admin' && (
                    <>
                        <Link to="/admin/dashboard" className={`nav-link ${isActive('/admin/dashboard')}`}>Dashboard</Link>
                        <Link to="/admin/users" className={`nav-link ${isActive('/admin/users')}`}>Users</Link>
                        <Link to="/admin/stores" className={`nav-link ${isActive('/admin/stores')}`}>Stores</Link>
                    </>
                )}
                {user?.role === 'user' && (
                    <>
                        <Link to="/stores" className={`nav-link ${isActive('/stores')}`}>Stores</Link>
                        <Link to="/update-password" className={`nav-link ${isActive('/update-password')}`}>Password</Link>
                    </>
                )}
                {user?.role === 'store_owner' && (
                    <>
                        <Link to="/owner/dashboard" className={`nav-link ${isActive('/owner/dashboard')}`}>My Store</Link>
                        <Link to="/update-password" className={`nav-link ${isActive('/update-password')}`}>Password</Link>
                    </>
                )}
                {user ? (
                    <button className="nav-btn" onClick={handleLogout}>Logout</button>
                ) : (
                    <>
                        <Link to="/login" className="nav-link">Login</Link>
                        <Link to="/register" className="nav-link">Register</Link>
                    </>
                )}
            </div>
        </nav>
    );
}

import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import Navbar from './components/Navbar';

import Login from './pages/auth/Login';
import Register from './pages/auth/Register';

import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminUserDetail from './pages/admin/AdminUserDetail';
import AddUser from './pages/admin/AddUser';
import AdminStores from './pages/admin/AdminStores';

import UserStores from './pages/user/UserStores';
import OwnerDashboard from './pages/owner/OwnerDashboard';
import UpdatePassword from './pages/shared/UpdatePassword';

function DefaultRedirect() {
    const { user } = useAuth();
    if (!user) return <Navigate to="/login" replace />;
    if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
    if (user.role === 'store_owner') return <Navigate to="/owner/dashboard" replace />;
    return <Navigate to="/stores" replace />;
}

function AppLayout({ children }) {
    return (
        <div className="app-layout">
            <Navbar />
            <main className="main-content">{children}</main>
        </div>
    );
}

function App() {
    return (
        <AuthProvider>
            <BrowserRouter>
                <Routes>
                    {/* Public */}
                    <Route path="/login" element={<Login />} />
                    <Route path="/register" element={<Register />} />

                    {/* Root redirect */}
                    <Route path="/" element={<DefaultRedirect />} />

                    {/* Admin routes */}
                    <Route
                        path="/admin/dashboard"
                        element={
                            <ProtectedRoute roles={['admin']}>
                                <AppLayout><AdminDashboard /></AppLayout>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/users"
                        element={
                            <ProtectedRoute roles={['admin']}>
                                <AppLayout><AdminUsers /></AppLayout>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/users/add"
                        element={
                            <ProtectedRoute roles={['admin']}>
                                <AppLayout><AddUser /></AppLayout>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/users/:id"
                        element={
                            <ProtectedRoute roles={['admin']}>
                                <AppLayout><AdminUserDetail /></AppLayout>
                            </ProtectedRoute>
                        }
                    />
                    <Route
                        path="/admin/stores"
                        element={
                            <ProtectedRoute roles={['admin']}>
                                <AppLayout><AdminStores /></AppLayout>
                            </ProtectedRoute>
                        }
                    />

                    {/* Normal User routes */}
                    <Route
                        path="/stores"
                        element={
                            <ProtectedRoute roles={['user']}>
                                <AppLayout><UserStores /></AppLayout>
                            </ProtectedRoute>
                        }
                    />

                    {/* Store Owner routes */}
                    <Route
                        path="/owner/dashboard"
                        element={
                            <ProtectedRoute roles={['store_owner']}>
                                <AppLayout><OwnerDashboard /></AppLayout>
                            </ProtectedRoute>
                        }
                    />

                    {/* Shared: any logged-in user */}
                    <Route
                        path="/update-password"
                        element={
                            <ProtectedRoute roles={['admin', 'user', 'store_owner']}>
                                <AppLayout><UpdatePassword /></AppLayout>
                            </ProtectedRoute>
                        }
                    />

                    {/* Fallback */}
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </BrowserRouter>
        </AuthProvider>
    );
}

export default App;

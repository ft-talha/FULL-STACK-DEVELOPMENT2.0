import { useEffect, useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api/client';

export function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return children;
}

export function Navbar() {
  const { user, logout } = useAuth();
  const [catNames, setCatNames] = useState('');

  useEffect(() => {
    if (user?.role === 'TECHNICIAN' && user?.supportedCategoryIds?.length) {
      api.get('/categories').then((cats) => {
        const names = user.supportedCategoryIds
          .map((id) => cats.find((c) => c.id === id)?.name)
          .filter(Boolean)
          .join(', ');
        setCatNames(names);
      }).catch(() => {});
    } else {
      setCatNames('');
    }
  }, [user]);

  if (!user) return null;

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <Link to="/dashboard">FixFlow</Link>
        <span className="role-badge">{user.role}</span>
        {catNames && <span className="tech-spec-badge">{catNames}</span>}
      </div>
      <div className="nav-links">
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/requests">Requests</Link>
        {user.role === 'REQUESTER' && <Link to="/requests/new">+ New Request</Link>}
        {user.role === 'DISPATCHER' && <Link to="/categories">Categories</Link>}
        <span className="user-name">{user.fullName}</span>
        <button onClick={logout} className="btn btn-nav-logout">Logout</button>
      </div>
    </nav>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export function DashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [technicians, setTechnicians] = useState([]);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/reports/dashboard'),
      api.get('/users/technicians'),
      api.get('/categories'),
    ])
      .then(([dashData, techList, catList]) => {
        setStats(dashData);
        setTechnicians(techList);
        setCategories(catList);
      })
      .catch((err) => setError(err.message));
  }, []);

  const getTechCategories = (catIds = []) => {
    if (!catIds.length) return 'General';
    return catIds
      .map((id) => categories.find((c) => c.id === id)?.name || `Cat #${id}`)
      .join(', ');
  };

  if (error) return <div className="container"><div className="alert error">{error}</div></div>;
  if (!stats) return <div className="container"><p className="muted">Loading dashboard...</p></div>;

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>Welcome, {user.fullName}</h1>
          <p className="muted">Role: <strong>{user.role}</strong> • Live PostgreSQL Overview</p>
        </div>
        {user.role === 'REQUESTER' && (
          <Link to="/requests/new" className="btn btn-primary">+ Create Request</Link>
        )}
      </div>

      <div className="stats-grid">
        <div className="stat-card highlight">
          <span>TOTAL REQUESTS</span>
          <strong>{stats.totalRequests}</strong>
        </div>
        {Object.entries(stats.statusCounts || {}).map(([status, count]) => (
          <div key={status} className="stat-card">
            <span>{status}</span>
            <strong>{count}</strong>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginTop: '1.5rem' }}>
        <div className="section-title-row">
          <h3>Category-Wise Technical Team & Performance</h3>
          <span className="muted">{technicians.length} Active Technicians</span>
        </div>
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Technician Name</th>
              <th>Specialty Category</th>
              <th>Average Rating</th>
              <th>Completed Reviews</th>
            </tr>
          </thead>
          <tbody>
            {technicians.map((tech) => {
              const ratingRow = stats.technicianRatings?.find((r) => r.technicianId === tech.id);
              return (
                <tr key={tech.id}>
                  <td><strong>#{tech.id}</strong></td>
                  <td><strong>{tech.fullName}</strong></td>
                  <td>
                    <span className="badge cat-badge">{getTechCategories(tech.supportedCategoryIds)}</span>
                  </td>
                  <td>{ratingRow ? `${ratingRow.averageRating} / 5 ★` : 'No ratings yet'}</td>
                  <td>{ratingRow ? ratingRow.totalReviews : 0}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

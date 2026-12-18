import { useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';

export function RequestsPage() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [categories, setCategories] = useState([]);
  const [technicians, setTechnicians] = useState([]);
  const [filters, setFilters] = useState({ search: '', status: '', priority: '' });
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [selectedTechs, setSelectedTechs] = useState({});
  const [notes, setNotes] = useState({});
  const [ratings, setRatings] = useState({});
  const [submittedFeedback, setSubmittedFeedback] = useState({});

  const loadData = async () => {
    setError('');
    try {
      const [cats, techs] = await Promise.all([
        api.get('/categories'),
        api.get('/users/technicians'),
      ]);
      setCategories(cats);
      setTechnicians(techs);

      if (user.role === 'DISPATCHER') {
        const params = new URLSearchParams();
        if (filters.search) params.append('search', filters.search);
        if (filters.status) params.append('status', filters.status);
        if (filters.priority) params.append('priority', filters.priority);
        const res = await api.get(`/requests?${params.toString()}`);
        setRequests(res.items || []);
      } else {
        const res = await api.get('/requests/my');
        setRequests(res || []);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    loadData();
  }, [filters.status, filters.priority]);

  const runAction = async (fn, successMsg) => {
    setError('');
    setMessage('');
    try {
      await fn();
      setMessage(successMsg);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      await loadData();
    } catch (err) {
      setError(err.message);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const getCategoryName = (id) => categories.find((c) => c.id === id)?.name || `Category #${id}`;

  const getTechDisplay = (techId) => {
    if (!techId) return null;
    const tech = technicians.find((t) => t.id === techId);
    if (!tech) return `Technician #${techId}`;
    const spec = (tech.supportedCategoryIds || []).map(getCategoryName).join(', ');
    return `${tech.fullName} (${spec || 'General'})`;
  };

  return (
    <div className="container">
      <div className="page-header">
        <div>
          <h1>{user.role === 'DISPATCHER' ? 'All Maintenance Requests' : 'My Assigned & Submitted Requests'}</h1>
          <p className="muted">Track status, technician specialty assignments, and resolutions</p>
        </div>
        <button className="btn btn-outline" onClick={loadData}>Refresh List</button>
      </div>

      {error && <div className="alert error">{error}</div>}
      {message && <div className="alert success">{message}</div>}

      {user.role === 'DISPATCHER' && (
        <div className="card filter-bar">
          <input
            placeholder="Search by title, building, or room..."
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          />
          <select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
            <option value="">All Statuses</option>
            <option value="OPEN">OPEN</option>
            <option value="ASSIGNED">ASSIGNED</option>
            <option value="IN_PROGRESS">IN_PROGRESS</option>
            <option value="RESOLVED">RESOLVED</option>
            <option value="CLOSED">CLOSED</option>
            <option value="CANCELLED">CANCELLED</option>
          </select>
          <select value={filters.priority} onChange={(e) => setFilters({ ...filters, priority: e.target.value })}>
            <option value="">All Priorities</option>
            <option value="LOW">LOW</option>
            <option value="MEDIUM">MEDIUM</option>
            <option value="HIGH">HIGH</option>
          </select>
          <button className="btn btn-primary" onClick={loadData}>Search</button>
        </div>
      )}

      <div className="request-list">
        {requests.length === 0 && (
          <div className="card">
            <p className="muted">No maintenance requests match the current filter.</p>
          </div>
        )}
        {requests.map((req) => {
          const matchingTechs = technicians.filter((t) =>
            (t.supportedCategoryIds || []).includes(req.categoryId),
          );
          const defaultTechId = selectedTechs[req.id] || matchingTechs[0]?.id || technicians[0]?.id || '';
          const fbDone = submittedFeedback[req.id] || (req.feedbackRating ? { rating: req.feedbackRating, comment: req.feedbackComment } : null);

          return (
            <div key={req.id} className="card request-card">
              <div className="req-top">
                <div className="req-title-group">
                  <span className="req-id">#{req.id}</span>
                  <strong className="req-title">{req.title}</strong>
                  <span className={`badge status-${req.status}`}>{req.status}</span>
                  <span className={`badge prio-${req.priority}`}>{req.priority}</span>
                </div>
                <div className="req-meta">
                  <span className="badge cat-badge">{getCategoryName(req.categoryId)}</span>
                  <span className="location-tag">{req.building} • Room {req.room}</span>
                </div>
              </div>

              <p className="req-desc">{req.description}</p>

              {req.assignedTechnicianId && (
                <div className="tech-assigned-strip">
                  <strong>Assigned Technician:</strong>{' '}
                  <span>{getTechDisplay(req.assignedTechnicianId)}</span>
                </div>
              )}

              {req.resolutionNote && (
                <p className="note-box"><strong>Resolution Note:</strong> {req.resolutionNote}</p>
              )}

              <div className="actions">
                {user.role === 'DISPATCHER' && req.status === 'OPEN' && (
                  <div className="inline-form">
                    <select
                      className="tech-select"
                      value={defaultTechId}
                      onChange={(e) => setSelectedTechs({ ...selectedTechs, [req.id]: Number(e.target.value) })}
                    >
                      {technicians.map((t) => {
                        const spec = (t.supportedCategoryIds || []).map(getCategoryName).join(', ');
                        const isMatch = (t.supportedCategoryIds || []).includes(req.categoryId);
                        return (
                          <option key={t.id} value={t.id}>
                            {isMatch ? '★ ' : ''}{t.fullName} - {spec || 'General'} (#{t.id})
                          </option>
                        );
                      })}
                    </select>
                    <button
                      className="btn btn-primary"
                      onClick={() =>
                        runAction(
                          () => api.patch(`/requests/${req.id}/assign`, { technicianId: Number(defaultTechId) }),
                          `Assigned Request #${req.id} to ${getTechDisplay(Number(defaultTechId))}`,
                        )
                      }
                    >
                      Assign Technician
                    </button>
                  </div>
                )}

                {user.role === 'TECHNICIAN' && req.status === 'ASSIGNED' && (
                  <button
                    className="btn btn-primary"
                    onClick={() => runAction(() => api.patch(`/requests/${req.id}/start`), 'Work started!')}
                  >
                    Start Work
                  </button>
                )}

                {user.role === 'TECHNICIAN' && req.status === 'IN_PROGRESS' && (
                  <div className="inline-form">
                    <input
                      placeholder="Enter resolution summary..."
                      value={notes[req.id] || ''}
                      onChange={(e) => setNotes({ ...notes, [req.id]: e.target.value })}
                    />
                    <button
                      className="btn btn-primary"
                      onClick={() =>
                        runAction(
                          () =>
                            api.patch(`/requests/${req.id}/resolve`, {
                              resolutionNote: notes[req.id] || 'Issue resolved and verified',
                            }),
                          'Request marked as resolved!',
                        )
                      }
                    >
                      Resolve Request
                    </button>
                  </div>
                )}

                {user.role === 'REQUESTER' && req.status === 'OPEN' && (
                  <button
                    className="btn btn-danger"
                    onClick={() => runAction(() => api.patch(`/requests/${req.id}/cancel`), 'Request cancelled')}
                  >
                    Cancel Request
                  </button>
                )}

                {user.role === 'REQUESTER' && req.status === 'RESOLVED' && (
                  <>
                    <button
                      className="btn btn-primary"
                      onClick={() => runAction(() => api.patch(`/requests/${req.id}/close`), 'Request closed!')}
                    >
                      Approve & Close
                    </button>
                    <div className="inline-form">
                      <input
                        placeholder="Reason if issue persists..."
                        value={notes[req.id] || ''}
                        onChange={(e) => setNotes({ ...notes, [req.id]: e.target.value })}
                      />
                      <button
                        className="btn btn-outline"
                        onClick={() =>
                          runAction(
                            () =>
                              api.patch(`/requests/${req.id}/reopen`, {
                                reason: notes[req.id] || 'Issue still persists',
                              }),
                            'Request reopened!',
                          )
                        }
                      >
                        Reopen
                      </button>
                    </div>
                  </>
                )}

                {user.role === 'REQUESTER' && req.status === 'CLOSED' && (
                  fbDone ? (
                    <span className="badge status-RESOLVED">
                      ✓ Feedback Submitted ({fbDone.rating} ★){fbDone.comment ? ` - "${fbDone.comment}"` : ''}
                    </span>
                  ) : (
                    <div className="inline-form">
                      <select
                        className="rating-select"
                        value={ratings[req.id]?.rating || 5}
                        onChange={(e) =>
                          setRatings({
                            ...ratings,
                            [req.id]: { ...ratings[req.id], rating: Number(e.target.value) },
                          })
                        }
                      >
                        {[5, 4, 3, 2, 1].map((n) => (
                          <option key={n} value={n}>{n} ★</option>
                        ))}
                      </select>
                      <input
                        placeholder="Write feedback for technician..."
                        value={ratings[req.id]?.comment || ''}
                        onChange={(e) =>
                          setRatings({
                            ...ratings,
                            [req.id]: { ...ratings[req.id], comment: e.target.value },
                          })
                        }
                      />
                      <button
                        className="btn btn-primary"
                        onClick={() => {
                          const chosenRating = ratings[req.id]?.rating || 5;
                          const chosenComment = ratings[req.id]?.comment || 'Excellent and timely repair!';
                          runAction(
                            async () => {
                              await api.post(`/requests/${req.id}/feedback`, {
                                rating: chosenRating,
                                comment: chosenComment,
                              });
                              setSubmittedFeedback((prev) => ({
                                ...prev,
                                [req.id]: { rating: chosenRating, comment: chosenComment },
                              }));
                            },
                            `Feedback (${chosenRating} ★) submitted successfully!`,
                          );
                        }}
                      >
                        Submit Feedback
                      </button>
                    </div>
                  )
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

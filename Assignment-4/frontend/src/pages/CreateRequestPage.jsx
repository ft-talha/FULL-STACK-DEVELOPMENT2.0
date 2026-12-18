import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';

export function CreateRequestPage() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    categoryId: '',
    building: '',
    room: '',
    priority: 'MEDIUM',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/categories').then((data) => {
      const active = data.filter((c) => c.active);
      setCategories(active);
      if (active.length) setForm((f) => ({ ...f, categoryId: active[0].id }));
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.post('/requests', { ...form, categoryId: Number(form.categoryId) });
      navigate('/requests');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <form className="card form-card" onSubmit={handleSubmit}>
        <h2>Submit Maintenance Request</h2>
        {error && <div className="alert error">{error}</div>}

        <label>Title (min 5 chars)</label>
        <input
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          minLength={5}
          required
        />

        <label>Description (min 20 chars)</label>
        <textarea
          rows={4}
          value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          minLength={20}
          required
        />

        <div className="row">
          <div>
            <label>Category</label>
            <select
              value={form.categoryId}
              onChange={(e) => setForm({ ...form, categoryId: e.target.value })}
              required
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>
          <div>
            <label>Priority</label>
            <select
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
            >
              <option value="LOW">LOW</option>
              <option value="MEDIUM">MEDIUM</option>
              <option value="HIGH">HIGH</option>
            </select>
          </div>
        </div>

        <div className="row">
          <div>
            <label>Building</label>
            <input
              value={form.building}
              onChange={(e) => setForm({ ...form, building: e.target.value })}
              required
            />
          </div>
          <div>
            <label>Room</label>
            <input
              value={form.room}
              onChange={(e) => setForm({ ...form, room: e.target.value })}
              required
            />
          </div>
        </div>

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? 'Submitting...' : 'Create Request'}
        </button>
      </form>
    </div>
  );
}

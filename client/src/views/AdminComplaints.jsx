import React, { useEffect, useState } from 'react';
import { useAuth } from '../state/auth';
import { apiRequest } from '../lib/api';

export default function AdminComplaints() {
  const { token } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState('');

  async function load() {
    setLoading(true);
    try {
      setError('');
      const data = await apiRequest('/api/complaints', { token });
      setComplaints(data.complaints || []);
    } catch (err) {
      setError(err.message || 'Failed to load complaints');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function setStatus(id, status) {
    setSavingId(id);
    try {
      await apiRequest(`/api/complaints/${id}/status`, { method: 'PATCH', token, body: { status } });
      await load();
    } catch (err) {
      setError(err.message || 'Failed to update status');
    } finally {
      setSavingId('');
    }
  }

  return (
    <div className="container">
      <div className="card">
        <h2 style={{ marginTop: 0 }}>All complaints</h2>
        {loading ? <p className="muted">Loading...</p> : null}
        {error ? <p className="error">{error}</p> : null}

        <div style={{ display: 'grid', gap: 12, marginTop: 12 }}>
          {complaints.map((c) => (
            <div key={c._id} className="card" style={{ boxShadow: 'none' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                <strong>{c.title}</strong>
                <span className="muted">{c.status}</span>
              </div>
              <div className="muted" style={{ marginTop: 6 }}>{c.description}</div>
              <div style={{ marginTop: 12 }} className="row">
                <button
                  className="btn"
                  disabled={savingId === c._id}
                  onClick={() => setStatus(c._id, 'new')}
                >
                  Mark new
                </button>
                <button
                  className="btn"
                  disabled={savingId === c._id}
                  onClick={() => setStatus(c._id, 'in_progress')}
                >
                  In progress
                </button>
                <button
                  className="btn"
                  disabled={savingId === c._id}
                  onClick={() => setStatus(c._id, 'resolved')}
                >
                  Resolved
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


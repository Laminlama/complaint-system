import React, { useEffect, useState } from 'react';
import { useAuth } from '../state/auth';
import { apiRequest } from '../lib/api';

export default function MyComplaints() {
  const { token } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        setError('');
        const data = await apiRequest('/api/complaints/my', { token });
        if (mounted) setComplaints(data.complaints || []);
      } catch (err) {
        if (mounted) setError(err.message || 'Failed to load complaints');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, [token]);

  return (
    <div className="container">
      <div className="card">
        <h2 style={{ marginTop: 0 }}>My complaints</h2>
        {loading ? <p className="muted">Loading...</p> : null}
        {error ? <p className="error">{error}</p> : null}
        {!loading && !error && complaints.length === 0 ? <p className="muted">No complaints yet.</p> : null}

        <div style={{ display: 'grid', gap: 12, marginTop: 12 }}>
          {complaints.map((c) => (
            <div key={c._id} className="card" style={{ boxShadow: 'none' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10, flexWrap: 'wrap' }}>
                <strong>{c.title}</strong>
                <span className="muted">{c.status}</span>
              </div>
              <div className="muted" style={{ marginTop: 6 }}>{c.description}</div>
              {c.imageUrl ? (
                <div style={{ marginTop: 10 }}>
                  <img
                    alt="complaint"
                    src={`http://localhost:5000${c.imageUrl}`}
                    style={{ maxWidth: '100%', borderRadius: 12, border: '1px solid #e2e8f0' }}
                  />
                </div>
              ) : null}
              {c.location?.lat != null && c.location?.lng != null ? (
                <div className="muted" style={{ marginTop: 8 }}>
                  Location: {c.location.lat}, {c.location.lng}
                </div>
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}


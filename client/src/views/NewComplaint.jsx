import React, { useMemo, useState } from 'react';
import { useAuth } from '../state/auth';
import { apiRequest } from '../lib/api';

export default function NewComplaint() {
  const { token } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [lat, setLat] = useState('');
  const [lng, setLng] = useState('');
  const [image, setImage] = useState(null);
  const [status, setStatus] = useState({ type: '', message: '' });
  const [submitting, setSubmitting] = useState(false);

  const canSubmit = useMemo(() => title.trim() && description.trim(), [title, description]);

  function useMyLocation() {
    setStatus({ type: '', message: '' });
    if (!navigator.geolocation) {
      setStatus({ type: 'error', message: 'Geolocation is not supported in this browser.' });
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLat(String(pos.coords.latitude));
        setLng(String(pos.coords.longitude));
      },
      () => setStatus({ type: 'error', message: 'Unable to get your location. Please allow location permission.' }),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function onSubmit(e) {
    e.preventDefault();
    setStatus({ type: '', message: '' });
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('title', title);
      fd.append('description', description);
      if (lat) fd.append('lat', lat);
      if (lng) fd.append('lng', lng);
      if (image) fd.append('image', image);

      await apiRequest('/api/complaints', { method: 'POST', token, body: fd, isFormData: true });
      setStatus({ type: 'success', message: 'Complaint submitted successfully.' });
      setTitle('');
      setDescription('');
      setLat('');
      setLng('');
      setImage(null);
    } catch (err) {
      setStatus({ type: 'error', message: err.message || 'Failed to submit complaint.' });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="container">
      <div className="card">
        <h2 style={{ marginTop: 0 }}>New complaint</h2>
        <p className="muted">Upload an image and optionally attach a location.</p>

        <form onSubmit={onSubmit}>
          <div className="row">
            <div className="grow">
              <label>Title</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Broken streetlight..." />
            </div>
          </div>

          <div style={{ marginTop: 12 }}>
            <label>Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Describe the issue..." />
          </div>

          <div style={{ marginTop: 12 }}>
            <label>Image (optional)</label>
            <input type="file" accept="image/*" onChange={(e) => setImage(e.target.files?.[0] || null)} />
          </div>

          <div style={{ marginTop: 12 }}>
            <label>Location (optional)</label>
            <div className="row">
              <div className="grow">
                <input value={lat} onChange={(e) => setLat(e.target.value)} placeholder="Latitude" />
              </div>
              <div className="grow">
                <input value={lng} onChange={(e) => setLng(e.target.value)} placeholder="Longitude" />
              </div>
              <button type="button" className="btn" onClick={useMyLocation}>Use my location</button>
            </div>
            <div className="muted" style={{ marginTop: 8 }}>
              (Map picker can be added next; this version uses lat/lng + device location.)
            </div>
          </div>

          {status.message ? (
            <div className={status.type === 'error' ? 'error' : 'success'} style={{ marginTop: 12 }}>
              {status.message}
            </div>
          ) : null}

          <div style={{ marginTop: 14 }}>
            <button className="btn primary" disabled={!canSubmit || submitting} type="submit">
              {submitting ? 'Submitting...' : 'Submit complaint'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}


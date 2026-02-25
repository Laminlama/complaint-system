import React from 'react';
import { Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';

import { useAuth } from './state/auth';
import Login from './views/Login.jsx';
import Signup from './views/Signup.jsx';
import NewComplaint from './views/NewComplaint.jsx';
import MyComplaints from './views/MyComplaints.jsx';
import AdminComplaints from './views/AdminComplaints.jsx';

function RequireAuth({ children }) {
  const { token } = useAuth();
  const location = useLocation();
  if (!token) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  return children;
}

function RequireRole({ roles, children }) {
  const { user } = useAuth();
  if (!user || !roles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
}

function NavBar() {
  const { user, logout, token } = useAuth();
  return (
    <div className="nav">
      <div className="nav-inner">
        <Link to="/">Complaint System</Link>
        <div className="nav-links">
          {token ? (
            <>
              <Link to="/complaints/new">New complaint</Link>
              <Link to="/complaints/my">My complaints</Link>
              {(user?.role === 'admin' || user?.role === 'department') && (
                <Link to="/admin/complaints">All complaints</Link>
              )}
              <span className="muted">{user?.name} ({user?.role})</span>
              <button className="btn" onClick={logout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login">Login</Link>
              <Link to="/signup">Signup</Link>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function Home() {
  const { token } = useAuth();
  return (
    <div className="container">
      <div className="card">
        <h2 style={{ marginTop: 0 }}>Welcome</h2>
        <p className="muted" style={{ marginBottom: 0 }}>
          Submit complaints with an image + location. Admin/department users can view all complaints.
        </p>
        <div style={{ marginTop: 14 }}>
          {token ? (
            <Link className="btn primary" to="/complaints/new">Create a complaint</Link>
          ) : (
            <Link className="btn primary" to="/login">Login to get started</Link>
          )}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <>
      <NavBar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route
          path="/complaints/new"
          element={
            <RequireAuth>
              <NewComplaint />
            </RequireAuth>
          }
        />
        <Route
          path="/complaints/my"
          element={
            <RequireAuth>
              <MyComplaints />
            </RequireAuth>
          }
        />
        <Route
          path="/admin/complaints"
          element={
            <RequireAuth>
              <RequireRole roles={['admin', 'department']}>
                <AdminComplaints />
              </RequireRole>
            </RequireAuth>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}


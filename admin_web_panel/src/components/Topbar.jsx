import { useNavigate } from 'react-router-dom';

import { useAuth } from '../hooks/useAuth';

export default function Topbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="topbar">
      <div className="topbar-copy">
        <p className="muted topbar-kicker" style={{ margin: 0 }}>
          Smart complaint routing and campus operations
        </p>
        <h1 className="page-title">University Complaint Management</h1>
      </div>
      <div className="topbar-actions">
        <div className="panel panel-body topbar-user">
          <strong>{user?.name}</strong>
          <div className="muted">{user?.role}</div>
        </div>
        <button
          className="button secondary"
          onClick={() => {
            logout();
            navigate('/login');
          }}
        >
          Logout
        </button>
      </div>
    </header>
  );
}

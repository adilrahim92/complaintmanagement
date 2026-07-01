import { FiBarChart2, FiClipboard, FiHome, FiLayers, FiMessageSquare, FiUsers } from 'react-icons/fi';
import { NavLink } from 'react-router-dom';

export default function Sidebar() {
  const links = [
    { to: '/', label: 'Overview', icon: <FiHome /> },
    { to: '/users', label: 'Users', icon: <FiUsers /> },
    { to: '/departments', label: 'Departments', icon: <FiLayers /> },
    { to: '/complaints', label: 'Complaints', icon: <FiClipboard /> },
    { to: '/analytics', label: 'Analytics', icon: <FiBarChart2 /> },
    { to: '/feedback', label: 'Feedback', icon: <FiMessageSquare /> },
  ];

  return (
    <aside className="sidebar">
      <div className="brand">
        <div className="brand-mark">CC</div>
        <div>
          <strong>CampusCare</strong>
          <div className="muted">Admin Console</div>
        </div>
      </div>

      <nav>
        {links.map((link) => (
          <NavLink key={link.to} to={link.to} className="nav-link">
            {link.icon}
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}

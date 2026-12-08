import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { getInitials } from '../../utils/id.js';
import {
  IconBook,
  IconBrandLogo,
  IconChart,
  IconDashboard,
  IconHistory,
  IconLogout,
  IconSettings,
  IconShield,
  IconX,
} from '../common/Icons.jsx';

export function SidebarContent({ onNavigate }) {
  const { user, isAdmin, logout } = useAuth();
  const linkClass = ({ isActive }) => `nav-link ${isActive ? 'active' : ''}`.trim();

  return (
    <>
      <div className="sidebar-brand">
        <Link to="/" className="brand-link" onClick={onNavigate}>
          <IconBrandLogo size={24} />
          <span>ExamFlow</span>
        </Link>
        {onNavigate && (
          <button
            type="button"
            className="btn btn-ghost btn-icon mobile-only-btn"
            onClick={onNavigate}
            aria-label="Close sidebar"
          >
            <IconX size={18} />
          </button>
        )}
      </div>

      <nav className="sidebar-nav" aria-label="Workspace navigation">
        <div className="sidebar-section-label">Assessments</div>
        <NavLink to="/dashboard" className={linkClass} onClick={onNavigate}>
          <IconDashboard size={17} />
          <span>Dashboard</span>
        </NavLink>
        <NavLink to="/exams" className={linkClass} onClick={onNavigate}>
          <IconBook size={17} />
          <span>Examinations</span>
        </NavLink>
        <NavLink to="/history" className={linkClass} onClick={onNavigate}>
          <IconHistory size={17} />
          <span>Exam History</span>
        </NavLink>
        <NavLink to="/analytics" className={linkClass} onClick={onNavigate}>
          <IconChart size={17} />
          <span>Analytics</span>
        </NavLink>

        {isAdmin && (
          <>
            <div className="sidebar-section-label">Administration</div>
            <NavLink to="/admin" className={linkClass} onClick={onNavigate}>
              <IconShield size={17} />
              <span>Admin Console</span>
            </NavLink>
          </>
        )}

        <div className="sidebar-section-label">Account</div>
        <NavLink to="/settings" className={linkClass} onClick={onNavigate}>
          <IconSettings size={17} />
          <span>Profile &amp; Settings</span>
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        {user && (
          <div className="sidebar-user-row">
            <span className="avatar" aria-hidden="true">
              {getInitials(user.name)}
            </span>
            <div className="sidebar-user-meta">
              <div className="sidebar-user-name">{user.name}</div>
              <div className="sidebar-user-role">{user.role} (Demo)</div>
            </div>
          </div>
        )}
        <button
          type="button"
          className="btn btn-secondary btn-sm btn-block"
          onClick={() => {
            logout();
            if (onNavigate) onNavigate();
          }}
        >
          <IconLogout size={15} />
          <span>Log Out</span>
        </button>
      </div>
    </>
  );
}

export function Sidebar() {
  return (
    <aside className="sidebar" aria-label="Sidebar">
      <SidebarContent />
    </aside>
  );
}

import { useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { useExamData } from '../../context/ExamDataContext.jsx';
import { IconMenu, IconX } from '../common/Icons.jsx';
import { ThemeToggle } from '../common/ThemeToggle.jsx';
import { Sidebar, SidebarContent } from './Sidebar.jsx';

export function AppLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { user } = useAuth();
  const { activeAttempt, storageWarning, clearStorageWarning } = useExamData();

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Sidebar />

      {drawerOpen && (
        <div
          className="drawer-backdrop"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setDrawerOpen(false);
          }}
        >
          <div className="drawer-panel" role="dialog" aria-modal="true" aria-label="Navigation menu">
            <SidebarContent onNavigate={() => setDrawerOpen(false)} />
          </div>
        </div>
      )}

      <div className="app-main-wrap">
        <header className="topbar no-print">
          <div className="topbar-left">
            <button
              type="button"
              className="btn btn-ghost btn-icon mobile-only-btn"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
            >
              <IconMenu size={20} />
            </button>
            <span
              style={{
                fontSize: '0.85rem',
                color: 'var(--text-muted)',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              Simulated Frontend Environment • {user?.role === 'admin' ? 'Administrator' : 'Student'} Mode
            </span>
          </div>

          <div className="topbar-right">
            {activeAttempt && (
              <Link
                to={`/exam/${activeAttempt.examId}/take`}
                className="btn btn-primary btn-sm"
              >
                Resume Active Exam
              </Link>
            )}
            <ThemeToggle />
          </div>
        </header>

        <main id="main-content" className="app-content">
          {storageWarning && (
            <div
              className="alert alert-warning no-print"
              role="alert"
              style={{ marginBottom: '1rem', justifyContent: 'space-between', alignItems: 'center' }}
            >
              <span>{storageWarning}</span>
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                onClick={clearStorageWarning}
                aria-label="Dismiss storage warning"
              >
                <IconX size={16} />
              </button>
            </div>
          )}
          <Outlet />
        </main>
      </div>
    </div>
  );
}

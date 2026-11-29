import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { IconBrandLogo, IconMenu, IconX } from '../common/Icons.jsx';
import { ThemeToggle } from '../common/ThemeToggle.jsx';

export function Navbar() {
  const { isAuthenticated, isAdmin } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="public-nav">
      <div className="container public-nav-inner">
        <Link
          to="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.6rem',
            fontWeight: 700,
            fontSize: '1.1rem',
            color: 'var(--text-primary)',
            textDecoration: 'none',
          }}
        >
          <IconBrandLogo size={28} />
          <span>ExamFlow</span>
        </Link>

        <nav className="public-nav-links" aria-label="Primary navigation">
          <a href="#categories" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
            Categories
          </a>
          <a href="#features" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
            Features
          </a>
          <a href="#how-it-works" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
            How It Works
          </a>
          <Link to="/exams" style={{ color: 'var(--text-secondary)', fontWeight: 500 }}>
            Browse Exams
          </Link>
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <ThemeToggle />
          {isAuthenticated ? (
            <Link
              to={isAdmin ? '/admin' : '/dashboard'}
              className="btn btn-primary btn-sm"
            >
              Open Workspace
            </Link>
          ) : (
            <Link to="/auth" className="btn btn-primary btn-sm">
              Demo Sign In
            </Link>
          )}
          <button
            type="button"
            className="btn btn-ghost btn-icon mobile-only-btn"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <IconX size={20} /> : <IconMenu size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          style={{
            borderTop: '1px solid var(--border-default)',
            backgroundColor: 'var(--bg-surface)',
            padding: '0.85rem 1rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '0.6rem',
          }}
        >
          <a href="#categories" onClick={() => setMobileOpen(false)}>
            Categories
          </a>
          <a href="#features" onClick={() => setMobileOpen(false)}>
            Features
          </a>
          <a href="#how-it-works" onClick={() => setMobileOpen(false)}>
            How It Works
          </a>
          <Link to="/exams" onClick={() => setMobileOpen(false)}>
            Browse Exams
          </Link>
          <Link to="/auth" onClick={() => setMobileOpen(false)}>
            Demo Sign In
          </Link>
        </nav>
      )}
    </header>
  );
}

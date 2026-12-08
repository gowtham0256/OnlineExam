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
        <Link to="/" className="brand-link">
          <IconBrandLogo size={26} />
          <span>ExamFlow</span>
        </Link>

        <nav className="public-nav-links" aria-label="Primary navigation">
          <a href="#categories">Subjects</a>
          <a href="#workflow">Workflow</a>
          <Link to="/exams">Assessments</Link>
        </nav>

        <div className="row-wrap">
          <ThemeToggle />
          {isAuthenticated ? (
            <Link to={isAdmin ? '/admin' : '/dashboard'} className="btn btn-primary btn-sm">
              Open Portal
            </Link>
          ) : (
            <Link to="/login" className="btn btn-primary btn-sm">
              Login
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
        <nav aria-label="Mobile navigation" className="mobile-nav-menu">
          <a href="#categories" onClick={() => setMobileOpen(false)}>
            Subjects
          </a>
          <a href="#workflow" onClick={() => setMobileOpen(false)}>
            Workflow
          </a>
          <Link to="/exams" onClick={() => setMobileOpen(false)}>
            Assessments
          </Link>
          <Link to="/login" onClick={() => setMobileOpen(false)}>
            Login
          </Link>
        </nav>
      )}
    </header>
  );
}

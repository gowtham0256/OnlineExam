import { Link } from 'react-router-dom';
import { IconAlert, IconShield } from '../components/common/Icons.jsx';

function ErrorPageShell({ title, code, description, icon, primaryAction, secondaryAction }) {
  return (
    <main
      className="container"
      style={{
        minHeight: '80vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '2rem 1rem',
      }}
    >
      <div className="card" style={{ maxWidth: 500, width: '100%', textAlign: 'center', padding: '2rem' }}>
        <div
          className="empty-state-icon"
          style={{ backgroundColor: 'var(--color-error-soft)', color: 'var(--color-error)' }}
        >
          {icon}
        </div>
        {code && (
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.35rem' }}>
            {code}
          </div>
        )}
        <h1 style={{ fontSize: '1.45rem', marginBottom: '0.5rem' }}>{title}</h1>
        <p style={{ fontSize: '0.92rem', marginBottom: '1.5rem' }}>{description}</p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
          {primaryAction}
          {secondaryAction}
        </div>
      </div>
    </main>
  );
}

export function NotFoundPage() {
  return (
    <ErrorPageShell
      code="404 • PAGE NOT FOUND"
      title="We couldn't find that route"
      description="The page you requested does not exist or may have moved. Use the links below to return safely."
      icon={<IconAlert size={22} />}
      primaryAction={
        <Link to="/dashboard" className="btn btn-primary">
          Go to Dashboard
        </Link>
      }
      secondaryAction={
        <Link to="/" className="btn btn-secondary">
          Landing Page
        </Link>
      }
    />
  );
}

export function InvalidExamPage({ message = 'The requested examination does not exist, was removed, or has no valid questions.' }) {
  return (
    <ErrorPageShell
      code="EXAMINATION UNAVAILABLE"
      title="Invalid or Unavailable Examination"
      description={message}
      icon={<IconAlert size={22} />}
      primaryAction={
        <Link to="/exams" className="btn btn-primary">
          Browse Examinations
        </Link>
      }
      secondaryAction={
        <Link to="/dashboard" className="btn btn-secondary">
          Back to Dashboard
        </Link>
      }
    />
  );
}

export function UnauthorizedPage() {
  return (
    <ErrorPageShell
      code="403 • SIMULATED ROUTE GUARD"
      title="Administrator Role Required"
      description="This simulated frontend route is restricted to Demo Administrator profiles. Switch to the Demo Administrator profile on the Auth page to inspect admin tools."
      icon={<IconShield size={22} />}
      primaryAction={
        <Link to="/dashboard" className="btn btn-primary">
          Return to Dashboard
        </Link>
      }
      secondaryAction={
        <Link to="/auth" className="btn btn-secondary">
          Switch Demo Profile
        </Link>
      }
    />
  );
}

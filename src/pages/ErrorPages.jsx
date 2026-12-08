import { Link } from 'react-router-dom';

function ErrorPageShell({ title, code, description, primaryAction, secondaryAction }) {
  return (
    <main className="centered-page">
      <div className="card centered-card">
        {code && (
          <div className="text-small" style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, marginBottom: '0.35rem' }}>
            {code}
          </div>
        )}
        <h1 className="page-title">{title}</h1>
        <p className="text-muted" style={{ marginBottom: '1.25rem' }}>{description}</p>
        <div className="row-wrap" style={{ justifyContent: 'center' }}>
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
      title="Page not found"
      description="The requested route does not exist or has moved. Return to the dashboard or home page."
      primaryAction={
        <Link to="/dashboard" className="btn btn-primary">
          Go to Dashboard
        </Link>
      }
      secondaryAction={
        <Link to="/" className="btn btn-secondary">
          Home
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
      primaryAction={
        <Link to="/exams" className="btn btn-primary">
          Browse Assessments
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
      code="403 • RESTRICTED ROUTE"
      title="Administrator Role Required"
      description="This route is restricted to authorized administrator accounts. Sign in with an administrator account to open the management console."
      primaryAction={
        <Link to="/dashboard" className="btn btn-primary">
          Return to Dashboard
        </Link>
      }
      secondaryAction={
        <Link to="/login" className="btn btn-secondary">
          Sign In
        </Link>
      }
    />
  );
}

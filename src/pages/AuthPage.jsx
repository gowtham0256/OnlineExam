import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button.jsx';
import { IconBrandLogo, IconEye, IconEyeOff, IconShield } from '../components/common/Icons.jsx';
import { Input } from '../components/common/Input.jsx';
import { Select } from '../components/common/Select.jsx';
import { ThemeToggle } from '../components/common/ThemeToggle.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { validateAuthForm } from '../utils/validation.js';

export default function AuthPage() {
  const { loginDemo, loginWithEmail, registerDemoProfile } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('student@examflow.demo');
  const [passcode, setPasscode] = useState('demo1234');
  const [role, setRole] = useState('student');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPasscode, setShowPasscode] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  const redirectTarget = location.state?.from;

  const navigateAfterAuth = (loggedUser) => {
    if (redirectTarget && redirectTarget !== '/auth') {
      navigate(redirectTarget, { replace: true });
      return;
    }
    navigate(loggedUser.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
  };

  const handleQuickDemo = (demoRole) => {
    const res = loginDemo(demoRole, rememberMe);
    if (res.ok) {
      showToast(`Signed in as Demo ${demoRole === 'admin' ? 'Administrator' : 'Student'}.`, 'success');
      navigateAfterAuth(res.user);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError('');

    const validation = validateAuthForm({ mode, name, email, passcode });
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});

    if (mode === 'login') {
      const res = loginWithEmail({ email, rememberMe });
      if (!res.ok) {
        setFormError(res.error);
        return;
      }
      showToast(`Welcome back, ${res.user.name}.`, 'success');
      navigateAfterAuth(res.user);
    } else {
      const res = registerDemoProfile({ name, email, role, rememberMe });
      if (!res.ok) {
        setFormError(res.error);
        return;
      }
      showToast(`Demo profile created for ${res.user.name}.`, 'success');
      navigateAfterAuth(res.user);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', backgroundColor: 'var(--bg-app)' }}>
      <header
        style={{
          height: 60,
          borderBottom: '1px solid var(--border-default)',
          backgroundColor: 'var(--bg-surface)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 1.25rem',
        }}
      >
        <Link
          to="/"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.55rem',
            fontWeight: 700,
            color: 'var(--text-primary)',
            textDecoration: 'none',
          }}
        >
          <IconBrandLogo size={26} />
          <span>ExamFlow</span>
        </Link>
        <ThemeToggle />
      </header>

      <main
        className="container"
        style={{
          flex: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2rem 1rem',
        }}
      >
        <div style={{ width: '100%', maxWidth: 920 }} className="grid-equal-two">
          <section className="card" style={{ padding: '1.5rem' }}>
            <div style={{ marginBottom: '1.25rem' }}>
              <span className="badge badge-warning" style={{ marginBottom: '0.6rem' }}>
                Simulated Frontend Authentication
              </span>
              <h1 style={{ fontSize: '1.45rem', marginBottom: '0.35rem' }}>
                {mode === 'login' ? 'Sign in to ExamFlow' : 'Create a Demo Profile'}
              </h1>
              <p style={{ fontSize: '0.88rem', margin: 0 }}>
                No real passwords or authentication secrets are stored in localStorage.
                Route protection is simulated for portfolio demonstration.
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Authentication mode"
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '0.5rem',
                marginBottom: '1.25rem',
              }}
            >
              <Button
                role="tab"
                aria-selected={mode === 'login'}
                variant={mode === 'login' ? 'primary' : 'secondary'}
                onClick={() => {
                  setMode('login');
                  setErrors({});
                  setFormError('');
                }}
              >
                Demo Login
              </Button>
              <Button
                role="tab"
                aria-selected={mode === 'register'}
                variant={mode === 'register' ? 'primary' : 'secondary'}
                onClick={() => {
                  setMode('register');
                  setErrors({});
                  setFormError('');
                }}
              >
                Demo Register
              </Button>
            </div>

            {formError && (
              <div className="alert alert-danger" role="alert" style={{ marginBottom: '1rem' }}>
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
              {mode === 'register' && (
                <Input
                  label="Full Name"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Priya Verma"
                  error={errors.name}
                  autoComplete="name"
                />
              )}

              <Input
                label="Email Address"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@examflow.demo"
                error={errors.email}
                autoComplete="email"
              />

              <Input
                label="Demo Access Code"
                type={showPasscode ? 'text' : 'password'}
                required
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                placeholder="Enter any 4+ character demo code"
                hint="Simulated client-side check only; never stored in browser storage."
                error={errors.passcode}
                rightAction={
                  <button
                    type="button"
                    className="input-action-btn"
                    onClick={() => setShowPasscode((prev) => !prev)}
                    aria-label={showPasscode ? 'Hide access code' : 'Show access code'}
                  >
                    {showPasscode ? <IconEyeOff size={16} /> : <IconEye size={16} />}
                  </button>
                }
              />

              {mode === 'register' && (
                <Select
                  label="Demo Profile Role"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  options={[
                    { value: 'student', label: 'Student (Take exams & view analytics)' },
                    { value: 'admin', label: 'Administrator (Manage exams & questions)' },
                  ]}
                />
              )}

              <label
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  fontSize: '0.875rem',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember profile on this device (unchecked uses sessionStorage)</span>
              </label>

              <Button type="submit" block size="lg">
                {mode === 'login' ? 'Sign In to Demo' : 'Create Demo Profile'}
              </Button>
            </form>
          </section>

          <aside style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="card" style={{ padding: '1.5rem' }}>
              <h2 style={{ fontSize: '1.125rem', marginBottom: '0.35rem' }}>
                One-Click Demo Profiles
              </h2>
              <p style={{ fontSize: '0.875rem', marginBottom: '1rem' }}>
                Jump straight into either role to evaluate the complete ExamFlow workflow.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                <div
                  style={{
                    border: '1px solid var(--border-default)',
                    borderRadius: 'var(--radius-md)',
                    padding: '0.95rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <strong>Aarav Sharma</strong>
                    <span className="badge badge-primary">Student</span>
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                    <code>student@examflow.demo</code> — Take timed exams, test refresh recovery, view analytics &amp; CSV history.
                  </div>
                  <Button
                    variant="primary"
                    size="sm"
                    block
                    onClick={() => handleQuickDemo('student')}
                    data-testid="demo-student-login"
                  >
                    Continue as Demo Student
                  </Button>
                </div>

                <div
                  style={{
                    border: '1px solid var(--border-default)',
                    borderRadius: 'var(--radius-md)',
                    padding: '0.95rem',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <strong>Dr. Meera Nair</strong>
                    <span className="badge badge-review">Administrator</span>
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '0.75rem' }}>
                    <code>admin@examflow.demo</code> — Create/edit/delete exams &amp; questions, configure marks, and publish assessments.
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    block
                    onClick={() => handleQuickDemo('admin')}
                    data-testid="demo-admin-login"
                  >
                    Continue as Demo Admin
                  </Button>
                </div>
              </div>
            </div>

            <div className="alert alert-info">
              <IconShield size={18} />
              <div style={{ fontSize: '0.83rem' }}>
                <strong>Architecture Note:</strong> All user profiles, question banks, and
                results are stored locally in browser storage so the app runs cleanly as a
                static frontend on Vercel.
              </div>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

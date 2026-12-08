import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button.jsx';
import { IconBrandLogo, IconEye, IconEyeOff } from '../components/common/Icons.jsx';
import { Input } from '../components/common/Input.jsx';
import { ThemeToggle } from '../components/common/ThemeToggle.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { validateAuthForm } from '../utils/validation.js';

export default function AuthPage({ initialMode = 'login' }) {
  const { loginDemo, loginWithEmail, registerDemoProfile } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('student@examflow.demo');
  const [passcode, setPasscode] = useState('demo1234');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPasscode, setShowPasscode] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');

  useEffect(() => {
    setMode(initialMode);
    setErrors({});
    setFormError('');
  }, [initialMode]);

  const redirectTarget = location.state?.from;

  const navigateAfterAuth = (loggedUser) => {
    if (redirectTarget && !['/auth', '/login', '/register'].includes(redirectTarget)) {
      navigate(redirectTarget, { replace: true });
      return;
    }
    navigate(loggedUser.role === 'admin' ? '/admin' : '/dashboard', { replace: true });
  };

  const handleQuickDemo = () => {
    const res = loginDemo('student', rememberMe);
    if (res.ok) {
      showToast('Signed in as Demo Student.', 'success');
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
      showToast(`Signed in as ${res.user.name}.`, 'success');
      navigateAfterAuth(res.user);
    } else {
      const res = registerDemoProfile({ name, email, rememberMe });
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
      <header className="public-nav">
        <div className="container public-nav-inner">
          <Link to="/" className="brand-link">
            <IconBrandLogo size={26} />
            <span>ExamFlow</span>
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="auth-main">
        <section className="card auth-card">
          <div className="section-gap">
            <h1 style={{ fontSize: '1.35rem', marginBottom: '0.25rem' }}>
              {mode === 'login' ? 'Sign in to ExamFlow' : 'Create Demo Profile'}
            </h1>
            <p className="text-small" style={{ margin: 0 }}>
              Simulated frontend authentication. Profiles are stored in browser storage without
              passwords or server credentials.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Authentication mode"
            className="tab-group section-gap"
            style={{ display: 'grid', gridTemplateColumns: '1fr 1fr' }}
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
            <div className="alert alert-danger section-gap" role="alert">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="stack-md section-gap">
            {mode === 'register' && (
              <Input
                label="Full Name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Priya Verma"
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
              placeholder="Minimum 4 characters"
              hint="Validated locally; not saved to browser storage."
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

            <label className="row-wrap text-small" style={{ cursor: 'pointer', color: 'var(--text-primary)' }}>
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
              />
              <span>Remember profile on this browser</span>
            </label>

            <Button type="submit" block>
              {mode === 'login' ? 'Sign In' : 'Create Profile'}
            </Button>
          </form>

          <div className="demo-box stack-sm">
            <div style={{ fontSize: '0.82rem', fontWeight: 600 }}>Quick Demo Access</div>
            <Button
              variant="secondary"
              size="sm"
              block
              onClick={handleQuickDemo}
              data-testid="demo-student-login"
            >
              Continue as Demo Student
            </Button>
            <div className="text-small">
              Student demo: <code>student@examflow.demo</code>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

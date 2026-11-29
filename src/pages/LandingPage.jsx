import { Link } from 'react-router-dom';
import { Navbar } from '../components/layout/Navbar.jsx';
import { CATEGORIES } from '../utils/constants.js';
import { useExamData } from '../context/ExamDataContext.jsx';
import {
  IconBook,
  IconChart,
  IconCheck,
  IconClock,
  IconShield,
} from '../components/common/Icons.jsx';

const PLATFORM_FEATURES = [
  {
    title: 'Resilient Countdown & Recovery',
    description:
      'Absolute-deadline timing survives page refreshes, browser restarts, and background tab throttling, with automatic submission at 00:00:00.',
    icon: <IconClock size={20} />,
  },
  {
    title: 'Interactive Question Palette',
    description:
      'Jump directly between questions with color-and-label indicators for visited, unanswered, answered, and marked-for-review states.',
    icon: <IconBook size={20} />,
  },
  {
    title: 'Dynamic Scoring & Explanations',
    description:
      'Configurable positive marks, negative penalties, and multiple-answer evaluation with instant category breakdown and answer review.',
    icon: <IconCheck size={20} />,
  },
  {
    title: 'Performance Analytics',
    description:
      'Track score progression, accuracy trends, strongest and weakest topics, and export attempt history as CSV reports.',
    icon: <IconChart size={20} />,
  },
  {
    title: 'Administrator Console',
    description:
      'Create, edit, publish, and manage examinations and question banks while keeping historical attempt snapshots immutable.',
    icon: <IconShield size={20} />,
  },
  {
    title: 'Accessible Light & Dark Themes',
    description:
      'WCAG-minded keyboard navigation, semantic landmarks, reduced-motion support, and responsive layouts from 320px to 1920px.',
    icon: <IconCheck size={20} />,
  },
];

const STEPS = [
  {
    step: '01',
    title: 'Choose an Examination',
    text: 'Filter across 7 technical and aptitude tracks by difficulty, duration, or keyword.',
  },
  {
    step: '02',
    title: 'Acknowledge Rules & Start',
    text: 'Review marks, negative-marking policy, and timer rules before launching focus mode.',
  },
  {
    step: '03',
    title: 'Attempt With Confidence',
    text: 'Auto-saved answers, review flags, and instant session recovery keep your progress safe.',
  },
  {
    step: '04',
    title: 'Review & Analyze',
    text: 'Inspect question-by-question explanations, printable scorecards, and subject analytics.',
  },
];

export default function LandingPage() {
  const { exams, questions } = useExamData();
  const publishedExamsCount = exams.filter((e) => e.published !== false).length;

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <a href="#landing-main" className="skip-link">
        Skip to main content
      </a>
      <Navbar />

      <main id="landing-main">
        <section className="hero-section">
          <div className="container hero-grid">
            <div>
              <span className="badge badge-primary" style={{ marginBottom: '1rem' }}>
                Online Examination &amp; Assessment Platform
              </span>
              <h1 className="hero-title">
                Structured assessments with resilient timing and actionable analytics.
              </h1>
              <p style={{ fontSize: '1.05rem', maxWidth: 580, marginBottom: '1.5rem' }}>
                ExamFlow delivers a commercial-grade examination workspace for technical
                screening, mock tests, and aptitude practice — complete with automatic
                session recovery, configurable negative marking, and an administrator
                authoring console.
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1.5rem' }}>
                <Link to="/auth" className="btn btn-primary btn-lg">
                  Launch Demo Workspace
                </Link>
                <Link to="/exams" className="btn btn-secondary btn-lg">
                  Explore {publishedExamsCount} Examinations
                </Link>
              </div>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '1.25rem',
                  fontSize: '0.875rem',
                  color: 'var(--text-muted)',
                }}
              >
                <span>
                  <strong style={{ color: 'var(--text-primary)' }}>{questions.length}+</strong>{' '}
                  Reviewed Questions
                </span>
                <span>
                  <strong style={{ color: 'var(--text-primary)' }}>{CATEGORIES.length}</strong>{' '}
                  Core Categories
                </span>
                <span>
                  <strong style={{ color: 'var(--text-primary)' }}>100%</strong> Frontend
                  Persistence
                </span>
              </div>
            </div>

            <div className="card" style={{ padding: '1.5rem' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '1rem',
                }}
              >
                <span style={{ fontWeight: 600, fontSize: '0.95rem' }}>
                  Assessment Workspace Snapshot
                </span>
                <span className="badge badge-success">Session Recovery Ready</span>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                  gap: '0.75rem',
                  marginBottom: '1rem',
                }}
              >
                <div
                  style={{
                    padding: '0.85rem',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--bg-surface-muted)',
                  }}
                >
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Deadline Timer
                  </div>
                  <div style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '1.15rem' }}>
                    00:19:42
                  </div>
                </div>
                <div
                  style={{
                    padding: '0.85rem',
                    borderRadius: 'var(--radius-md)',
                    backgroundColor: 'var(--bg-surface-muted)',
                  }}
                >
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                    Auto-Save Status
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--color-success)' }}>
                    Synced Locally
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                <span className="badge badge-success">Answered</span>
                <span className="badge badge-error">Unanswered</span>
                <span className="badge badge-review">Marked for Review</span>
                <span className="badge badge-neutral">Not Visited</span>
              </div>

              <p style={{ fontSize: '0.84rem', margin: 0 }}>
                Sign in with one click as a <strong>Demo Student</strong> or{' '}
                <strong>Demo Administrator</strong> to test timed exams, refresh recovery,
                analytics, and CRUD authoring.
              </p>
            </div>
          </div>
        </section>

        <section id="categories" className="section-block">
          <div className="container">
            <div style={{ marginBottom: '1.75rem' }}>
              <h2 className="section-heading">Examination Categories</h2>
              <p style={{ margin: 0 }}>
                Practice across seven curated web development and aptitude domains.
              </p>
            </div>

            <div className="grid-cards">
              {CATEGORIES.map((category) => {
                const count = questions.filter((q) => q.category === category).length;
                const examCount = exams.filter(
                  (e) => e.category === category && e.published !== false
                ).length;
                return (
                  <div key={category} className="card">
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: '0.5rem',
                      }}
                    >
                      <h3 style={{ fontSize: '1.05rem', margin: 0 }}>{category}</h3>
                      <span className="badge badge-primary">{count} Qs</span>
                    </div>
                    <p style={{ fontSize: '0.875rem', marginBottom: '0.85rem' }}>
                      {examCount} published {examCount === 1 ? 'assessment' : 'assessments'} with
                      explanations and topic breakdowns.
                    </p>
                    <Link
                      to={`/exams?category=${encodeURIComponent(category)}`}
                      style={{ fontSize: '0.875rem', fontWeight: 600 }}
                    >
                      View {category} exams →
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section
          id="features"
          className="section-block"
          style={{ backgroundColor: 'var(--bg-surface)', borderTop: '1px solid var(--border-default)', borderBottom: '1px solid var(--border-default)' }}
        >
          <div className="container">
            <div style={{ marginBottom: '1.75rem' }}>
              <h2 className="section-heading">Built for Reliability and Clarity</h2>
              <p style={{ margin: 0 }}>
                Engineered with clean state management, edge-case guards, and accessible UI patterns.
              </p>
            </div>

            <div className="grid-cards">
              {PLATFORM_FEATURES.map((feat) => (
                <div key={feat.title} className="card">
                  <div
                    className="stat-icon-box"
                    style={{ marginBottom: '0.85rem' }}
                    aria-hidden="true"
                  >
                    {feat.icon}
                  </div>
                  <h3 style={{ fontSize: '1.02rem', marginBottom: '0.4rem' }}>{feat.title}</h3>
                  <p style={{ fontSize: '0.875rem', margin: 0 }}>{feat.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="section-block">
          <div className="container">
            <div style={{ marginBottom: '1.75rem' }}>
              <h2 className="section-heading">How ExamFlow Works</h2>
              <p style={{ margin: 0 }}>
                From examination selection to post-assessment review in four structured steps.
              </p>
            </div>

            <div className="grid-stats">
              {STEPS.map((item) => (
                <div key={item.step} className="card">
                  <div
                    style={{
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.82rem',
                      fontWeight: 700,
                      color: 'var(--color-primary)',
                      marginBottom: '0.4rem',
                    }}
                  >
                    STEP {item.step}
                  </div>
                  <h3 style={{ fontSize: '1.02rem', marginBottom: '0.4rem' }}>{item.title}</h3>
                  <p style={{ fontSize: '0.86rem', margin: 0 }}>{item.text}</p>
                </div>
              ))}
            </div>

            <div
              className="card"
              style={{
                marginTop: '2.25rem',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '1rem',
              }}
            >
              <div>
                <h3 style={{ fontSize: '1.15rem', marginBottom: '0.25rem' }}>
                  Ready to evaluate your readiness?
                </h3>
                <p style={{ margin: 0, fontSize: '0.9rem' }}>
                  Try the simulated student or administrator workspace instantly with no account setup.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <Link to="/auth" className="btn btn-primary">
                  Start Demo Session
                </Link>
                <Link to="/exams" className="btn btn-secondary">
                  Browse All Exams
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div
          className="container"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '1rem',
            fontSize: '0.85rem',
            color: 'var(--text-muted)',
          }}
        >
          <div>
            <strong style={{ color: 'var(--text-primary)' }}>ExamFlow</strong> — Frontend
            Portfolio Application. Uses simulated browser authentication and local storage; not
            intended for high-stakes proctored assessments.
          </div>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <Link to="/auth">Demo Login</Link>
            <Link to="/exams">Examinations</Link>
            <Link to="/dashboard">Dashboard</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

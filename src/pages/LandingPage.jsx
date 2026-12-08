import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ExamTimer } from '../components/examination/ExamTimer.jsx';
import { QuestionCard } from '../components/examination/QuestionCard.jsx';
import { Navbar } from '../components/layout/Navbar.jsx';
import { useExamData } from '../context/ExamDataContext.jsx';
import { CATEGORIES } from '../utils/constants.js';

const PREVIEW_QUESTION = {
  id: 'preview-q1',
  type: 'single',
  topic: 'JavaScript',
  marks: 2,
  negativeMarks: 0.5,
  prompt: 'Which array method returns a sorted copy without mutating the original array?',
  options: [
    { id: 'a', text: 'array.sort()' },
    { id: 'b', text: 'array.toSorted()' },
    { id: 'c', text: 'array.splice()' },
    { id: 'd', text: 'array.reverse()' },
  ],
};

const WORKFLOW_STEPS = [
  {
    step: '1',
    title: 'Select an assessment',
    text: 'Filter examinations by subject, difficulty, or duration.',
  },
  {
    step: '2',
    title: 'Review test rules',
    text: 'Check total marks, negative marking, and time limits before starting.',
  },
  {
    step: '3',
    title: 'Complete the test',
    text: 'Use the question palette to navigate, clear responses, or flag items for review.',
  },
  {
    step: '4',
    title: 'Review your score',
    text: 'Inspect question-by-question explanations, topic scores, and attempt history.',
  },
];

export default function LandingPage() {
  const { exams, questions } = useExamData();
  const [previewSelection, setPreviewSelection] = useState(['b']);
  const [previewMarked, setPreviewMarked] = useState(false);

  const publishedCount = exams.filter((e) => e.published !== false).length;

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
              <h1 className="hero-title">
                Computer-based practice assessments for placement and coursework.
              </h1>
              <p className="hero-subtitle">
                Practice timed assessments across web development, SQL, logical reasoning,
                and quantitative aptitude. Active sessions persist across page refreshes and
                grade automatically upon submission.
              </p>

              <div className="row-wrap" style={{ marginBottom: '1rem' }}>
                <Link to="/login" className="btn btn-primary btn-lg">
                  Open Student Portal
                </Link>
                <Link to="/exams" className="btn btn-secondary btn-lg">
                  Browse {publishedCount} Assessments
                </Link>
              </div>

              <p className="text-small" style={{ margin: 0 }}>
                {questions.length} questions across {CATEGORIES.length} subjects. Runs locally
                in the browser with demo student and administrator profiles.
              </p>
            </div>

            <div className="stack-sm">
              <div className="row-between">
                <span className="text-small" style={{ fontWeight: 600 }}>
                  Interactive Examination Preview
                </span>
                <ExamTimer remainingSeconds={1182} isWarning={false} isCritical={false} />
              </div>
              <QuestionCard
                question={PREVIEW_QUESTION}
                questionNumber={1}
                totalQuestions={15}
                selectedOptionIds={previewSelection}
                isMarkedForReview={previewMarked}
                onSelectOption={(optId) => setPreviewSelection([optId])}
              />
              <div className="row-between">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setPreviewMarked((prev) => !prev)}
                >
                  {previewMarked ? 'Unmark Review' : 'Mark for Review'}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => setPreviewSelection([])}
                  disabled={previewSelection.length === 0}
                >
                  Clear Response
                </button>
              </div>
            </div>
          </div>
        </section>

        <section id="categories" className="section-block">
          <div className="container">
            <div className="section-gap">
              <h2 className="section-heading">Assessment Subjects</h2>
              <p className="text-muted" style={{ margin: 0 }}>
                Choose a subject area to inspect available timed tests.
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
                    <div className="row-between" style={{ marginBottom: '0.35rem' }}>
                      <h3 style={{ fontSize: '1rem', margin: 0 }}>{category}</h3>
                      <span className="text-small">{count} questions</span>
                    </div>
                    <p className="text-small" style={{ marginBottom: '0.65rem' }}>
                      {examCount} published {examCount === 1 ? 'assessment' : 'assessments'}
                    </p>
                    <Link
                      to={`/exams?category=${encodeURIComponent(category)}`}
                      style={{ fontSize: '0.85rem', fontWeight: 500 }}
                    >
                      Open {category} assessments
                    </Link>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <section id="workflow" className="section-block section-alt">
          <div className="container">
            <div className="section-gap">
              <h2 className="section-heading">Examination Workflow</h2>
              <p className="text-muted" style={{ margin: 0 }}>
                Standard four-stage flow from instructions to post-exam review.
              </p>
            </div>

            <div className="grid-stats">
              {WORKFLOW_STEPS.map((item) => (
                <div key={item.step} className="card">
                  <div className="text-small" style={{ fontWeight: 600, marginBottom: '0.25rem' }}>
                    Step {item.step}
                  </div>
                  <h3 style={{ fontSize: '0.975rem', marginBottom: '0.3rem' }}>{item.title}</h3>
                  <p className="text-small" style={{ margin: 0 }}>{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <div className="container row-between text-small">
          <div>
            <strong>ExamFlow</strong> — Client-side assessment platform using local browser
            storage (demo authentication only).
          </div>
          <div className="row-wrap">
            <Link to="/login">Login</Link>
            <Link to="/exams">Assessments</Link>
            <Link to="/dashboard">Dashboard</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../components/common/Button.jsx';
import { Modal } from '../components/common/Modal.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useExamData } from '../context/ExamDataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { generateId } from '../utils/id.js';
import { computeDeadlineMs } from '../utils/timer.js';
import { InvalidExamPage } from './ErrorPages.jsx';

export default function ExamInstructionsPage() {
  const { examId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { exams, activeAttempt, setActiveAttempt, getExamQuestions } = useExamData();
  const { showToast } = useToast();

  const [acknowledged, setAcknowledged] = useState(false);
  const [confirmReplaceOpen, setConfirmReplaceOpen] = useState(false);

  const exam = exams.find((e) => e.id === examId);
  const examQuestions = exam ? getExamQuestions(exam) : [];

  if (!exam) {
    return <InvalidExamPage message="The requested examination ID was not found." />;
  }

  if (exam.published === false && user?.role !== 'admin') {
    return <InvalidExamPage message="This examination is currently unpublished by an administrator." />;
  }

  if (examQuestions.length === 0) {
    return (
      <InvalidExamPage message="This examination currently has zero questions assigned. Please contact an administrator." />
    );
  }

  if (!Number.isFinite(Number(exam.durationMinutes)) || Number(exam.durationMinutes) <= 0) {
    return (
      <InvalidExamPage message="This examination has an invalid duration configuration (must be greater than 0 minutes)." />
    );
  }

  const totalMarks = examQuestions.reduce((sum, q) => sum + (Number(q.marks) || 0), 0);
  const hasNegative =
    Number(exam.negativeMarks) > 0 ||
    examQuestions.some((q) => Number(q.negativeMarks) > 0);
  const hasMultipleChoice = examQuestions.some((q) => q.type === 'multiple');
  const sameActiveAttempt = activeAttempt && activeAttempt.examId === exam.id;
  const otherActiveAttempt = activeAttempt && activeAttempt.examId !== exam.id;

  const launchFreshAttempt = () => {
    const startedAtMs = Date.now();
    const durationSeconds = Math.round(Number(exam.durationMinutes) * 60);
    const deadlineMs = computeDeadlineMs(startedAtMs, durationSeconds);

    // Immutable snapshots ensure later Admin edits/deletes do not corrupt active attempt
    const examSnapshot = structuredClone({
      id: exam.id,
      title: exam.title,
      description: exam.description,
      category: exam.category,
      difficulty: exam.difficulty,
      durationMinutes: exam.durationMinutes,
      passingPercentage: exam.passingPercentage,
      defaultMarks: exam.defaultMarks,
      negativeMarks: exam.negativeMarks,
      multiAnswerRule: exam.multiAnswerRule,
    });

    const questionSnapshots = structuredClone(examQuestions);

    const newAttempt = {
      id: generateId('att'),
      examId: exam.id,
      userId: user?.id || 'guest',
      userName: user?.name || 'Demo Student',
      startedAtMs,
      deadlineMs,
      durationSeconds,
      currentIndex: 0,
      answers: {},
      visitedIds: questionSnapshots[0] ? [questionSnapshots[0].id] : [],
      markedReviewIds: [],
      tabSwitchCount: 0,
      lastSavedAt: startedAtMs,
      examSnapshot,
      questionSnapshots,
    };

    const saveRes = setActiveAttempt(newAttempt);
    if (!saveRes.ok) {
      showToast('Warning: Browser storage is restricted; recovery across refresh may fail.', 'warning');
    }
    navigate(`/exam/${exam.id}/take`);
  };

  const handleStartClick = () => {
    if (!acknowledged) return;
    if (sameActiveAttempt) {
      navigate(`/exam/${exam.id}/take`);
      return;
    }
    if (otherActiveAttempt) {
      setConfirmReplaceOpen(true);
      return;
    }
    launchFreshAttempt();
  };

  return (
    <div style={{ maxWidth: 860, margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <span className="badge badge-primary" style={{ marginBottom: '0.5rem' }}>
            {exam.category} • {exam.difficulty}
          </span>
          <h1 className="page-title">{exam.title}</h1>
          <p className="page-subtitle">{exam.description}</p>
        </div>
        <Link to="/exams" className="btn btn-secondary btn-sm">
          Back to Catalog
        </Link>
      </div>

      {sameActiveAttempt && (
        <div
          className="alert alert-info"
          style={{ marginBottom: '1.25rem', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}
        >
          <span>
            You have an active, unsubmitted attempt in progress for this examination.
          </span>
          <Button size="sm" onClick={() => navigate(`/exam/${exam.id}/take`)}>
            Resume Active Examination
          </Button>
        </div>
      )}

      <div className="grid-stats" style={{ marginBottom: '1.25rem' }}>
        <div className="card">
          <div className="stat-label">Total Questions</div>
          <div className="stat-value">{examQuestions.length}</div>
        </div>
        <div className="card">
          <div className="stat-label">Duration</div>
          <div className="stat-value">{exam.durationMinutes} min</div>
        </div>
        <div className="card">
          <div className="stat-label">Maximum Marks</div>
          <div className="stat-value">{totalMarks}</div>
        </div>
        <div className="card">
          <div className="stat-label">Passing Criteria</div>
          <div className="stat-value">{exam.passingPercentage}%</div>
        </div>
      </div>

      <section className="card" style={{ marginBottom: '1.25rem' }}>
        <h2 className="card-title" style={{ marginBottom: '0.75rem' }}>
          Scoring &amp; Negative Marking Rules
        </h2>
        <ul style={{ margin: 0, paddingLeft: '1.25rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
          <li>
            <strong>Positive Marking:</strong> Each question awards its configured marks (default +{exam.defaultMarks} marks).
          </li>
          <li>
            <strong>Negative Marking:</strong>{' '}
            {hasNegative
              ? `Incorrect responses incur a deduction (default -${exam.negativeMarks} marks per wrong question). Unanswered questions carry 0 penalty.`
              : 'No negative marking applies to incorrect responses in this examination.'}
          </li>
          {hasMultipleChoice && (
            <li>
              <strong>Multiple-Answer Questions:</strong> Questions marked &ldquo;Multiple Answer&rdquo; require selecting all correct options ({exam.multiAnswerRule === 'partial' ? 'partial proportional scoring enabled' : 'exact match required'}).
            </li>
          )}
          <li>
            <strong>Timer Persistence:</strong> Your deadline is fixed at start time and continues counting down even if you refresh or close the browser tab. Expired attempts are submitted automatically.
          </li>
        </ul>
      </section>

      <section className="card" style={{ marginBottom: '1.25rem' }}>
        <h2 className="card-title" style={{ marginBottom: '0.75rem' }}>
          Examination Instructions
        </h2>
        <ol style={{ margin: 0, paddingLeft: '1.25rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
          {(exam.instructions || []).map((rule, idx) => (
            <li key={idx}>{rule}</li>
          ))}
          <li>
            Use the Question Palette on the right to jump directly to any question or inspect answered and flagged items.
          </li>
        </ol>
      </section>

      <section className="card">
        <label
          style={{
            display: 'flex',
            alignItems: 'flex-start',
            gap: '0.65rem',
            cursor: 'pointer',
            marginBottom: '1.1rem',
            fontWeight: 500,
          }}
        >
          <input
            type="checkbox"
            checked={acknowledged}
            onChange={(e) => setAcknowledged(e.target.checked)}
            style={{ marginTop: 4 }}
            data-testid="acknowledge-checkbox"
          />
          <span>
            I have read and understood the examination instructions, marking scheme, and timer persistence rules.
          </span>
        </label>

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Button
            size="lg"
            disabled={!acknowledged}
            onClick={handleStartClick}
            data-testid="start-exam-btn"
          >
            {sameActiveAttempt ? 'Resume Examination' : 'Start Examination'}
          </Button>
          <Link to="/exams" className="btn btn-secondary btn-lg">
            Cancel
          </Link>
        </div>
      </section>

      <Modal
        isOpen={confirmReplaceOpen}
        onClose={() => setConfirmReplaceOpen(false)}
        title="Active Examination in Progress"
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmReplaceOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="secondary"
              onClick={() => navigate(`/exam/${activeAttempt?.examId}/take`)}
            >
              Resume Existing Exam
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setConfirmReplaceOpen(false);
                launchFreshAttempt();
              }}
            >
              Discard &amp; Start New
            </Button>
          </>
        }
      >
        <p style={{ margin: 0 }}>
          You already have an incomplete attempt for{' '}
          <strong>{activeAttempt?.examSnapshot?.title}</strong>. Starting this new
          examination will discard your previous in-progress attempt.
        </p>
      </Modal>
    </div>
  );
}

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
      <InvalidExamPage message="This examination has no questions assigned. Contact an administrator." />
    );
  }

  if (!Number.isFinite(Number(exam.durationMinutes)) || Number(exam.durationMinutes) <= 0) {
    return (
      <InvalidExamPage message="This examination has an invalid duration configuration." />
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
      showToast('Browser storage is restricted; recovery across refresh may not persist.', 'warning');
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
    <div style={{ maxWidth: 780, margin: '0 auto' }}>
      <div className="page-header">
        <div>
          <span className="text-small">{exam.category} • {exam.difficulty}</span>
          <h1 className="page-title">{exam.title}</h1>
          <p className="page-subtitle">{exam.description}</p>
        </div>
        <Link to="/exams" className="btn btn-secondary btn-sm">
          Back to Catalog
        </Link>
      </div>

      {sameActiveAttempt && (
        <div className="alert alert-info section-gap row-between">
          <span>You have an unsubmitted attempt in progress for this examination.</span>
          <Button size="sm" onClick={() => navigate(`/exam/${exam.id}/take`)}>
            Resume Examination
          </Button>
        </div>
      )}

      <article className="card stack-lg">
        <div className="table-scroll">
          <table className="data-table">
            <caption className="sr-only">Examination specifications</caption>
            <thead>
              <tr>
                <th scope="col">Questions</th>
                <th scope="col">Duration</th>
                <th scope="col">Maximum Marks</th>
                <th scope="col">Passing Percentage</th>
                <th scope="col">Negative Marking</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><strong>{examQuestions.length}</strong></td>
                <td><strong>{exam.durationMinutes} min</strong></td>
                <td><strong>{totalMarks}</strong></td>
                <td><strong>{exam.passingPercentage}%</strong></td>
                <td><strong>{hasNegative ? `-${exam.negativeMarks} per wrong answer` : 'None'}</strong></td>
              </tr>
            </tbody>
          </table>
        </div>

        <div>
          <h2 className="card-title" style={{ marginBottom: '0.5rem' }}>
            Marking &amp; Timing Rules
          </h2>
          <ul style={{ margin: 0, paddingLeft: '1.25rem', color: 'var(--text-secondary)' }} className="stack-sm">
            <li>
              Each question awards its assigned marks (default +{exam.defaultMarks}). Unanswered questions receive 0 marks without penalty.
            </li>
            {hasMultipleChoice && (
              <li>
                Multiple-select questions require choosing all correct options ({exam.multiAnswerRule === 'partial' ? 'partial scoring enabled' : 'exact match required'}).
              </li>
            )}
            <li>
              Your deadline is fixed when you start and continues running across browser refreshes. Expired tests submit automatically.
            </li>
          </ul>
        </div>

        <div>
          <h2 className="card-title" style={{ marginBottom: '0.5rem' }}>
            General Instructions
          </h2>
          <ol style={{ margin: 0, paddingLeft: '1.25rem', color: 'var(--text-secondary)' }} className="stack-sm">
            {(exam.instructions || []).map((rule, idx) => (
              <li key={idx}>{rule}</li>
            ))}
            <li>
              Use the Question Palette to jump directly to any question or filter items marked for review.
            </li>
          </ol>
        </div>

        <div style={{ borderTop: '1px solid var(--border-default)', paddingTop: '1rem' }}>
          <label
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: '0.6rem',
              cursor: 'pointer',
              marginBottom: '1rem',
              fontSize: '0.9rem',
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
              I have read and understood the examination instructions, marking scheme, and timer rules.
            </span>
          </label>

          <div className="row-wrap">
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
        </div>
      </article>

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

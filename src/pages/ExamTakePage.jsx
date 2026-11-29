import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../components/common/Button.jsx';
import { IconAlert, IconFlag, IconFullscreen } from '../components/common/Icons.jsx';
import { Modal } from '../components/common/Modal.jsx';
import { ExamTimer } from '../components/examination/ExamTimer.jsx';
import { ProgressBar } from '../components/examination/ProgressBar.jsx';
import { QuestionCard } from '../components/examination/QuestionCard.jsx';
import { QuestionPalette } from '../components/examination/QuestionPalette.jsx';
import { useExamData } from '../context/ExamDataContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useExamSession } from '../hooks/useExamSession.js';
import { useExamTimer } from '../hooks/useExamTimer.js';
import { computePaletteSummary } from '../utils/examNavigation.js';

export default function ExamTakePage() {
  const { examId } = useParams();
  const navigate = useNavigate();
  const { activeAttempt, setActiveAttempt, recordSubmission, submissions } = useExamData();
  const { settings } = useTheme();
  const { showToast } = useToast();

  const [submitModalOpen, setSubmitModalOpen] = useState(false);

  const matchingAttempt =
    activeAttempt && activeAttempt.examId === examId ? activeAttempt : null;

  const handleSubmitted = useCallback(
    (submissionRecord, reason) => {
      setSubmitModalOpen(false);
      if (reason === 'timeout') {
        showToast('Time expired. Your examination was automatically submitted.', 'warning');
      } else {
        showToast('Examination submitted successfully.', 'success');
      }
      navigate(`/results/${submissionRecord.id}`, { replace: true });
    },
    [navigate, showToast]
  );

  const handleTabSwitchWarning = useCallback(() => {
    showToast('Tab switch detected. Please remain on the examination screen.', 'warning');
  }, [showToast]);

  const {
    attempt,
    otherTabConflict,
    dismissOtherTabConflict,
    isFullscreen,
    toggleFullscreen,
    selectAnswer,
    clearAnswer,
    toggleReview,
    goToQuestion,
    nextQuestion,
    prevQuestion,
    submitAttempt,
  } = useExamSession({
    activeAttempt: matchingAttempt,
    setActiveAttempt,
    recordSubmission,
    enableTabWarnings: settings.tabSwitchWarnings !== false,
    onSubmitted: handleSubmitted,
    onTabSwitchWarning: handleTabSwitchWarning,
  });

  const handleExpire = useCallback(() => {
    submitAttempt('timeout');
  }, [submitAttempt]);

  const { remainingSeconds, isWarning, isCritical } = useExamTimer({
    deadlineMs: attempt?.deadlineMs,
    durationSeconds: attempt?.durationSeconds,
    enabled: Boolean(attempt),
    onExpire: handleExpire,
  });

  // Auto-enter fullscreen if preference is enabled and browser allows it
  useEffect(() => {
    if (attempt && settings.preferFullscreen && !document.fullscreenElement) {
      toggleFullscreen();
    }
  }, [attempt, settings.preferFullscreen, toggleFullscreen]);

  if (!matchingAttempt || !attempt) {
    const latestSubmissionForExam = submissions.find((s) => s.examId === examId);
    return (
      <main
        className="container"
        style={{
          minHeight: '75vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2rem 1rem',
        }}
      >
        <div className="card" style={{ maxWidth: 500, width: '100%', textAlign: 'center', padding: '2rem' }}>
          <h1 style={{ fontSize: '1.35rem', marginBottom: '0.5rem' }}>
            No Active Examination Session
          </h1>
          <p style={{ fontSize: '0.92rem', marginBottom: '1.25rem' }}>
            {latestSubmissionForExam
              ? 'This examination attempt has already been submitted. You can inspect your scored report or start a fresh attempt from instructions.'
              : 'Please review the examination instructions and click Start Examination before entering the test workspace.'}
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
            {latestSubmissionForExam && (
              <Link to={`/results/${latestSubmissionForExam.id}`} className="btn btn-primary">
                View Latest Result
              </Link>
            )}
            <Link to={`/exams/${examId}/instructions`} className="btn btn-secondary">
              Go to Instructions
            </Link>
            <Link to="/dashboard" className="btn btn-ghost">
              Dashboard
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const questions = attempt.questionSnapshots || [];
  const totalQuestions = questions.length;
  const currentQuestion = questions[attempt.currentIndex] || questions[0];
  const selectedIds = currentQuestion ? attempt.answers?.[currentQuestion.id] || [] : [];
  const isMarked = currentQuestion
    ? attempt.markedReviewIds?.includes(currentQuestion.id)
    : false;
  const summary = computePaletteSummary(
    questions,
    attempt.answers,
    attempt.visitedIds,
    attempt.markedReviewIds
  );
  const answeredTotal = summary.answered + summary.answeredReview;

  return (
    <div className="exam-shell">
      <a href="#exam-question-area" className="skip-link">
        Skip to question
      </a>

      <header className="exam-topbar">
        <div style={{ minWidth: 0, flex: '1 1 220px' }}>
          <div
            style={{
              fontSize: '0.78rem',
              color: 'var(--text-muted)',
              fontWeight: 500,
            }}
          >
            {attempt.examSnapshot?.category} • Auto-saved
          </div>
          <h1
            style={{
              fontSize: '1rem',
              margin: 0,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {attempt.examSnapshot?.title}
          </h1>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', flexWrap: 'wrap' }}>
          <ExamTimer
            remainingSeconds={remainingSeconds}
            isWarning={isWarning}
            isCritical={isCritical}
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen mode' : 'Enter fullscreen mode'}
          >
            <IconFullscreen size={15} />
            <span className="hide-xs">{isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}</span>
          </Button>
          <Button
            variant="success"
            size="sm"
            onClick={() => setSubmitModalOpen(true)}
            data-testid="open-submit-modal-btn"
          >
            Submit Exam
          </Button>
        </div>
      </header>

      <div style={{ maxWidth: 1360, width: '100%', margin: '0 auto', padding: '0.75rem 1rem 0' }}>
        {otherTabConflict && (
          <div
            className="alert alert-danger"
            role="alert"
            style={{ marginBottom: '0.75rem', justifyContent: 'space-between', alignItems: 'center' }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <IconAlert size={18} />
              <span>
                <strong>Multiple Tabs Detected:</strong> This active attempt was also opened in
                another tab. Keep only one tab active to avoid overwriting responses.
              </span>
            </div>
            <Button size="sm" variant="secondary" onClick={dismissOtherTabConflict}>
              Dismiss
            </Button>
          </div>
        )}

        <ProgressBar
          value={answeredTotal}
          max={totalQuestions}
          label={`Progress: ${answeredTotal} of ${totalQuestions} answered`}
        />
      </div>

      <main id="exam-question-area" className="exam-workspace">
        <div>
          <QuestionCard
            question={currentQuestion}
            questionNumber={attempt.currentIndex + 1}
            totalQuestions={totalQuestions}
            selectedOptionIds={selectedIds}
            isMarkedForReview={isMarked}
            onSelectOption={(optionId) =>
              selectAnswer(currentQuestion.id, optionId, currentQuestion.type)
            }
          />

          <div className="exam-action-bar">
            <div className="exam-action-group">
              <Button
                variant="secondary"
                disabled={attempt.currentIndex <= 0}
                onClick={prevQuestion}
              >
                Previous
              </Button>
              <Button
                variant="secondary"
                disabled={selectedIds.length === 0}
                onClick={() => clearAnswer(currentQuestion.id)}
              >
                Clear Response
              </Button>
              <Button
                variant={isMarked ? 'primary' : 'secondary'}
                onClick={() => toggleReview(currentQuestion.id)}
                aria-pressed={isMarked}
              >
                <IconFlag size={15} />
                <span>{isMarked ? 'Unmark Review' : 'Mark for Review'}</span>
              </Button>
            </div>

            <div className="exam-action-group">
              <Button
                variant="secondary"
                disabled={attempt.currentIndex >= totalQuestions - 1}
                onClick={nextQuestion}
              >
                Next
              </Button>
              {attempt.currentIndex < totalQuestions - 1 ? (
                <Button onClick={nextQuestion} data-testid="save-next-btn">
                  Save &amp; Next
                </Button>
              ) : (
                <Button
                  variant="success"
                  onClick={() => setSubmitModalOpen(true)}
                  data-testid="finish-submit-btn"
                >
                  Review &amp; Submit
                </Button>
              )}
            </div>
          </div>
        </div>

        <QuestionPalette
          questions={questions}
          answers={attempt.answers}
          visitedIds={attempt.visitedIds}
          markedReviewIds={attempt.markedReviewIds}
          currentIndex={attempt.currentIndex}
          onSelectQuestion={goToQuestion}
        />
      </main>

      <Modal
        isOpen={submitModalOpen}
        onClose={() => setSubmitModalOpen(false)}
        title="Confirm Examination Submission"
        footer={
          <>
            <Button variant="secondary" onClick={() => setSubmitModalOpen(false)}>
              Continue Exam
            </Button>
            <Button
              variant="success"
              onClick={() => submitAttempt('manual')}
              data-testid="confirm-submit-btn"
            >
              Confirm &amp; Submit
            </Button>
          </>
        }
      >
        <p>
          Are you sure you want to submit <strong>{attempt.examSnapshot?.title}</strong>? Once
          submitted, you cannot change your answers for this attempt.
        </p>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: '0.6rem',
            padding: '0.85rem',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--bg-surface-muted)',
            fontSize: '0.875rem',
          }}
        >
          <div>
            Answered: <strong>{answeredTotal}</strong>
          </div>
          <div>
            Unanswered: <strong>{totalQuestions - answeredTotal}</strong>
          </div>
          <div>
            Marked for Review: <strong>{summary.review + summary.answeredReview}</strong>
          </div>
          <div>
            Not Visited: <strong>{summary.notVisited}</strong>
          </div>
        </div>
      </Modal>
    </div>
  );
}

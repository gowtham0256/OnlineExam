import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../components/common/Button.jsx';
import { IconAlert, IconFlag, IconFullscreen, IconMenu, IconX } from '../components/common/Icons.jsx';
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
  const [mobilePaletteOpen, setMobilePaletteOpen] = useState(false);

  const matchingAttempt =
    activeAttempt && activeAttempt.examId === examId ? activeAttempt : null;

  const handleSubmitted = useCallback(
    (submissionRecord, reason) => {
      setSubmitModalOpen(false);
      setMobilePaletteOpen(false);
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
    showToast('Tab switch detected. Please remain on the examination page.', 'warning');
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

  useEffect(() => {
    if (attempt && settings.preferFullscreen && !document.fullscreenElement) {
      toggleFullscreen();
    }
  }, [attempt, settings.preferFullscreen, toggleFullscreen]);

  if (!matchingAttempt || !attempt) {
    const latestSubmissionForExam = submissions.find((s) => s.examId === examId);
    return (
      <main className="centered-page">
        <div className="card centered-card">
          <h1 className="page-title">No Active Examination Session</h1>
          <p className="text-muted" style={{ marginBottom: '1.25rem' }}>
            {latestSubmissionForExam
              ? 'This examination attempt has already been submitted. View your result report or start a new attempt from instructions.'
              : 'Review the examination instructions and click Start Examination before entering the test interface.'}
          </p>
          <div className="row-wrap" style={{ justifyContent: 'center' }}>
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
        <div className="exam-title-wrap">
          <div className="exam-category-meta">
            {attempt.examSnapshot?.category} • Auto-saved locally
          </div>
          <h1 className="exam-title-heading">{attempt.examSnapshot?.title}</h1>
        </div>

        <div className="exam-topbar-controls">
          <ExamTimer
            remainingSeconds={remainingSeconds}
            isWarning={isWarning}
            isCritical={isCritical}
          />
          <Button
            variant="secondary"
            size="sm"
            className="exam-mobile-palette-btn"
            onClick={() => setMobilePaletteOpen(true)}
            aria-label="Open question palette"
          >
            <IconMenu size={15} />
            <span>Palette</span>
          </Button>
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

      <div className="exam-progress-strip">
        {otherTabConflict && (
          <div className="alert alert-danger row-between" role="alert" style={{ marginBottom: '0.65rem' }}>
            <div className="row-wrap">
              <IconAlert size={17} />
              <span>
                <strong>Multiple Tabs Detected:</strong> This attempt is open in another tab. Keep
                only one tab active to avoid overwriting responses.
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

        <div className="exam-desktop-palette">
          <QuestionPalette
            questions={questions}
            answers={attempt.answers}
            visitedIds={attempt.visitedIds}
            markedReviewIds={attempt.markedReviewIds}
            currentIndex={attempt.currentIndex}
            onSelectQuestion={goToQuestion}
          />
        </div>
      </main>

      {mobilePaletteOpen && (
        <div
          className="drawer-backdrop drawer-backdrop-right"
          role="presentation"
          onClick={(e) => {
            if (e.target === e.currentTarget) setMobilePaletteOpen(false);
          }}
        >
          <div className="drawer-panel-right" role="dialog" aria-modal="true" aria-label="Question palette drawer">
            <div className="row-between" style={{ marginBottom: '0.75rem' }}>
              <strong>Questions</strong>
              <button
                type="button"
                className="btn btn-ghost btn-icon"
                onClick={() => setMobilePaletteOpen(false)}
                aria-label="Close question palette"
              >
                <IconX size={18} />
              </button>
            </div>
            <QuestionPalette
              questions={questions}
              answers={attempt.answers}
              visitedIds={attempt.visitedIds}
              markedReviewIds={attempt.markedReviewIds}
              currentIndex={attempt.currentIndex}
              onSelectQuestion={(idx) => {
                goToQuestion(idx);
                setMobilePaletteOpen(false);
              }}
            />
          </div>
        </div>
      )}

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
          Submit <strong>{attempt.examSnapshot?.title}</strong>? Once submitted, responses for
          this attempt are locked.
        </p>
        <div className="exam-card-meta">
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

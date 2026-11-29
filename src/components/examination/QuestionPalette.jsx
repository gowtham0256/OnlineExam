import { QUESTION_STATUS } from '../../utils/constants.js';
import {
  computePaletteSummary,
  getQuestionStatus,
  getQuestionStatusLabel,
} from '../../utils/examNavigation.js';

export function QuestionPalette({
  questions = [],
  answers = {},
  visitedIds = [],
  markedReviewIds = [],
  currentIndex = 0,
  onSelectQuestion,
}) {
  const summary = computePaletteSummary(questions, answers, visitedIds, markedReviewIds);

  return (
    <aside className="palette-card" aria-label="Question navigation panel">
      <div className="card-header" style={{ marginBottom: '0.5rem' }}>
        <h2 className="card-title">Question Palette</h2>
        <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          {summary.answered + summary.answeredReview}/{summary.total} answered
        </span>
      </div>

      <div className="palette-grid">
        {questions.map((q, idx) => {
          const status = getQuestionStatus({
            questionId: q.id,
            answers,
            visitedIds,
            markedReviewIds,
          });
          const statusLabel = getQuestionStatusLabel(status);
          const isCurrent = idx === currentIndex;

          return (
            <button
              key={q.id}
              type="button"
              className={`palette-btn status-${status} ${isCurrent ? 'current' : ''}`.trim()}
              onClick={() => onSelectQuestion(idx)}
              aria-label={`Question ${idx + 1}: ${statusLabel}${isCurrent ? ' (current)' : ''}`}
              aria-current={isCurrent ? 'step' : undefined}
              title={`Q${idx + 1} — ${statusLabel}`}
            >
              <span>{idx + 1}</span>
              {status === QUESTION_STATUS.ANSWERED_REVIEW && (
                <span className="palette-answered-dot" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      <div className="palette-legend">
        <div className="legend-item">
          <span
            className="legend-swatch"
            style={{ backgroundColor: 'var(--bg-surface-muted)', borderColor: 'var(--border-strong)' }}
          />
          <span>Not Visited ({summary.notVisited})</span>
        </div>
        <div className="legend-item">
          <span
            className="legend-swatch"
            style={{ backgroundColor: 'var(--color-error-soft)', borderColor: 'var(--color-error)' }}
          />
          <span>Unanswered ({summary.unanswered})</span>
        </div>
        <div className="legend-item">
          <span
            className="legend-swatch"
            style={{ backgroundColor: 'var(--color-success-soft)', borderColor: 'var(--color-success)' }}
          />
          <span>Answered ({summary.answered})</span>
        </div>
        <div className="legend-item">
          <span
            className="legend-swatch"
            style={{ backgroundColor: 'var(--color-review-soft)', borderColor: 'var(--color-review)' }}
          />
          <span>Review ({summary.review})</span>
        </div>
        <div className="legend-item" style={{ gridColumn: 'span 2' }}>
          <span
            className="legend-swatch"
            style={{ backgroundColor: 'var(--color-review-soft)', borderColor: 'var(--color-review)' }}
          >
            <span
              style={{
                position: 'absolute',
                top: -3,
                right: -3,
                width: 7,
                height: 7,
                borderRadius: '50%',
                backgroundColor: 'var(--color-success)',
              }}
            />
          </span>
          <span>Answered &amp; Marked ({summary.answeredReview})</span>
        </div>
      </div>
    </aside>
  );
}

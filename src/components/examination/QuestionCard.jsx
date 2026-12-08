import { IconCheck } from '../common/Icons.jsx';

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

export function QuestionCard({
  question,
  questionNumber,
  totalQuestions,
  selectedOptionIds = [],
  onSelectOption,
  isMarkedForReview = false,
}) {
  if (!question) return null;

  const isMultiple = question.type === 'multiple';
  const options = Array.isArray(question.options) ? question.options : [];

  return (
    <section className="question-card" aria-label={`Question ${questionNumber} of ${totalQuestions}`}>
      <div className="question-meta-bar">
        <div className="row-wrap">
          <strong>
            Question {questionNumber} of {totalQuestions}
          </strong>
          <span className="badge badge-neutral">
            {isMultiple ? 'Multiple Select' : 'Single Choice'}
          </span>
          {question.topic && <span className="text-small">{question.topic}</span>}
          {isMarkedForReview && <span className="badge badge-review">Marked for Review</span>}
        </div>

        <div className="text-small">
          +{question.marks} marks
          {Number(question.negativeMarks) > 0 ? ` / -${question.negativeMarks} penalty` : ''}
        </div>
      </div>

      <p className="question-prompt">{question.prompt}</p>

      {options.length === 0 ? (
        <div className="alert alert-warning" role="alert">
          No options configured for this question. Skip this question or notify an administrator.
        </div>
      ) : (
        <div
          className="option-list"
          role={isMultiple ? 'group' : 'radiogroup'}
          aria-label={`Options for question ${questionNumber}`}
        >
          {options.map((option, idx) => {
            const isSelected = selectedOptionIds.includes(option.id);
            const letter = OPTION_LETTERS[idx] || String(idx + 1);
            return (
              <button
                key={option.id}
                type="button"
                role={isMultiple ? 'checkbox' : 'radio'}
                aria-checked={isSelected}
                className={`option-btn ${isMultiple ? 'multiple' : ''} ${isSelected ? 'selected' : ''}`.trim()}
                onClick={() => onSelectOption(option.id)}
              >
                <span className="option-indicator" aria-hidden="true">
                  {isSelected ? <IconCheck size={13} /> : letter}
                </span>
                <span style={{ flex: 1, wordBreak: 'break-word' }}>{option.text}</span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

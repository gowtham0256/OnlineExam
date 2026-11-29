import { Link } from 'react-router-dom';
import { IconClock } from '../common/Icons.jsx';

export function ExamCard({ exam, questions = [] }) {
  const examQuestions = questions.filter((q) => exam.questionIds?.includes(q.id));
  const questionCount = examQuestions.length;
  const totalMarks = examQuestions.reduce((sum, q) => sum + (Number(q.marks) || 0), 0);

  const difficultyVariant =
    exam.difficulty === 'Beginner'
      ? 'badge-success'
      : exam.difficulty === 'Advanced'
        ? 'badge-error'
        : 'badge-warning';

  return (
    <article
      className="card"
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: '1rem',
      }}
    >
      <div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.5rem',
            flexWrap: 'wrap',
            marginBottom: '0.65rem',
          }}
        >
          <span className="badge badge-primary">{exam.category}</span>
          <span className={`badge ${difficultyVariant}`}>{exam.difficulty}</span>
        </div>

        <h3 style={{ fontSize: '1.05rem', marginBottom: '0.45rem', wordBreak: 'break-word' }}>
          {exam.title}
        </h3>
        <p style={{ fontSize: '0.875rem', margin: 0, lineHeight: 1.5 }}>
          {exam.description}
        </p>
      </div>

      <div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: '0.5rem',
            padding: '0.75rem',
            backgroundColor: 'var(--bg-surface-muted)',
            borderRadius: 'var(--radius-md)',
            fontSize: '0.8125rem',
            marginBottom: '0.9rem',
          }}
        >
          <div>
            <span style={{ color: 'var(--text-muted)', display: 'block' }}>Questions</span>
            <strong>{questionCount}</strong>
          </div>
          <div>
            <span style={{ color: 'var(--text-muted)', display: 'block' }}>Total Marks</span>
            <strong>{totalMarks}</strong>
          </div>
          <div>
            <span style={{ color: 'var(--text-muted)', display: 'block' }}>Duration</span>
            <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              <IconClock size={13} />
              {exam.durationMinutes} min
            </strong>
          </div>
          <div>
            <span style={{ color: 'var(--text-muted)', display: 'block' }}>Pass Mark</span>
            <strong>{exam.passingPercentage}%</strong>
          </div>
        </div>

        <Link
          to={`/exams/${exam.id}/instructions`}
          className="btn btn-primary btn-block"
        >
          View Instructions
        </Link>
      </div>
    </article>
  );
}

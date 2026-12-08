import { Link } from 'react-router-dom';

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
    <article className="card exam-card">
      <div>
        <div className="row-between" style={{ marginBottom: '0.5rem' }}>
          <span className="badge badge-primary">{exam.category}</span>
          <span className={`badge ${difficultyVariant}`}>{exam.difficulty}</span>
        </div>

        <h3 className="exam-card-title">{exam.title}</h3>
        <p className="exam-card-desc">{exam.description}</p>
      </div>

      <div>
        <div className="exam-card-meta">
          <div>
            <span className="exam-card-meta-label">Questions</span>
            <strong>{questionCount}</strong>
          </div>
          <div>
            <span className="exam-card-meta-label">Total Marks</span>
            <strong>{totalMarks}</strong>
          </div>
          <div>
            <span className="exam-card-meta-label">Duration</span>
            <strong>{exam.durationMinutes} min</strong>
          </div>
          <div>
            <span className="exam-card-meta-label">Pass Criteria</span>
            <strong>{exam.passingPercentage}%</strong>
          </div>
        </div>

        <Link to={`/exams/${exam.id}/instructions`} className="btn btn-primary btn-block">
          View Instructions
        </Link>
      </div>
    </article>
  );
}

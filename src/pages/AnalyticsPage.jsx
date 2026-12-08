import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  HorizontalBarChart,
  PassFailDonutChart,
  TrendLineChart,
} from '../components/analytics/Charts.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { StatCard } from '../components/dashboard/StatCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useExamData } from '../context/ExamDataContext.jsx';
import { computeAnalyticsData } from '../utils/analytics.js';
import { formatHumanDuration } from '../utils/timer.js';

export default function AnalyticsPage() {
  const { user } = useAuth();
  const { submissions } = useExamData();

  const userSubmissions = useMemo(
    () => submissions.filter((s) => s.userId === user?.id),
    [submissions, user?.id]
  );

  const analytics = useMemo(
    () => computeAnalyticsData(userSubmissions),
    [userSubmissions]
  );

  if (!analytics.hasData) {
    return (
      <div>
        <div className="page-header">
          <div>
            <h1 className="page-title">Performance Analytics</h1>
            <p className="page-subtitle">
              Metrics calculated from submitted examination attempts.
            </p>
          </div>
        </div>
        <EmptyState
          title="No analytics data available yet"
          description="Complete at least one examination to view score trends, accuracy metrics, and subject comparisons."
          action={
            <Link to="/exams" className="btn btn-primary btn-sm">
              Start an Assessment
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Performance Analytics</h1>
          <p className="page-subtitle">
            Summary across {analytics.totalAttempts} completed attempt(s).
          </p>
        </div>
      </div>

      <div className="grid-stats section-gap">
        <StatCard
          label="Average Score"
          value={`${analytics.averagePercentage}%`}
          helper={`Accuracy: ${analytics.averageAccuracy}%`}
        />
        <StatCard
          label="Strongest Subject"
          value={analytics.strongestSubject?.subject || '—'}
          helper={
            analytics.strongestSubject
              ? `${analytics.strongestSubject.averageScore}% avg`
              : ''
          }
        />
        <StatCard
          label="Weakest Subject"
          value={analytics.weakestSubject?.subject || '—'}
          helper={
            analytics.weakestSubject
              ? `${analytics.weakestSubject.averageScore}% avg`
              : ''
          }
        />
        <StatCard
          label="Avg Completion Time"
          value={formatHumanDuration(analytics.averageTimeSeconds)}
          helper={`${analytics.totalAttempts} attempts logged`}
        />
      </div>

      <div className="grid-equal-two section-gap">
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Score Trend</h2>
          </div>
          <TrendLineChart
            data={analytics.scoreTrend}
            ariaLabel="Score percentage over time"
          />
        </section>

        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Accuracy Trend</h2>
          </div>
          <TrendLineChart
            data={analytics.accuracyTrend}
            color="var(--color-success)"
            ariaLabel="Answer accuracy percentage over time"
          />
        </section>
      </div>

      <div className="grid-equal-two section-gap">
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Subject Performance</h2>
          </div>
          <HorizontalBarChart items={analytics.subjectPerformance} />
        </section>

        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Pass / Fail Distribution</h2>
          </div>
          <PassFailDonutChart
            passCount={analytics.passCount}
            failCount={analytics.failCount}
          />
          <div style={{ marginTop: '1rem' }}>
            <h3 style={{ fontSize: '0.88rem', marginBottom: '0.45rem' }}>
              Attempts by Date
            </h3>
            <div className="row-wrap">
              {analytics.frequencyByDate.map((entry) => (
                <span key={entry.date} className="badge badge-neutral">
                  {entry.date}: {entry.count}
                </span>
              ))}
            </div>
          </div>
        </section>
      </div>

      <section className="card">
        <div className="card-header">
          <h2 className="card-title">Study Notes</h2>
        </div>
        <ul style={{ margin: 0, paddingLeft: '1.25rem', color: 'var(--text-secondary)' }} className="stack-sm">
          {analytics.suggestions.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}

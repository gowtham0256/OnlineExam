import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  HorizontalBarChart,
  PassFailDonutChart,
  TrendLineChart,
} from '../components/analytics/Charts.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { IconChart, IconCheck, IconClock } from '../components/common/Icons.jsx';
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
              Insights calculated dynamically from your submitted examinations.
            </p>
          </div>
        </div>
        <EmptyState
          icon={<IconChart size={22} />}
          title="No analytics data available yet"
          description="Once you complete at least one examination, ExamFlow will generate score trends, accuracy metrics, subject comparisons, and personalized study recommendations."
          action={
            <Link to="/exams" className="btn btn-primary">
              Take Your First Examination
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
            Data-driven insights across {analytics.totalAttempts} completed assessment(s).
          </p>
        </div>
      </div>

      <div className="grid-stats" style={{ marginBottom: '1.5rem' }}>
        <StatCard
          label="Average Score"
          value={`${analytics.averagePercentage}%`}
          helper={`Overall accuracy: ${analytics.averageAccuracy}%`}
          icon={<IconChart size={18} />}
        />
        <StatCard
          label="Strongest Subject"
          value={analytics.strongestSubject?.subject || '—'}
          helper={
            analytics.strongestSubject
              ? `${analytics.strongestSubject.averageScore}% avg`
              : ''
          }
          accent="success"
          icon={<IconCheck size={18} />}
        />
        <StatCard
          label="Weakest Subject"
          value={analytics.weakestSubject?.subject || '—'}
          helper={
            analytics.weakestSubject
              ? `${analytics.weakestSubject.averageScore}% avg`
              : ''
          }
          accent="warning"
        />
        <StatCard
          label="Avg Completion Time"
          value={formatHumanDuration(analytics.averageTimeSeconds)}
          helper={`${analytics.totalAttempts} attempts logged`}
          icon={<IconClock size={18} />}
        />
      </div>

      <div className="grid-equal-two" style={{ marginBottom: '1.5rem' }}>
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Score Improvement Over Time</h2>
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

      <div className="grid-equal-two" style={{ marginBottom: '1.5rem' }}>
        <section className="card">
          <div className="card-header">
            <h2 className="card-title">Subject-Wise Performance</h2>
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
          <div style={{ marginTop: '1.25rem' }}>
            <h3 style={{ fontSize: '0.92rem', marginBottom: '0.5rem' }}>
              Attempt Frequency by Date
            </h3>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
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
          <h2 className="card-title">Personalized Improvement Suggestions</h2>
        </div>
        <ul style={{ margin: 0, paddingLeft: '1.25rem', color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
          {analytics.suggestions.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}

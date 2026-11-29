import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/common/Button.jsx';
import { DataTable } from '../components/common/DataTable.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { IconDownload } from '../components/common/Icons.jsx';
import { Pagination } from '../components/common/Pagination.jsx';
import { SearchBar } from '../components/common/SearchBar.jsx';
import { Select } from '../components/common/Select.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useExamData } from '../context/ExamDataContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { useDebounce } from '../hooks/useDebounce.js';
import { usePagination } from '../hooks/usePagination.js';
import { CATEGORIES } from '../utils/constants.js';
import { downloadTextFile, generateHistoryCsv } from '../utils/csv.js';
import { formatHumanDuration } from '../utils/timer.js';

export default function ExamHistoryPage() {
  const { user } = useAuth();
  const { submissions } = useExamData();
  const { showToast } = useToast();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('date-desc');

  const debouncedSearch = useDebounce(search, 200);

  const userSubmissions = useMemo(
    () => submissions.filter((s) => s.userId === user?.id),
    [submissions, user?.id]
  );

  const filtered = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    const list = userSubmissions.filter((sub) => {
      if (statusFilter === 'passed' && !sub.result?.passed) return false;
      if (statusFilter === 'failed' && sub.result?.passed) return false;
      if (categoryFilter !== 'ALL' && sub.examSnapshot?.category !== categoryFilter) {
        return false;
      }
      if (query) {
        const text = `${sub.examSnapshot?.title} ${sub.examSnapshot?.category}`.toLowerCase();
        if (!text.includes(query)) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'date-asc') {
        return new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime();
      }
      if (sortBy === 'score-desc') {
        return (b.result?.percentage || 0) - (a.result?.percentage || 0);
      }
      if (sortBy === 'score-asc') {
        return (a.result?.percentage || 0) - (b.result?.percentage || 0);
      }
      return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
    });
  }, [userSubmissions, debouncedSearch, statusFilter, categoryFilter, sortBy]);

  const { currentPage, totalPages, totalItems, pageSize, paginatedItems, setCurrentPage } =
    usePagination(filtered, 8);

  const handleExportCsv = () => {
    const csv = generateHistoryCsv(filtered);
    downloadTextFile(csv, 'examflow-history.csv');
    showToast(`Exported ${filtered.length} examination record(s) to CSV.`, 'success');
  };

  const columns = [
    {
      key: 'title',
      header: 'Examination',
      render: (sub) => (
        <div>
          <strong>{sub.examSnapshot?.title}</strong>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            {sub.examSnapshot?.category}
          </div>
        </div>
      ),
    },
    {
      key: 'date',
      header: 'Attempt Date',
      render: (sub) => new Date(sub.submittedAt).toLocaleString(),
    },
    {
      key: 'score',
      header: 'Score',
      render: (sub) => `${sub.result?.totalScore} / ${sub.result?.maxMarks}`,
    },
    {
      key: 'percentage',
      header: 'Percentage',
      render: (sub) => <strong>{sub.result?.percentage}%</strong>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (sub) => (
        <span className={`badge ${sub.result?.passed ? 'badge-success' : 'badge-error'}`}>
          {sub.result?.passed ? 'Passed' : 'Failed'}
        </span>
      ),
    },
    {
      key: 'timeTaken',
      header: 'Time Taken',
      render: (sub) => formatHumanDuration(sub.timeTakenSeconds),
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (sub) => (
        <div style={{ display: 'flex', gap: '0.4rem' }}>
          <Link to={`/results/${sub.id}`} className="btn btn-secondary btn-sm">
            View Result
          </Link>
          <Link to={`/results/${sub.id}/review`} className="btn btn-ghost btn-sm">
            Review
          </Link>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Examination History</h1>
          <p className="page-subtitle">
            Review past scores, inspect answer explanations, and export CSV records.
          </p>
        </div>
        <div className="page-actions">
          <Button
            variant="secondary"
            disabled={filtered.length === 0}
            onClick={handleExportCsv}
          >
            <IconDownload size={16} />
            <span>Export CSV</span>
          </Button>
        </div>
      </div>

      <section className="card" style={{ marginBottom: '1.25rem' }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '0.85rem',
            alignItems: 'end',
          }}
        >
          <div>
            <label htmlFor="history-search" className="field-label" style={{ display: 'block', marginBottom: '0.35rem' }}>
              Search Attempts
            </label>
            <SearchBar
              id="history-search"
              value={search}
              onChange={(val) => {
                setSearch(val);
                setCurrentPage(1);
              }}
              placeholder="Search exam title..."
              ariaLabel="Search history"
            />
          </div>

          <Select
            label="Category"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setCurrentPage(1);
            }}
            options={[
              { value: 'ALL', label: 'All Categories' },
              ...CATEGORIES.map((c) => ({ value: c, label: c })),
            ]}
          />

          <Select
            label="Result Status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            options={[
              { value: 'ALL', label: 'All Results' },
              { value: 'passed', label: 'Passed Only' },
              { value: 'failed', label: 'Failed Only' },
            ]}
          />

          <Select
            label="Sort By"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            options={[
              { value: 'date-desc', label: 'Newest First' },
              { value: 'date-asc', label: 'Oldest First' },
              { value: 'score-desc', label: 'Highest Score' },
              { value: 'score-asc', label: 'Lowest Score' },
            ]}
          />
        </div>
      </section>

      {paginatedItems.length === 0 ? (
        <EmptyState
          title="No examination history found"
          description={
            userSubmissions.length === 0
              ? 'Complete an examination to populate your score history.'
              : 'No attempts match your current search or filter selection.'
          }
          action={
            userSubmissions.length === 0 ? (
              <Link to="/exams" className="btn btn-primary btn-sm">
                Browse Examinations
              </Link>
            ) : (
              <Button
                variant="secondary"
                size="sm"
                onClick={() => {
                  setSearch('');
                  setStatusFilter('ALL');
                  setCategoryFilter('ALL');
                }}
              >
                Reset Filters
              </Button>
            )
          }
        />
      ) : (
        <>
          <DataTable
            columns={columns}
            rows={paginatedItems}
            caption="Submitted examination history"
          />
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
          />
        </>
      )}
    </div>
  );
}

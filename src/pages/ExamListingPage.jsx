import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '../components/common/Button.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { Pagination } from '../components/common/Pagination.jsx';
import { SearchBar } from '../components/common/SearchBar.jsx';
import { Select } from '../components/common/Select.jsx';
import { ExamCard } from '../components/examination/ExamCard.jsx';
import { useExamData } from '../context/ExamDataContext.jsx';
import { useDebounce } from '../hooks/useDebounce.js';
import { usePagination } from '../hooks/usePagination.js';
import { CATEGORIES, DIFFICULTIES } from '../utils/constants.js';

export default function ExamListingPage() {
  const { exams, questions } = useExamData();
  const [searchParams, setSearchParams] = useSearchParams();

  const [searchText, setSearchText] = useState('');
  const [category, setCategory] = useState(searchParams.get('category') || 'ALL');
  const [difficulty, setDifficulty] = useState('ALL');
  const [durationFilter, setDurationFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('newest');

  const debouncedSearch = useDebounce(searchText, 200);

  const filteredExams = useMemo(() => {
    const query = debouncedSearch.trim().toLowerCase();
    const list = exams.filter((exam) => {
      if (exam.published === false) return false;
      if (category !== 'ALL' && exam.category !== category) return false;
      if (difficulty !== 'ALL' && exam.difficulty !== difficulty) return false;

      if (durationFilter === 'short' && exam.durationMinutes > 15) return false;
      if (
        durationFilter === 'medium' &&
        (exam.durationMinutes <= 15 || exam.durationMinutes > 25)
      ) {
        return false;
      }
      if (durationFilter === 'long' && exam.durationMinutes <= 25) return false;

      if (query) {
        const haystack = `${exam.title} ${exam.description} ${exam.category}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });

    const sorted = [...list];
    sorted.sort((a, b) => {
      if (sortBy === 'title-asc') return a.title.localeCompare(b.title);
      if (sortBy === 'duration-asc') return a.durationMinutes - b.durationMinutes;
      if (sortBy === 'duration-desc') return b.durationMinutes - a.durationMinutes;
      if (sortBy === 'questions-desc') {
        return (b.questionIds?.length || 0) - (a.questionIds?.length || 0);
      }
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });
    return sorted;
  }, [exams, debouncedSearch, category, difficulty, durationFilter, sortBy]);

  const {
    currentPage,
    totalPages,
    totalItems,
    pageSize,
    paginatedItems,
    setCurrentPage,
  } = usePagination(filteredExams, 6);

  const resetFilters = () => {
    setSearchText('');
    setCategory('ALL');
    setDifficulty('ALL');
    setDurationFilter('ALL');
    setSortBy('newest');
    setSearchParams({});
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Examination Catalog</h1>
          <p className="page-subtitle">
            Browse curated technical and aptitude examinations across {CATEGORIES.length} categories.
          </p>
        </div>
      </div>

      <section className="card" style={{ marginBottom: '1.25rem' }} aria-label="Filter examinations">
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '0.85rem',
            alignItems: 'end',
          }}
        >
          <div style={{ gridColumn: 'span 1' }}>
            <label htmlFor="exam-search" className="field-label" style={{ display: 'block', marginBottom: '0.35rem' }}>
              Search Examinations
            </label>
            <SearchBar
              id="exam-search"
              value={searchText}
              onChange={(val) => {
                setSearchText(val);
                setCurrentPage(1);
              }}
              placeholder="Search by title, topic..."
              ariaLabel="Search examinations"
            />
          </div>

          <Select
            label="Category"
            value={category}
            onChange={(e) => {
              const val = e.target.value;
              setCategory(val);
              setCurrentPage(1);
              if (val === 'ALL') setSearchParams({});
              else setSearchParams({ category: val });
            }}
            options={[
              { value: 'ALL', label: 'All Categories' },
              ...CATEGORIES.map((c) => ({ value: c, label: c })),
            ]}
          />

          <Select
            label="Difficulty"
            value={difficulty}
            onChange={(e) => {
              setDifficulty(e.target.value);
              setCurrentPage(1);
            }}
            options={[
              { value: 'ALL', label: 'All Levels' },
              ...DIFFICULTIES.map((d) => ({ value: d, label: d })),
            ]}
          />

          <Select
            label="Duration"
            value={durationFilter}
            onChange={(e) => {
              setDurationFilter(e.target.value);
              setCurrentPage(1);
            }}
            options={[
              { value: 'ALL', label: 'Any Duration' },
              { value: 'short', label: 'Up to 15 mins' },
              { value: 'medium', label: '16 – 25 mins' },
              { value: 'long', label: 'Over 25 mins' },
            ]}
          />

          <Select
            label="Sort By"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            options={[
              { value: 'newest', label: 'Newest First' },
              { value: 'title-asc', label: 'Title (A–Z)' },
              { value: 'duration-asc', label: 'Shortest Duration' },
              { value: 'duration-desc', label: 'Longest Duration' },
              { value: 'questions-desc', label: 'Most Questions' },
            ]}
          />
        </div>
      </section>

      {paginatedItems.length === 0 ? (
        <EmptyState
          title="No matching examinations found"
          description="Try clearing one or more filters or searching with a broader keyword."
          action={
            <Button variant="secondary" onClick={resetFilters}>
              Clear All Filters
            </Button>
          }
        />
      ) : (
        <>
          <div className="grid-cards">
            {paginatedItems.map((exam) => (
              <ExamCard key={exam.id} exam={exam} questions={questions} />
            ))}
          </div>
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

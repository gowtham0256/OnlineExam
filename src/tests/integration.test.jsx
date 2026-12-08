import { act, fireEvent, render, renderHook, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from '../components/common/ErrorBoundary.jsx';
import { ExamTimer } from '../components/examination/ExamTimer.jsx';
import { QuestionCard } from '../components/examination/QuestionCard.jsx';
import { QuestionPalette } from '../components/examination/QuestionPalette.jsx';
import { AuthProvider } from '../context/AuthContext.jsx';
import { ExamDataProvider } from '../context/ExamDataContext.jsx';
import { ThemeProvider } from '../context/ThemeContext.jsx';
import { ToastProvider } from '../context/ToastContext.jsx';
import { useExamTimer } from '../hooks/useExamTimer.js';
import AdminDashboardPage from '../pages/AdminDashboardPage.jsx';
import { InvalidExamPage, NotFoundPage, UnauthorizedPage } from '../pages/ErrorPages.jsx';
import ExamListingPage from '../pages/ExamListingPage.jsx';

function TestProviders({ children, initialEntries = ['/'] }) {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <ExamDataProvider>
            <MemoryRouter initialEntries={initialEntries}>{children}</MemoryRouter>
          </ExamDataProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}

describe('Component and Hook Integration Tests', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('renders ExamTimer with HH:MM:SS and avoids assertive live announcements', () => {
    const { rerender } = render(
      <ExamTimer remainingSeconds={3665} isWarning={false} isCritical={false} />
    );
    const timer = screen.getByTestId('exam-timer');
    expect(timer).toHaveTextContent('01:01:05');
    expect(timer).toHaveAttribute('aria-live', 'off');

    rerender(<ExamTimer remainingSeconds={45} isWarning={false} isCritical={true} />);
    expect(screen.getByTestId('exam-timer')).toHaveClass('critical');
    expect(screen.getByTestId('exam-timer')).toHaveTextContent('00:00:45');
  });

  it('fires onExpire exactly once in useExamTimer when deadline passes', () => {
    vi.useFakeTimers();
    const now = 1_000_000;
    vi.setSystemTime(now);
    const onExpire = vi.fn();

    const { result } = renderHook(() =>
      useExamTimer({
        deadlineMs: now + 3000,
        durationSeconds: 3,
        enabled: true,
        onExpire,
      })
    );

    expect(result.current.remainingSeconds).toBe(3);

    act(() => {
      vi.advanceTimersByTime(3500);
    });

    expect(result.current.remainingSeconds).toBe(0);
    expect(onExpire).toHaveBeenCalledTimes(1);
  });

  it('renders QuestionCard and allows option selection', () => {
    const onSelect = vi.fn();
    const question = {
      id: 'q-test',
      type: 'single',
      topic: 'DOM',
      marks: 2,
      negativeMarks: 0.5,
      prompt: 'Which method selects the first matching element?',
      options: [
        { id: 'a', text: 'querySelector' },
        { id: 'b', text: 'querySelectorAll' },
      ],
    };

    render(
      <QuestionCard
        question={question}
        questionNumber={1}
        totalQuestions={5}
        selectedOptionIds={['a']}
        onSelectOption={onSelect}
        isMarkedForReview={true}
      />
    );

    expect(screen.getByText('Marked for Review')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('radio', { name: /querySelectorAll/i }));
    expect(onSelect).toHaveBeenCalledWith('b');
  });

  it('renders QuestionPalette statuses and navigates when clicked', () => {
    const onSelectQuestion = vi.fn();
    const questions = [{ id: 'q1' }, { id: 'q2' }, { id: 'q3' }];
    render(
      <QuestionPalette
        questions={questions}
        answers={{ q1: ['a'] }}
        visitedIds={['q1', 'q2']}
        markedReviewIds={['q1']}
        currentIndex={1}
        onSelectQuestion={onSelectQuestion}
      />
    );

    const q1Btn = screen.getByRole('button', { name: /Question 1: Answered and marked for review/i });
    const q2Btn = screen.getByRole('button', { name: /Question 2: Visited, unanswered/i });
    const q3Btn = screen.getByRole('button', { name: /Question 3: Not visited/i });

    expect(q1Btn).toHaveClass('status-answered-review');
    expect(q2Btn).toHaveClass('status-unanswered');
    expect(q3Btn).toHaveClass('status-not-visited');

    fireEvent.click(q3Btn);
    expect(onSelectQuestion).toHaveBeenCalledWith(2);
  });

  it('filters exams in ExamListingPage and displays empty state when none match', () => {
    vi.useFakeTimers();
    render(
      <TestProviders>
        <ExamListingPage />
      </TestProviders>
    );

    const searchInput = screen.getByLabelText('Search examinations');
    fireEvent.change(searchInput, { target: { value: 'zzzz-no-match' } });

    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(screen.getByText('No matching examinations found')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Clear All Filters/i }));
    act(() => {
      vi.advanceTimersByTime(300);
    });
    expect(screen.getByText(/Frontend Engineering Quick Diagnostic/i)).toBeInTheDocument();
    // Verify pagination works across pages
    fireEvent.click(screen.getByRole('button', { name: '2' }));
    expect(screen.getByText(/HTML5 Semantic/i)).toBeInTheDocument();
  });

  it('creates and deletes an examination in AdminDashboardPage with confirmation modal', () => {
    render(
      <TestProviders>
        <AdminDashboardPage />
      </TestProviders>
    );

    fireEvent.click(screen.getByTestId('admin-create-exam-btn'));
    const dialog = screen.getByRole('dialog');
    fireEvent.change(within(dialog).getByLabelText(/Examination Title/i), {
      target: { value: 'Integration Test Exam' },
    });
    fireEvent.change(within(dialog).getByLabelText(/Description/i), {
      target: { value: 'Created inside automated integration test suite.' },
    });
    fireEvent.click(within(dialog).getByTestId('save-exam-btn'));

    expect(screen.getByText('Integration Test Exam')).toBeInTheDocument();

    const row = screen.getByText('Integration Test Exam').closest('tr');
    fireEvent.click(within(row).getByRole('button', { name: /^Delete$/i }));
    fireEvent.click(screen.getByTestId('confirm-delete-btn'));

    expect(screen.queryByText('Integration Test Exam')).not.toBeInTheDocument();
  });

  it('renders ErrorPages and ErrorBoundary fallback UI', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    function Broken() {
      throw new Error('Boom test error');
    }

    render(
      <TestProviders>
        <ErrorBoundary>
          <Broken />
        </ErrorBoundary>
        <NotFoundPage />
        <InvalidExamPage />
        <UnauthorizedPage />
      </TestProviders>
    );

    expect(screen.getByText('Unable to load this page')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
    expect(screen.getByText(/Invalid or Unavailable Examination/i)).toBeInTheDocument();
    expect(screen.getByText(/Administrator Role Required/i)).toBeInTheDocument();
    spy.mockRestore();
  });
});

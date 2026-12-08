import { Suspense, lazy } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/common/ErrorBoundary.jsx';
import { PageSkeleton } from './components/common/Skeleton.jsx';
import { ToastContainer } from './components/common/Toast.jsx';
import { AppLayout } from './components/layout/AppLayout.jsx';
import { AuthProvider } from './context/AuthContext.jsx';
import { ExamDataProvider } from './context/ExamDataContext.jsx';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import { NotFoundPage, UnauthorizedPage } from './pages/ErrorPages.jsx';
import { ProtectedRoute } from './routes/ProtectedRoute.jsx';

const LandingPage = lazy(() => import('./pages/LandingPage.jsx'));
const LoginPage = lazy(() => import('./pages/LoginPage.jsx'));
const AuthPage = lazy(() => import('./pages/AuthPage.jsx'));
const StudentDashboardPage = lazy(() => import('./pages/StudentDashboardPage.jsx'));
const ExamListingPage = lazy(() => import('./pages/ExamListingPage.jsx'));
const ExamInstructionsPage = lazy(() => import('./pages/ExamInstructionsPage.jsx'));
const ExamTakePage = lazy(() => import('./pages/ExamTakePage.jsx'));
const ExamResultsPage = lazy(() => import('./pages/ExamResultsPage.jsx'));
const AnswerReviewPage = lazy(() => import('./pages/AnswerReviewPage.jsx'));
const ExamHistoryPage = lazy(() => import('./pages/ExamHistoryPage.jsx'));
const AnalyticsPage = lazy(() => import('./pages/AnalyticsPage.jsx'));
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage.jsx'));
const SettingsPage = lazy(() => import('./pages/SettingsPage.jsx'));

export function AppRoutes() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<AuthPage initialMode="register" />} />
        <Route path="/auth" element={<AuthPage initialMode="login" />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />

        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<StudentDashboardPage />} />
          <Route path="/exams" element={<ExamListingPage />} />
          <Route path="/exams/:examId/instructions" element={<ExamInstructionsPage />} />
          <Route path="/results/:submissionId" element={<ExamResultsPage />} />
          <Route path="/results/:submissionId/review" element={<AnswerReviewPage />} />
          <Route path="/history" element={<ExamHistoryPage />} />
          <Route path="/analytics" element={<AnalyticsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route
            path="/admin"
            element={
              <ProtectedRoute requiredRole="admin">
                <AdminDashboardPage />
              </ProtectedRoute>
            }
          />
        </Route>

        <Route
          path="/exam/:examId/take"
          element={
            <ProtectedRoute>
              <ExamTakePage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <ExamDataProvider>
              <BrowserRouter>
                <AppRoutes />
                <ToastContainer />
              </BrowserRouter>
            </ExamDataProvider>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

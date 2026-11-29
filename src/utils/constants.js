export const SCHEMA_VERSION = 1;

export const STORAGE_KEYS = {
  USERS: 'examflow_v1_users',
  SESSION: 'examflow_v1_session',
  EXAMS: 'examflow_v1_exams',
  QUESTIONS: 'examflow_v1_questions',
  ACTIVE_ATTEMPT: 'examflow_v1_active_attempt',
  SUBMISSIONS: 'examflow_v1_submissions',
  SETTINGS: 'examflow_v1_settings',
  TAB_LOCK: 'examflow_v1_tab_lock',
};

export const CATEGORIES = [
  'HTML',
  'CSS',
  'JavaScript',
  'React.js',
  'SQL',
  'Logical Reasoning',
  'Quantitative Aptitude',
];

export const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'];

export const QUESTION_STATUS = {
  NOT_VISITED: 'not-visited',
  UNANSWERED: 'unanswered',
  ANSWERED: 'answered',
  REVIEW: 'review',
  ANSWERED_REVIEW: 'answered-review',
};

export const MULTI_ANSWER_RULES = {
  EXACT: 'exact',
  PARTIAL: 'partial',
};

export const DEFAULT_SETTINGS = {
  schemaVersion: SCHEMA_VERSION,
  theme: 'light',
  reducedMotion: false,
  tabSwitchWarnings: true,
  preferFullscreen: false,
  autoSaveToast: false,
};

export const DEMO_PROFILES = [
  {
    id: 'demo-student-1',
    name: 'Aarav Sharma',
    email: 'student@examflow.demo',
    role: 'student',
    rememberMe: true,
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'demo-admin-1',
    name: 'Dr. Meera Nair',
    email: 'admin@examflow.demo',
    role: 'admin',
    rememberMe: true,
    createdAt: '2026-01-10T09:00:00.000Z',
  },
];

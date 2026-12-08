import { DEFAULT_SETTINGS, DEMO_PROFILES, SCHEMA_VERSION, STORAGE_KEYS } from '../utils/constants.js';

function getStorageArea(preferred = 'local') {
  try {
    if (typeof window === 'undefined') return null;
    const area = preferred === 'session' ? window.sessionStorage : window.localStorage;
    const probeKey = '__examflow_probe__';
    area.setItem(probeKey, '1');
    area.removeItem(probeKey);
    return area;
  } catch {
    return null;
  }
}

export function isStorageAvailable(preferred = 'local') {
  return getStorageArea(preferred) !== null;
}

export function safeReadStorage(key, fallback, preferred = 'local') {
  const area = getStorageArea(preferred);
  if (!area) {
    return { data: fallback, recovered: false, error: 'storage_unavailable' };
  }
  try {
    const raw = area.getItem(key);
    if (raw === null) {
      return { data: fallback, recovered: false, error: null };
    }
    const parsed = JSON.parse(raw);
    return { data: parsed, recovered: false, error: null };
  } catch {
    return { data: fallback, recovered: true, error: 'malformed_json' };
  }
}

export function safeWriteStorage(key, value, preferred = 'local') {
  const area = getStorageArea(preferred);
  if (!area) {
    return { ok: false, error: 'storage_unavailable' };
  }
  try {
    area.setItem(key, JSON.stringify(value));
    return { ok: true, error: null };
  } catch (err) {
    const isQuota =
      err?.name === 'QuotaExceededError' ||
      err?.code === 22 ||
      err?.code === 1014;
    return { ok: false, error: isQuota ? 'quota_exceeded' : 'write_failed' };
  }
}

export function safeRemoveStorage(key, preferred = 'local') {
  const area = getStorageArea(preferred);
  if (!area) return false;
  try {
    area.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function validateVersionedEnvelope(envelope, validatorFn) {
  if (!envelope || typeof envelope !== 'object') return { valid: false, reason: 'invalid_envelope' };
  if (envelope.schemaVersion !== SCHEMA_VERSION) {
    return { valid: false, reason: 'unsupported_schema_version' };
  }
  if (!validatorFn(envelope.items ?? envelope.data)) {
    return { valid: false, reason: 'invalid_payload' };
  }
  return { valid: true, data: envelope.items ?? envelope.data };
}

export function wrapVersionedEnvelope(items) {
  return {
    schemaVersion: SCHEMA_VERSION,
    updatedAt: new Date().toISOString(),
    items,
  };
}

export function isValidExamRecord(exam) {
  return (
    exam &&
    typeof exam === 'object' &&
    typeof exam.id === 'string' &&
    exam.id.trim().length > 0 &&
    typeof exam.title === 'string' &&
    exam.title.trim().length > 0 &&
    typeof exam.category === 'string' &&
    Number.isFinite(Number(exam.durationMinutes)) &&
    Number(exam.durationMinutes) > 0 &&
    Number.isFinite(Number(exam.passingPercentage)) &&
    Number(exam.passingPercentage) >= 0 &&
    Number(exam.passingPercentage) <= 100
  );
}

export function isValidQuestionRecord(q) {
  return (
    q &&
    typeof q === 'object' &&
    typeof q.id === 'string' &&
    q.id.trim().length > 0 &&
    typeof q.prompt === 'string' &&
    q.prompt.trim().length > 0 &&
    Array.isArray(q.options) &&
    q.options.length >= 2 &&
    Array.isArray(q.correctOptionIds) &&
    q.correctOptionIds.length >= 1
  );
}

export function isValidAttemptSnapshot(attempt) {
  return (
    attempt &&
    typeof attempt === 'object' &&
    typeof attempt.id === 'string' &&
    typeof attempt.examId === 'string' &&
    typeof attempt.userId === 'string' &&
    Number.isFinite(attempt.startedAtMs) &&
    Number.isFinite(attempt.deadlineMs) &&
    attempt.examSnapshot &&
    Array.isArray(attempt.questionSnapshots) &&
    attempt.questionSnapshots.length > 0
  );
}

export function isValidSubmissionRecord(sub) {
  return (
    sub &&
    typeof sub === 'object' &&
    typeof sub.id === 'string' &&
    typeof sub.attemptId === 'string' &&
    typeof sub.userId === 'string' &&
    sub.examSnapshot &&
    sub.result &&
    typeof sub.submittedAt === 'string'
  );
}

export function loadValidatedCollection(key, itemValidator, seedItems) {
  const { data, recovered } = safeReadStorage(key, null, 'local');
  if (!data) {
    safeWriteStorage(key, wrapVersionedEnvelope(seedItems), 'local');
    return { items: seedItems, recovered };
  }
  const check = validateVersionedEnvelope(data, Array.isArray);
  if (!check.valid) {
    safeWriteStorage(key, wrapVersionedEnvelope(seedItems), 'local');
    return { items: seedItems, recovered: true };
  }
  const seenIds = new Set();
  const validItems = [];
  for (const item of check.data) {
    if (itemValidator(item) && !seenIds.has(item.id)) {
      seenIds.add(item.id);
      validItems.push(item);
    }
  }
  if (validItems.length === 0 && seedItems.length > 0) {
    safeWriteStorage(key, wrapVersionedEnvelope(seedItems), 'local');
    return { items: seedItems, recovered: true };
  }
  return { items: validItems, recovered };
}

export function saveCollection(key, items) {
  return safeWriteStorage(key, wrapVersionedEnvelope(items), 'local');
}

export function loadSettings() {
  const { data } = safeReadStorage(STORAGE_KEYS.SETTINGS, null, 'local');
  if (!data || typeof data !== 'object' || data.schemaVersion !== SCHEMA_VERSION) {
    safeWriteStorage(STORAGE_KEYS.SETTINGS, DEFAULT_SETTINGS, 'local');
    return { ...DEFAULT_SETTINGS };
  }
  return {
    ...DEFAULT_SETTINGS,
    ...data,
    theme: data.theme === 'dark' ? 'dark' : 'light',
  };
}

export function saveSettings(settings) {
  const next = { ...DEFAULT_SETTINGS, ...settings, schemaVersion: SCHEMA_VERSION };
  return safeWriteStorage(STORAGE_KEYS.SETTINGS, next, 'local');
}

function migrateDefaultProfileName(user) {
  if (!user) return user;
  if (
    (user.id === 'demo-student-1' && user.name === 'Aarav Sharma') ||
    (user.id === 'demo-admin-1' && user.name === 'Dr. Meera Nair')
  ) {
    return { ...user, name: 'E.Gowtham' };
  }
  return user;
}

export function loadUsers() {
  const res = loadValidatedCollection(
    STORAGE_KEYS.USERS,
    (u) => u && typeof u.id === 'string' && typeof u.email === 'string' && typeof u.name === 'string',
    DEMO_PROFILES
  );
  return { ...res, items: res.items.map(migrateDefaultProfileName) };
}

export function loadSessionUser() {
  const localRes = safeReadStorage(STORAGE_KEYS.SESSION, null, 'local');
  if (localRes.data && localRes.data.schemaVersion === SCHEMA_VERSION && localRes.data.user?.id) {
    return migrateDefaultProfileName(localRes.data.user);
  }
  const sessionRes = safeReadStorage(STORAGE_KEYS.SESSION, null, 'session');
  if (sessionRes.data && sessionRes.data.schemaVersion === SCHEMA_VERSION && sessionRes.data.user?.id) {
    return migrateDefaultProfileName(sessionRes.data.user);
  }
  return null;
}

export function saveSessionUser(user, rememberMe = true) {
  safeRemoveStorage(STORAGE_KEYS.SESSION, 'local');
  safeRemoveStorage(STORAGE_KEYS.SESSION, 'session');
  if (!user) return { ok: true };
  const payload = { schemaVersion: SCHEMA_VERSION, user };
  return safeWriteStorage(STORAGE_KEYS.SESSION, payload, rememberMe ? 'local' : 'session');
}

export function loadActiveAttempt() {
  const { data, recovered } = safeReadStorage(STORAGE_KEYS.ACTIVE_ATTEMPT, null, 'local');
  if (!data) return { attempt: null, recovered };
  if (data.schemaVersion !== SCHEMA_VERSION || !isValidAttemptSnapshot(data.attempt)) {
    safeRemoveStorage(STORAGE_KEYS.ACTIVE_ATTEMPT, 'local');
    return { attempt: null, recovered: true };
  }
  return { attempt: data.attempt, recovered };
}

export function saveActiveAttempt(attempt) {
  if (!attempt) {
    safeRemoveStorage(STORAGE_KEYS.ACTIVE_ATTEMPT, 'local');
    return { ok: true };
  }
  return safeWriteStorage(
    STORAGE_KEYS.ACTIVE_ATTEMPT,
    { schemaVersion: SCHEMA_VERSION, attempt },
    'local'
  );
}

export function loadSubmissions() {
  const { data, recovered } = safeReadStorage(STORAGE_KEYS.SUBMISSIONS, null, 'local');
  if (!data) return { items: [], recovered };
  const check = validateVersionedEnvelope(data, Array.isArray);
  if (!check.valid) {
    safeWriteStorage(STORAGE_KEYS.SUBMISSIONS, wrapVersionedEnvelope([]), 'local');
    return { items: [], recovered: true };
  }
  const seenAttemptIds = new Set();
  const valid = [];
  for (const sub of check.data) {
    if (isValidSubmissionRecord(sub) && !seenAttemptIds.has(sub.attemptId)) {
      seenAttemptIds.add(sub.attemptId);
      valid.push(sub);
    }
  }
  return { items: valid, recovered };
}

export function appendSubmissionUnique(existingSubmissions, newSubmission) {
  const safeExisting = Array.isArray(existingSubmissions) ? existingSubmissions : [];
  if (!isValidSubmissionRecord(newSubmission)) {
    return { submissions: safeExisting, added: false, duplicate: false };
  }
  const duplicate = safeExisting.some(
    (s) => s.id === newSubmission.id || s.attemptId === newSubmission.attemptId
  );
  if (duplicate) {
    return { submissions: safeExisting, added: false, duplicate: true };
  }
  const next = [newSubmission, ...safeExisting];
  saveCollection(STORAGE_KEYS.SUBMISSIONS, next);
  return { submissions: next, added: true, duplicate: false };
}

export function resetAllDemoData(seedExams, seedQuestions) {
  safeWriteStorage(STORAGE_KEYS.USERS, wrapVersionedEnvelope(DEMO_PROFILES), 'local');
  safeWriteStorage(STORAGE_KEYS.EXAMS, wrapVersionedEnvelope(seedExams), 'local');
  safeWriteStorage(STORAGE_KEYS.QUESTIONS, wrapVersionedEnvelope(seedQuestions), 'local');
  safeWriteStorage(STORAGE_KEYS.SUBMISSIONS, wrapVersionedEnvelope([]), 'local');
  safeRemoveStorage(STORAGE_KEYS.ACTIVE_ATTEMPT, 'local');
  safeRemoveStorage(STORAGE_KEYS.TAB_LOCK, 'local');
}

export function exportUserDataBundle(user, submissions, settings) {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      schemaVersion: SCHEMA_VERSION,
      profile: user ? { id: user.id, name: user.name, email: user.email, role: user.role } : null,
      settings,
      submissions: submissions.filter((s) => !user || s.userId === user.id),
    },
    null,
    2
  );
}

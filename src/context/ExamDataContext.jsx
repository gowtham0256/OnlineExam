import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { SEED_EXAMS } from '../data/seedExams.js';
import { SEED_QUESTIONS } from '../data/seedQuestions.js';
import {
  appendSubmissionUnique,
  isValidExamRecord,
  isValidQuestionRecord,
  loadActiveAttempt,
  loadSubmissions,
  loadValidatedCollection,
  resetAllDemoData,
  saveActiveAttempt,
  saveCollection,
} from '../services/storageService.js';
import { STORAGE_KEYS } from '../utils/constants.js';
import { generateId } from '../utils/id.js';

const ExamDataContext = createContext(null);

export function ExamDataProvider({ children }) {
  const initialData = useMemo(() => {
    const warnings = [];
    const examsRes = loadValidatedCollection(STORAGE_KEYS.EXAMS, isValidExamRecord, SEED_EXAMS);
    if (examsRes.recovered) {
      warnings.push('Corrupted examination data was detected and safely restored to defaults.');
    }
    const questionsRes = loadValidatedCollection(
      STORAGE_KEYS.QUESTIONS,
      isValidQuestionRecord,
      SEED_QUESTIONS
    );
    if (questionsRes.recovered) {
      warnings.push('Corrupted question bank data was restored to defaults.');
    }
    const submissionsRes = loadSubmissions();
    if (submissionsRes.recovered) {
      warnings.push('Corrupted submission history was detected and safely reset.');
    }
    const attemptRes = loadActiveAttempt();
    if (attemptRes.recovered) {
      warnings.push('Corrupted active attempt data could not be recovered and was cleared.');
    }
    return {
      exams: examsRes.items,
      questions: questionsRes.items,
      submissions: submissionsRes.items,
      attempt: attemptRes.attempt,
      warning: warnings.length > 0 ? warnings.join(' ') : null,
    };
  }, []);

  const [storageWarning, setStorageWarning] = useState(initialData.warning);
  const [exams, setExams] = useState(initialData.exams);
  const [questions, setQuestions] = useState(initialData.questions);
  const [submissions, setSubmissions] = useState(initialData.submissions);
  const [activeAttempt, setActiveAttemptState] = useState(initialData.attempt);

  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === STORAGE_KEYS.EXAMS) {
        setExams(loadValidatedCollection(STORAGE_KEYS.EXAMS, isValidExamRecord, SEED_EXAMS).items);
      } else if (event.key === STORAGE_KEYS.QUESTIONS) {
        setQuestions(
          loadValidatedCollection(STORAGE_KEYS.QUESTIONS, isValidQuestionRecord, SEED_QUESTIONS).items
        );
      } else if (event.key === STORAGE_KEYS.SUBMISSIONS) {
        setSubmissions(loadSubmissions().items);
      } else if (event.key === STORAGE_KEYS.ACTIVE_ATTEMPT) {
        setActiveAttemptState(loadActiveAttempt().attempt);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const persistExams = useCallback((nextExams) => {
    setExams(nextExams);
    const res = saveCollection(STORAGE_KEYS.EXAMS, nextExams);
    if (!res.ok) setStorageWarning('Unable to persist examination changes (storage quota or access issue).');
    return res;
  }, []);

  const persistQuestions = useCallback((nextQuestions) => {
    setQuestions(nextQuestions);
    const res = saveCollection(STORAGE_KEYS.QUESTIONS, nextQuestions);
    if (!res.ok) setStorageWarning('Unable to persist question bank changes.');
    return res;
  }, []);

  const setActiveAttempt = useCallback((attempt) => {
    setActiveAttemptState(attempt);
    return saveActiveAttempt(attempt);
  }, []);

  const recordSubmission = useCallback((submission) => {
    let outcome = { added: false, duplicate: false };
    setSubmissions((prev) => {
      const res = appendSubmissionUnique(prev, submission);
      outcome = { added: res.added, duplicate: res.duplicate };
      return res.submissions;
    });
    return outcome;
  }, []);

  // Admin CRUD: Exams
  const createExam = useCallback(
    (examInput) => {
      const newExam = {
        ...examInput,
        id: generateId('exam'),
        questionIds: Array.isArray(examInput.questionIds) ? examInput.questionIds : [],
        instructions: Array.isArray(examInput.instructions)
          ? examInput.instructions
          : [
              'Read every question carefully before answering.',
              'Your selections are saved automatically.',
            ],
        published: examInput.published !== false,
        createdAt: new Date().toISOString(),
      };
      persistExams([newExam, ...exams]);
      return newExam;
    },
    [exams, persistExams]
  );

  const updateExam = useCallback(
    (examId, updates) => {
      const next = exams.map((e) => (e.id === examId ? { ...e, ...updates } : e));
      persistExams(next);
    },
    [exams, persistExams]
  );

  const deleteExam = useCallback(
    (examId) => {
      const next = exams.filter((e) => e.id !== examId);
      persistExams(next);
    },
    [exams, persistExams]
  );

  const toggleExamPublished = useCallback(
    (examId) => {
      const next = exams.map((e) =>
        e.id === examId ? { ...e, published: e.published === false } : e
      );
      persistExams(next);
    },
    [exams, persistExams]
  );

  // Admin CRUD: Questions
  const createQuestion = useCallback(
    (questionInput, attachToExamId = null) => {
      const newQuestion = {
        ...questionInput,
        id: generateId('q'),
      };
      const nextQuestions = [newQuestion, ...questions];
      persistQuestions(nextQuestions);

      if (attachToExamId) {
        const nextExams = exams.map((exam) =>
          exam.id === attachToExamId
            ? {
                ...exam,
                questionIds: Array.from(new Set([...(exam.questionIds || []), newQuestion.id])),
              }
            : exam
        );
        persistExams(nextExams);
      }
      return newQuestion;
    },
    [exams, persistExams, persistQuestions, questions]
  );

  const updateQuestion = useCallback(
    (questionId, updates) => {
      const next = questions.map((q) => (q.id === questionId ? { ...q, ...updates } : q));
      persistQuestions(next);
    },
    [persistQuestions, questions]
  );

  const deleteQuestion = useCallback(
    (questionId) => {
      const nextQuestions = questions.filter((q) => q.id !== questionId);
      persistQuestions(nextQuestions);
      const nextExams = exams.map((exam) => ({
        ...exam,
        questionIds: (exam.questionIds || []).filter((id) => id !== questionId),
      }));
      persistExams(nextExams);
    },
    [exams, persistExams, persistQuestions, questions]
  );

  const resetDemoWorkspace = useCallback(() => {
    resetAllDemoData(SEED_EXAMS, SEED_QUESTIONS);
    setExams(SEED_EXAMS);
    setQuestions(SEED_QUESTIONS);
    setSubmissions([]);
    setActiveAttemptState(null);
    setStorageWarning(null);
  }, []);

  const clearStorageWarning = useCallback(() => setStorageWarning(null), []);

  const getExamQuestions = useCallback(
    (exam) => {
      if (!exam || !Array.isArray(exam.questionIds)) return [];
      const map = new Map(questions.map((q) => [q.id, q]));
      const seen = new Set();
      const list = [];
      for (const id of exam.questionIds) {
        if (!seen.has(id) && map.has(id)) {
          seen.add(id);
          list.push(map.get(id));
        }
      }
      return list;
    },
    [questions]
  );

  const value = useMemo(
    () => ({
      exams,
      questions,
      submissions,
      activeAttempt,
      storageWarning,
      clearStorageWarning,
      setActiveAttempt,
      recordSubmission,
      createExam,
      updateExam,
      deleteExam,
      toggleExamPublished,
      createQuestion,
      updateQuestion,
      deleteQuestion,
      resetDemoWorkspace,
      getExamQuestions,
    }),
    [
      exams,
      questions,
      submissions,
      activeAttempt,
      storageWarning,
      clearStorageWarning,
      setActiveAttempt,
      recordSubmission,
      createExam,
      updateExam,
      deleteExam,
      toggleExamPublished,
      createQuestion,
      updateQuestion,
      deleteQuestion,
      resetDemoWorkspace,
      getExamQuestions,
    ]
  );

  return <ExamDataContext.Provider value={value}>{children}</ExamDataContext.Provider>;
}

export function useExamData() {
  const ctx = useContext(ExamDataContext);
  if (!ctx) throw new Error('useExamData must be used within ExamDataProvider');
  return ctx;
}

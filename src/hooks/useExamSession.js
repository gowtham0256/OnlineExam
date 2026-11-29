import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import { clampQuestionIndex } from '../utils/examNavigation.js';
import { calculateExamResult } from '../utils/scoring.js';
import { calculateTimeTakenSeconds } from '../utils/timer.js';
import { generateId } from '../utils/id.js';
import { STORAGE_KEYS } from '../utils/constants.js';
import { safeReadStorage, safeWriteStorage } from '../services/storageService.js';

export function examReducer(state, action) {
  if (!state) return state;

  switch (action.type) {
    case 'HYDRATE':
      return action.payload;

    case 'SELECT_ANSWER': {
      const { questionId, optionId, questionType } = action.payload;
      if (!questionId || !optionId) return state;
      const prevSelected = Array.isArray(state.answers?.[questionId])
        ? state.answers[questionId]
        : [];
      let nextSelected;
      if (questionType === 'multiple') {
        nextSelected = prevSelected.includes(optionId)
          ? prevSelected.filter((id) => id !== optionId)
          : [...prevSelected, optionId];
      } else {
        nextSelected = [optionId];
      }

      const nextAnswers = { ...state.answers };
      if (nextSelected.length === 0) {
        delete nextAnswers[questionId];
      } else {
        nextAnswers[questionId] = nextSelected;
      }

      const visitedIds = state.visitedIds.includes(questionId)
        ? state.visitedIds
        : [...state.visitedIds, questionId];

      return {
        ...state,
        answers: nextAnswers,
        visitedIds,
        lastSavedAt: Date.now(),
      };
    }

    case 'CLEAR_ANSWER': {
      const { questionId } = action.payload;
      if (!questionId) return state;
      const nextAnswers = { ...state.answers };
      delete nextAnswers[questionId];
      return {
        ...state,
        answers: nextAnswers,
        lastSavedAt: Date.now(),
      };
    }

    case 'TOGGLE_REVIEW': {
      const { questionId } = action.payload;
      if (!questionId) return state;
      const exists = state.markedReviewIds.includes(questionId);
      const markedReviewIds = exists
        ? state.markedReviewIds.filter((id) => id !== questionId)
        : [...state.markedReviewIds, questionId];
      const visitedIds = state.visitedIds.includes(questionId)
        ? state.visitedIds
        : [...state.visitedIds, questionId];

      return {
        ...state,
        markedReviewIds,
        visitedIds,
        lastSavedAt: Date.now(),
      };
    }

    case 'GO_TO_QUESTION': {
      const total = state.questionSnapshots?.length || 0;
      const nextIndex = clampQuestionIndex(action.payload, total);
      const targetQuestion = state.questionSnapshots?.[nextIndex];
      const visitedIds =
        targetQuestion && !state.visitedIds.includes(targetQuestion.id)
          ? [...state.visitedIds, targetQuestion.id]
          : state.visitedIds;

      return {
        ...state,
        currentIndex: nextIndex,
        visitedIds,
      };
    }

    case 'NEXT_QUESTION': {
      const total = state.questionSnapshots?.length || 0;
      const nextIndex = clampQuestionIndex(state.currentIndex + 1, total);
      const targetQuestion = state.questionSnapshots?.[nextIndex];
      const visitedIds =
        targetQuestion && !state.visitedIds.includes(targetQuestion.id)
          ? [...state.visitedIds, targetQuestion.id]
          : state.visitedIds;

      return {
        ...state,
        currentIndex: nextIndex,
        visitedIds,
      };
    }

    case 'PREV_QUESTION': {
      const total = state.questionSnapshots?.length || 0;
      const prevIndex = clampQuestionIndex(state.currentIndex - 1, total);
      const targetQuestion = state.questionSnapshots?.[prevIndex];
      const visitedIds =
        targetQuestion && !state.visitedIds.includes(targetQuestion.id)
          ? [...state.visitedIds, targetQuestion.id]
          : state.visitedIds;

      return {
        ...state,
        currentIndex: prevIndex,
        visitedIds,
      };
    }

    case 'RECORD_TAB_SWITCH':
      return {
        ...state,
        tabSwitchCount: (state.tabSwitchCount || 0) + 1,
      };

    default:
      return state;
  }
}

export function useExamSession({
  activeAttempt,
  setActiveAttempt,
  recordSubmission,
  enableTabWarnings = true,
  onSubmitted,
  onTabSwitchWarning,
}) {
  const [attemptState, dispatch] = useReducer(examReducer, activeAttempt);
  const [otherTabConflict, setOtherTabConflict] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const submitLockRef = useRef(false);
  const tabIdRef = useRef(generateId('tab'));

  useEffect(() => {
    if (activeAttempt && (!attemptState || activeAttempt.id !== attemptState.id)) {
      submitLockRef.current = false;
      dispatch({ type: 'HYDRATE', payload: activeAttempt });
    } else if (!activeAttempt && attemptState) {
      dispatch({ type: 'HYDRATE', payload: null });
    }
  }, [activeAttempt, attemptState]);

  // Persist reducer state back to storage whenever attemptState updates
  useEffect(() => {
    if (attemptState && !submitLockRef.current) {
      setActiveAttempt(attemptState);
    }
  }, [attemptState, setActiveAttempt]);

  // Cross-tab conflict detection via BroadcastChannel and localStorage lock
  useEffect(() => {
    if (!attemptState?.id) {
      setOtherTabConflict(false);
      return;
    }

    const lockPayload = {
      attemptId: attemptState.id,
      tabId: tabIdRef.current,
      updatedAt: Date.now(),
    };
    safeWriteStorage(STORAGE_KEYS.TAB_LOCK, lockPayload, 'local');

    let channel = null;
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel('examflow_session_sync');
      channel.postMessage({
        type: 'TAB_ACTIVE',
        attemptId: attemptState.id,
        tabId: tabIdRef.current,
      });
      channel.onmessage = (event) => {
        if (
          event.data?.type === 'TAB_ACTIVE' &&
          event.data.attemptId === attemptState.id &&
          event.data.tabId !== tabIdRef.current
        ) {
          setOtherTabConflict(true);
        }
      };
    }

    const handleStorageLock = (event) => {
      if (event.key === STORAGE_KEYS.TAB_LOCK) {
        const res = safeReadStorage(STORAGE_KEYS.TAB_LOCK, null, 'local');
        if (
          res.data &&
          res.data.attemptId === attemptState.id &&
          res.data.tabId !== tabIdRef.current
        ) {
          setOtherTabConflict(true);
        }
      }
    };

    window.addEventListener('storage', handleStorageLock);
    return () => {
      window.removeEventListener('storage', handleStorageLock);
      if (channel) channel.close();
    };
  }, [attemptState?.id]);

  // Fullscreen & optional tab-switch monitoring
  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  useEffect(() => {
    if (!attemptState?.id || !enableTabWarnings) return;
    const handleVisibility = () => {
      if (document.hidden && !submitLockRef.current) {
        dispatch({ type: 'RECORD_TAB_SWITCH' });
        if (typeof onTabSwitchWarning === 'function') {
          onTabSwitchWarning();
        }
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => document.removeEventListener('visibilitychange', handleVisibility);
  }, [attemptState?.id, enableTabWarnings, onTabSwitchWarning]);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      } else if (document.fullscreenElement && document.exitFullscreen) {
        await document.exitFullscreen();
      }
    } catch {
      // Fullscreen may be blocked in automated or embedded browsers
    }
  }, []);

  const submitAttempt = useCallback(
    (reason = 'manual') => {
      if (!attemptState || submitLockRef.current) {
        return null;
      }
      submitLockRef.current = true;

      const submittedAtMs = Date.now();
      const result = calculateExamResult({
        questions: attemptState.questionSnapshots,
        answers: attemptState.answers,
        passingPercentage: attemptState.examSnapshot.passingPercentage,
        multiAnswerRule: attemptState.examSnapshot.multiAnswerRule,
      });

      const timeTakenSeconds = calculateTimeTakenSeconds(
        attemptState.startedAtMs,
        submittedAtMs,
        attemptState.durationSeconds
      );

      const submissionRecord = {
        id: generateId('sub'),
        attemptId: attemptState.id,
        userId: attemptState.userId,
        userName: attemptState.userName || 'Student',
        examId: attemptState.examId,
        examSnapshot: attemptState.examSnapshot,
        questionSnapshots: attemptState.questionSnapshots,
        answers: attemptState.answers,
        result,
        timeTakenSeconds,
        tabSwitchCount: attemptState.tabSwitchCount || 0,
        submissionReason: reason,
        startedAt: new Date(attemptState.startedAtMs).toISOString(),
        submittedAt: new Date(submittedAtMs).toISOString(),
      };

      const outcome = recordSubmission(submissionRecord);
      setActiveAttempt(null);
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => {});
      }

      if (outcome.added || outcome.duplicate) {
        if (typeof onSubmitted === 'function') {
          onSubmitted(submissionRecord, reason);
        }
      }
      return submissionRecord;
    },
    [attemptState, onSubmitted, recordSubmission, setActiveAttempt]
  );

  return {
    attempt: attemptState,
    otherTabConflict,
    dismissOtherTabConflict: () => setOtherTabConflict(false),
    isFullscreen,
    toggleFullscreen,
    selectAnswer: (questionId, optionId, questionType) =>
      dispatch({ type: 'SELECT_ANSWER', payload: { questionId, optionId, questionType } }),
    clearAnswer: (questionId) =>
      dispatch({ type: 'CLEAR_ANSWER', payload: { questionId } }),
    toggleReview: (questionId) =>
      dispatch({ type: 'TOGGLE_REVIEW', payload: { questionId } }),
    goToQuestion: (index) =>
      dispatch({ type: 'GO_TO_QUESTION', payload: index }),
    nextQuestion: () => dispatch({ type: 'NEXT_QUESTION' }),
    prevQuestion: () => dispatch({ type: 'PREV_QUESTION' }),
    submitAttempt,
  };
}

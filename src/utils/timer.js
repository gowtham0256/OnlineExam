export function computeDeadlineMs(startTimeMs, durationSeconds) {
  const safeStart = Number.isFinite(startTimeMs) ? startTimeMs : Date.now();
  const safeDuration = Number.isFinite(durationSeconds) && durationSeconds > 0 ? durationSeconds : 0;
  return safeStart + safeDuration * 1000;
}

/**
 * Calculates remaining seconds from an absolute deadline timestamp.
 * Clamps to [0, maxDurationSeconds] so backward system clock adjustments
 * cannot grant extra examination time beyond the configured duration.
 */
export function calculateRemainingSeconds(deadlineMs, nowMs = Date.now(), maxDurationSeconds = Infinity) {
  if (!Number.isFinite(deadlineMs) || !Number.isFinite(nowMs)) {
    return 0;
  }
  const diffMs = deadlineMs - nowMs;
  if (diffMs <= 0) {
    return 0;
  }
  const rawSeconds = Math.ceil(diffMs / 1000);
  if (Number.isFinite(maxDurationSeconds) && maxDurationSeconds >= 0) {
    return Math.min(rawSeconds, Math.ceil(maxDurationSeconds));
  }
  return rawSeconds;
}

export function formatDurationHMS(totalSeconds) {
  const safe = Math.max(0, Math.floor(Number.isFinite(totalSeconds) ? totalSeconds : 0));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return [hours, minutes, seconds].map((unit) => String(unit).padStart(2, '0')).join(':');
}

export function formatHumanDuration(totalSeconds) {
  const safe = Math.max(0, Math.floor(Number.isFinite(totalSeconds) ? totalSeconds : 0));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  if (hours > 0) {
    return `${hours}h ${String(minutes).padStart(2, '0')}m ${String(seconds).padStart(2, '0')}s`;
  }
  if (minutes > 0) {
    return `${minutes}m ${String(seconds).padStart(2, '0')}s`;
  }
  return `${seconds}s`;
}

export function calculateTimeTakenSeconds(startedAtMs, submittedAtMs, durationSeconds) {
  if (!Number.isFinite(startedAtMs) || !Number.isFinite(submittedAtMs)) {
    return 0;
  }
  const elapsed = Math.max(0, Math.round((submittedAtMs - startedAtMs) / 1000));
  if (Number.isFinite(durationSeconds) && durationSeconds >= 0) {
    return Math.min(elapsed, durationSeconds);
  }
  return elapsed;
}

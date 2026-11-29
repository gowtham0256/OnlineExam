import { describe, expect, it } from 'vitest';
import {
  calculateRemainingSeconds,
  calculateTimeTakenSeconds,
  computeDeadlineMs,
  formatDurationHMS,
  formatHumanDuration,
} from '../utils/timer.js';

describe('timer utilities', () => {
  it('computes absolute deadline from start timestamp and duration', () => {
    expect(computeDeadlineMs(1000, 60)).toBe(61000);
    expect(computeDeadlineMs(1000, -10)).toBe(1000);
  });

  it('calculates remaining seconds accurately and handles expiry', () => {
    const deadline = 100_000;
    expect(calculateRemainingSeconds(deadline, 40_000, 120)).toBe(60);
    expect(calculateRemainingSeconds(deadline, 100_000, 120)).toBe(0);
    expect(calculateRemainingSeconds(deadline, 125_000, 120)).toBe(0);
  });

  it('clamps remaining seconds when system clock moves backwards', () => {
    const deadline = 100_000;
    // Clock jumped back far before start, maxDurationSeconds is 60
    expect(calculateRemainingSeconds(deadline, 0, 60)).toBe(60);
  });

  it('returns 0 for non-finite inputs', () => {
    expect(calculateRemainingSeconds(NaN, 1000, 60)).toBe(0);
    expect(calculateRemainingSeconds(1000, NaN, 60)).toBe(0);
  });

  it('formats HH:MM:SS and human durations properly', () => {
    expect(formatDurationHMS(0)).toBe('00:00:00');
    expect(formatDurationHMS(65)).toBe('00:01:05');
    expect(formatDurationHMS(3661)).toBe('01:01:01');
    expect(formatHumanDuration(45)).toBe('45s');
    expect(formatHumanDuration(125)).toBe('2m 05s');
    expect(formatHumanDuration(3665)).toBe('1h 01m 05s');
  });

  it('clamps time taken within [0, durationSeconds]', () => {
    expect(calculateTimeTakenSeconds(10_000, 25_000, 60)).toBe(15);
    expect(calculateTimeTakenSeconds(10_000, 5_000, 60)).toBe(0);
    expect(calculateTimeTakenSeconds(10_000, 100_000, 60)).toBe(60);
  });
});

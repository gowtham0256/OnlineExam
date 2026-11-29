import { formatDurationHMS } from '../../utils/timer.js';
import { IconClock } from '../common/Icons.jsx';

export function ExamTimer({ remainingSeconds, isWarning, isCritical }) {
  const statusClass = isCritical ? 'critical' : isWarning ? 'warning' : '';
  const formatted = formatDurationHMS(remainingSeconds);

  return (
    <div
      className={`exam-timer ${statusClass}`.trim()}
      aria-label={`Time remaining: ${formatted}`}
      aria-live="off"
      data-testid="exam-timer"
    >
      <IconClock size={17} />
      <span>{formatted}</span>
    </div>
  );
}

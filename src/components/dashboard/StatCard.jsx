export function StatCard({ label, value, helper, icon = null, accent = 'primary' }) {
  const iconColors = {
    primary: { bg: 'var(--color-primary-soft)', color: 'var(--color-primary)' },
    success: { bg: 'var(--color-success-soft)', color: 'var(--color-success)' },
    warning: { bg: 'var(--color-warning-soft)', color: 'var(--color-warning-text)' },
    error: { bg: 'var(--color-error-soft)', color: 'var(--color-error)' },
  }[accent] || { bg: 'var(--color-primary-soft)', color: 'var(--color-primary)' };

  return (
    <div className="stat-card">
      <div style={{ minWidth: 0 }}>
        <div className="stat-label">{label}</div>
        <div className="stat-value">{value}</div>
        {helper && <div className="stat-helper">{helper}</div>}
      </div>
      {icon && (
        <div
          className="stat-icon-box"
          style={{ backgroundColor: iconColors.bg, color: iconColors.color }}
          aria-hidden="true"
        >
          {icon}
        </div>
      )}
    </div>
  );
}

import { IconBook } from './Icons.jsx';

export function EmptyState({
  icon = <IconBook size={22} />,
  title,
  description,
  action = null,
}) {
  return (
    <div className="empty-state">
      <div className="empty-state-icon">{icon}</div>
      <h3 style={{ fontSize: '1.05rem', marginBottom: '0.35rem' }}>{title}</h3>
      {description && (
        <p style={{ maxWidth: 440, margin: '0 auto 1rem', fontSize: '0.9rem' }}>
          {description}
        </p>
      )}
      {action}
    </div>
  );
}

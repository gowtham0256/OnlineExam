import { useToast } from '../../context/ToastContext.jsx';
import { IconX } from './Icons.jsx';

export function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-region" role="region" aria-label="Notifications" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast-${toast.variant || 'info'}`} role="status">
          <span>{toast.message}</span>
          <button
            type="button"
            className="btn btn-ghost btn-icon"
            style={{ width: 26, height: 26, padding: 2 }}
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
          >
            <IconX size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}

export default function Alert({ type = 'info', message, onDismiss }) {
  if (!message) return null;

  return (
    <div className={`alert alert-${type}`} role={type === 'error' ? 'alert' : 'status'}>
      <div className="alert-body">
        {type === 'loading' && <span className="spinner" aria-hidden="true" />}
        <span>{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          className="alert-close"
          onClick={onDismiss}
          aria-label="Dismiss message"
        >
          ×
        </button>
      )}
    </div>
  );
}
